import path from "node:path";
import {ADMITTED_EXT, UPLOADS_DIR} from "../config.ts";
import {ServiceError} from "../errors.ts";
import {SERVICE_ERROR} from "../constants.ts";
import {
  createDocument,
  deleteDocument,
  listDocuments,
} from "../repositories/document.repository.ts";
import {mkdirSync, rmSync, writeFileSync} from "node:fs";
import {getDocumentPath} from "../helpers/document.helpers.ts";
import type {Document} from "../types/document.ts";
import {isUniqueViolation} from "../db/database.ts";

const NO_ADMITTED_ITEMS = 0;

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

  if (notAdmittedFiles.length > NO_ADMITTED_ITEMS) {
    const message = `File type not allowed: ${notAdmittedFiles.join(", ")}`;
    throw new ServiceError(SERVICE_ERROR.FILE_TYPE_NOT_ALLOWED, message);
  }

  const dir = path.join(UPLOADS_DIR, folderId);

  const createdDocuments: Document[] = [];
  const savedDocuments = listDocuments({folderId});
  const savedDocumentNames = savedDocuments.map((doc) => doc.name);
  const alreadySavedDocuments = files.filter((file) =>
    savedDocumentNames.includes(file.originalname),
  );
  const normalizedSavedDocumentNames = alreadySavedDocuments.map(
    (document) => document.originalname,
  );

  if (alreadySavedDocuments.length) {
    const foundDocuments = normalizedSavedDocumentNames.join(", ");
    const message = `Documents already uploaded: ${foundDocuments}`;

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

  return createdDocuments;
}

export function removeDocument(document: Document) {
  const documentPath = getDocumentPath(document);

  deleteDocument({id: document.id});
  rmSync(documentPath, {force: true});
}
