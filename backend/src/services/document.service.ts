import path from "node:path";
import {ADMITTED_EXT, UPLOADS_DIR} from "../config.ts";
import {ServiceError} from "../errors.ts";
import {LEVEL, SERVICE_ERROR} from "../constants.ts";
import {
  createDocument,
  deleteDocument,
  listDocuments,
} from "../repositories/document.repository.ts";
import {mkdirSync, rmSync, writeFileSync} from "node:fs";
import {getDocumentPath} from "../helpers/document.helpers.ts";
import type {Document} from "../types/document.ts";
import {isUniqueViolation} from "../db/database.ts";
import {enqueue} from "./job-queue.ts";
import {indexDocument} from "./indexing.service.ts";
import {deleteRag} from "../rag/rag-client.ts";
import {RAG_EVENT} from "../rag/rag-events.ts";
import {logger} from "../helpers/logger.helpers.ts";

export function uploadDocuments(
  folderId: string,
  files: Express.Multer.File[],
) {
  const notAdmittedFiles = files
    .filter((file) => {
      const extension = path.extname(file.originalname).toLowerCase();
      return !ADMITTED_EXT.includes(extension);
    })
    .map((file) => file.originalname);

  if (notAdmittedFiles.length) {
    const message = `File type not allowed: ${notAdmittedFiles.join(", ")}`;
    throw new ServiceError(SERVICE_ERROR.FILE_TYPE_NOT_ALLOWED, message);
  }

  const dir = path.join(UPLOADS_DIR, folderId);

  const createdDocuments: Document[] = [];
  const savedDocuments = listDocuments({folderId});
  const savedDocumentNames = savedDocuments.map((doc) => doc.name);
  const duplicateNames = files
    .filter((file) => savedDocumentNames.includes(file.originalname))
    .map((file) => file.originalname);

  if (duplicateNames.length) {
    const message = `Documents already uploaded: ${duplicateNames.join(", ")}`;

    throw new ServiceError(SERVICE_ERROR.DOCUMENT_ALREADY_EXISTS, message);
  }

  mkdirSync(dir, {recursive: true});

  for (const file of files) {
    try {
      const created = createDocument({
        folderId,
        name: file.originalname,
      });

      const documentPath = getDocumentPath(created);
      createdDocuments.push(created);

      writeFileSync(documentPath, file.buffer);
    } catch (error) {
      for (const createdDocument of createdDocuments) {
        const documentPath = getDocumentPath(createdDocument);

        rmSync(documentPath, {force: true});
        deleteDocument({id: createdDocument.id});
      }

      if (isUniqueViolation(error)) {
        const message = `Document ${file.originalname} uploaded twice`;
        throw new ServiceError(SERVICE_ERROR.DOCUMENT_ALREADY_EXISTS, message);
      }

      throw error;
    }
  }

  for (const document of createdDocuments) {
    enqueue(() => indexDocument(document));
  }

  return createdDocuments;
}

export async function removeDocument(document: Document) {
  const documentPath = getDocumentPath(document);

  try {
    for await (const event of deleteRag(document.id, null)) {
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

  deleteDocument({id: document.id});
  rmSync(documentPath, {force: true});
}
