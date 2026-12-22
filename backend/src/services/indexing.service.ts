import {DOCUMENT_STATUS, LEVEL, SERVICE_ERROR} from "../constants.ts";
import {indexRag} from "../rag/rag-client.ts";
import {
  listNotIndexedDocuments,
  updateDocumentStatus,
} from "../repositories/document.repository.ts";
import type {Document} from "../types/document.ts";
import {logger} from "../helpers/logger.helpers.ts";
import {getDocumentPath} from "../helpers/document.helpers.ts";
import {enqueue} from "./job-queue.ts";
import {removeFromRag} from "../helpers/rag.helpers.ts";

export async function indexDocument(document: Document): Promise<void> {
  const filePath = getDocumentPath(document);

  const exists = updateDocumentStatus({
    id: document.id,
    status: DOCUMENT_STATUS.INDEXING,
  });

  if (!exists) {
    return;
  }

  try {
    for await (const event of indexRag(
      filePath,
      document.folder_id,
      document.id,
      document.name,
    )) {
      switch (event.type) {
        case "result": {
          const stillExists = updateDocumentStatus({
            id: document.id,
            status: DOCUMENT_STATUS.READY,
            chunks: event.chunks,
          });

          if (!stillExists) {
            await removeFromRag({documentId: document.id, folderId: null});
          }

          return;
        }

        case "error":
          updateDocumentStatus({
            id: document.id,
            status: DOCUMENT_STATUS.ERROR,
            errorCode: event.code,
          });

          return;
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      logger({text: error.message, level: LEVEL.ERROR});
    } else {
      logger({text: (error as any).code, level: LEVEL.ERROR});
    }

    updateDocumentStatus({
      id: document.id,
      status: DOCUMENT_STATUS.ERROR,
      errorCode: SERVICE_ERROR.RAG_UNAVAILABLE,
    });
  }
}

export function enqueueUnfinishedDocuments() {
  const unindexDocuments = listNotIndexedDocuments();

  for (const document of unindexDocuments) {
    enqueue(() => indexDocument(document));
  }
}
