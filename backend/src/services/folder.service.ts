import {rmSync} from "node:fs";
import {LEVEL, SERVICE_ERROR} from "../constants.ts";
import {ServiceError} from "../errors.ts";
import {deleteRag} from "../rag/rag-client.ts";
import {RAG_EVENT} from "../rag/rag-events.ts";
import {deleteFolder} from "../repositories/folder.repository.ts";
import path from "node:path";
import {UPLOADS_DIR} from "../config.ts";
import {logger} from "../helpers/logger.helpers.ts";

export async function removeFolder(id: string) {
  const dir = path.join(UPLOADS_DIR, id);

  try {
    for await (const event of deleteRag(null, id)) {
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

  deleteFolder(id);

  rmSync(dir, {force: true, recursive: true});
}
