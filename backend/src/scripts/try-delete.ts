import {deleteRag} from "../rag/rag-client.ts";
import {RAG_EVENT} from "../rag/rag-events.ts";

for await (const event of deleteRag("d4", null)) {
  switch (event.type) {
    case RAG_EVENT.PROGRESS:
      console.log(event.stage);
      break;

    case RAG_EVENT.RESULT:
      console.log("Deleted chunks:", event.deleted_chunks);
      break;

    case RAG_EVENT.ERROR:
      console.log(`Error: ${event.code} message: ${event.message}`);
      break;
  }
}
