import type {Request, Response} from "express";
import {
  BAD_REQUEST,
  CONFLICT,
  CREATED,
  NO_CONTENT,
  NOT_FOUND,
  OK,
  SERVICE_ERROR,
} from "../constants.ts";
import {getFolder} from "../repositories/folder.repository.ts";
import {rmSync} from "node:fs";
import {
  deleteDocument,
  getDocument,
  listDocuments,
} from "../repositories/document.repository.ts";
import {getDocumentPath} from "../helpers/document.helpers.ts";
import {removeDocument, uploadDocuments} from "../services/document.service.ts";
import {ServiceError} from "../errors.ts";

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

  try {
    const createdDocuments = uploadDocuments(folder.id, files);

    return res.status(CREATED).json(createdDocuments);
  } catch (error) {
    if (!(error instanceof ServiceError)) {
      throw error;
    } else {
      const code =
        error.code === SERVICE_ERROR.FILE_TYPE_NOT_ALLOWED
          ? BAD_REQUEST
          : CONFLICT;

      res.status(code).json({message: error.message});
    }
  }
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

export function remove(req: Request, res: Response) {
  const folderId = req.params.id as string;
  const documentId = req.params.documentId as string;

  const foundDocument = getDocument({id: documentId});

  if (!foundDocument) {
    return res
      .status(NOT_FOUND)
      .json({message: `Document ${documentId} not found`});
  }

  if (folderId !== foundDocument.folder_id) {
    return res.status(NOT_FOUND).json({
      message: `Document ${documentId} does not exist in folder ${folderId}`,
    });
  }

  removeDocument(foundDocument, documentId);
  return res.status(NO_CONTENT).end();
}
