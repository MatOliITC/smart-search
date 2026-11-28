import traceback
from collections.abc import Iterator

import config
from errors import RagError
from extraction.extractor import extract_pages
from llm_client import embed, generate_stream
from rag.chunking import chunk_pages
from rag.embeddings import embed_batches
from rag.prompt import NO_ANSWER, build_messages, extract_sources
from rag.rerank import do_rerank
from rag.rewrite import do_rewrite, merge_results
from rag.vector_store import (
    delete_document_chunks,
    delete_folder_chunks,
    save_document_chunks,
    search_chunks,
)

ONE_QUESTION = 1


def run_index(
    file: str, folder_id: str, document_id: str, document_name: str
) -> Iterator[dict]:
    yield {'type': 'progress', 'stage': 'extracting'}
    pages = extract_pages(file)

    yield {'type': 'progress', 'stage': 'chunking', 'pages': len(pages)}
    chunks = chunk_pages(pages, config.CHUNK_SIZE, config.CHUNK_OVERLAP)

    embedded_chunks = []
    for batch in embed_batches(chunks, config.EMBEDDING_BATCH_SIZE):
        embedded_chunks.extend(batch)
        yield {
            'type': 'progress',
            'stage': 'embedding',
            'done': len(embedded_chunks),
            'total': len(chunks),
        }

    yield {
        'type': 'progress',
        'stage': 'saving',
        'chunks': len(embedded_chunks),
    }

    saved = save_document_chunks(
        embedded_chunks,
        folder_id,
        document_id,
        document_name,
        config.EMBEDDING_MODEL,
    )

    yield {
        'type': 'result',
        'document_id': document_id,
        'pages': len(pages),
        'chunks': saved,
        'embedding_model': config.EMBEDDING_MODEL,
    }


def retrieve_chunks(
    folder_id: str, top_k: int, question: str
) -> Iterator[dict]:
    questions = [question]
    if config.REWRITE_ENABLED:
        yield {'type': 'progress', 'stage': 'rewriting'}
        questions.append(do_rewrite(question=question))

    yield {'type': 'progress', 'stage': 'embedding_question'}
    vectors = embed(questions)

    dynamic_top_k = config.RERANK_CANDIDATES if config.RERANK_ENABLED else top_k

    yield {'type': 'progress', 'stage': 'searching'}
    chunks = search_chunks(
        vectors[0],
        folder_id,
        config.EMBEDDING_MODEL,
        dynamic_top_k,
    )

    if len(vectors) > ONE_QUESTION:
        rewritten_chunks = search_chunks(
            vectors[1],
            folder_id,
            config.EMBEDDING_MODEL,
            dynamic_top_k,
        )

        chunks = merge_results(a=chunks, b=rewritten_chunks)

    if config.RERANK_ENABLED and chunks:
        yield {'type': 'progress', 'stage': 'reranking'}
        chunks = do_rerank(question=question, chunks=chunks)[:top_k]
    else:
        chunks = chunks[:top_k]

    yield {'type': 'chunks', 'chunks': chunks}


def run_query(
    folder_id: str, top_k: int, question: str, debug: bool
) -> Iterator[dict]:

    for event in retrieve_chunks(
        folder_id=folder_id, top_k=top_k, question=question
    ):
        if event['type'] == 'chunks':
            chunks = event['chunks']
        else:
            yield event

    if not chunks:
        yield {
            'type': 'result',
            'question': question,
            'answer': None,
            'sources': [],
        }
        return

    yield {'type': 'progress', 'stage': 'generating'}

    messages = build_messages(question, chunks)
    cumulative_response = ''
    check_on_no_answer = True

    for message in generate_stream(messages):
        cumulative_response += message

        if check_on_no_answer:
            if NO_ANSWER.startswith(cumulative_response.strip()):
                continue
            else:
                check_on_no_answer = False
                yield {'type': 'token', 'text': cumulative_response}
        else:
            yield {'type': 'token', 'text': message}

    if cumulative_response.strip() == NO_ANSWER:
        answer = None
        sources = []
    else:
        answer = cumulative_response
        sources = extract_sources(answer, chunks)

    result = {
        'question': question,
        'answer': answer,
        'sources': sources,
    }

    if debug:
        result['chunks'] = chunks
        result['messages'] = messages

    yield {'type': 'result', **result}


def run_delete(
    document_id: str | None, folder_id: str | None
) -> Iterator[dict]:
    if document_id:
        yield {'type': 'progress', 'stage': 'deleting_documents'}
        deleted_chunks = delete_document_chunks(document_id)

    else:
        yield {'type': 'progress', 'stage': 'deleting_folders'}
        deleted_chunks = delete_folder_chunks(folder_id)

    yield {
        'type': 'result',
        'document_id': document_id,
        'folder_id': folder_id,
        'deleted_chunks': deleted_chunks,
    }


def with_errors(events: Iterator[dict]) -> Iterator[dict]:
    try:
        for event in events:
            yield event
    except RagError as error:
        yield {'type': 'error', 'code': error.code, 'message': error.message}
    except Exception as error:
        traceback.print_exc()
        yield {'type': 'error', 'code': 'INTERNAL_ERROR', 'message': str(error)}
