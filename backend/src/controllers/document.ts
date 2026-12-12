import type {Request, Response} from "express";
import {BAD_REQUEST, CONFLICT, CREATED, NOT_FOUND, OK} from "../constants.ts";
import {ADMITTED_EXT, UPLOADS_DIR} from "../config.ts";
import path from "node:path";
import {getFolder} from "../db/folders.ts";
import {mkdirSync, rmSync, writeFileSync} from "node:fs";
import {
  createDocument,
  deleteDocument,
  listDocuments,
} from "../db/documents.ts";
import type {Document} from "../types/document.ts";
import {isUniqueViolation} from "../db/database.ts";

const NO_ADMITTED_ITEMS = 0;

export function upload(req: Request, res: Response) {
  const id = req.params.id as string;
  const files = req.files as Express.Multer.File[] | undefined;
  const folder = getFolder(id);

  if (!folder) {
    return res.status(NOT_FOUND).json({message: `Folder id ${id} not found`});
  }

  if (!files?.length) {
    return res.status(BAD_REQUEST).json({message: "No files uploaded"});
  }

  const notAdmittedFiles = files
    .filter((file) => {
      const extension = path.extname(file.originalname).toLowerCase();
      return !ADMITTED_EXT.includes(extension);
    })
    .map((file) => file.originalname);

  if (notAdmittedFiles.length > NO_ADMITTED_ITEMS) {
    return res.status(BAD_REQUEST).json({
      message: `File type not allowed: ${notAdmittedFiles.join(", ")}`,
    });
  }

  const dir = path.join(UPLOADS_DIR, folder.id);

  const createdDocuments: Document[] = [];
  const savedDocuments = listDocuments({folderId: folder.id});
  const savedDocumentNames = savedDocuments.map((doc) => doc.name);
  const alreadySavedDocuments = files.filter((file) =>
    savedDocumentNames.includes(file.originalname),
  );
  const normalizedSavedDocumentNames = alreadySavedDocuments.map(
    (document) => document.originalname,
  );

  if (alreadySavedDocuments.length) {
    const foundDocuments = normalizedSavedDocumentNames.join(", ");
    return res
      .status(CONFLICT)
      .json({message: `Documents already uploaded: ${foundDocuments}`});
  }

  mkdirSync(dir, {recursive: true});

  for (const file of files) {
    try {
      const created = createDocument({
        folderId: folder.id,
        name: file.originalname,
      });

      const ext = path.extname(created.name).toLowerCase();
      createdDocuments.push(created);

      writeFileSync(path.join(dir, created.id + ext), file.buffer);
    } catch (error) {
      for (const createdDocument of createdDocuments) {
        const ext = path.extname(createdDocument.name).toLowerCase();

        rmSync(path.join(dir, createdDocument.id + ext), {force: true});
        deleteDocument({id: createdDocument.id});
      }

      if (isUniqueViolation(error)) {
        return res
          .status(CONFLICT)
          .json({message: `Document ${file.originalname} uploaded twice`});
      }
      throw error;
    }
  }

  return res.status(CREATED).json(createdDocuments);
}

export function list(req: Request, res: Response) {
  const id = req.params.id as string;
  const folder = getFolder(id);

  if (!folder) {
    return res.status(NOT_FOUND).json({message: `Folder ${id} not found`});
  }

  const documents = listDocuments({folderId: id});

  return res.status(OK).json(documents);
}
