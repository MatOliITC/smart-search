import {LEVEL, SERVICE_ERROR} from "../constants.ts";
import {ServiceError} from "../errors.ts";
import {deleteRag} from "../rag/rag-client.ts";
import {RAG_EVENT} from "../rag/rag-events.ts";
import {logger} from "./logger.helpers.ts";

export async function removeFromRag({
  documentId,
  folderId,
}: {
  documentId: string | null;
  folderId: string | null;
}) {
  try {
    for await (const event of deleteRag(documentId, folderId)) {
      if (event.type === RAG_EVENT.ERROR) {
        const message = `Error: ${event.code} message: ${event.message}`;
        throw new ServiceError(SERVICE_ERROR.RAG_OPERATION_FAILED, message);
      }
    }
  } catch (error) {
    if (error instanceof ServiceError) {
      throw error;
    }

    logger({text: String(error), level: LEVEL.ERROR});
    throw new ServiceError(
      SERVICE_ERROR.RAG_UNAVAILABLE,
      "RAG engine unavailable",
    );
  }
}
