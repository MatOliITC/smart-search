import type {Request, Response} from "express";
import {
  createFolder,
  deleteFolder,
  getFolder,
  listFolders,
} from "../repositories/folder.repository.ts";
import {
  BAD_REQUEST,
  CONFLICT,
  CREATED,
  OK,
  NOT_FOUND,
  BAD_GATEWAY,
  NO_CONTENT,
} from "../constants.ts";
import {isUniqueViolation} from "../db/database.ts";
import {deleteRag} from "../rag/rag-client.ts";
import {RAG_EVENT} from "../rag/rag-events.ts";
import {rmSync} from "node:fs";
import path from "node:path";
import {UPLOADS_DIR} from "../config.ts";

function list(req: Request, res: Response) {
  const folders = listFolders();
  return res.status(OK).json(folders);
}

function find(req: Request, res: Response) {
  const id = req.params.id as string;

  const foundFolder = getFolder(id);
  if (foundFolder) {
    return res.status(OK).json(foundFolder);
  } else {
    return res
      .status(NOT_FOUND)
      .json({message: `Folder with id ${id} was not found`});
  }
}

function create(req: Request, res: Response) {
  const name = req.body?.name;
  const title = req.body?.title;

  const parsedTitle = title ? title : name;

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(BAD_REQUEST).json({message: "Inserted name is invalid"});
  }

  if (typeof parsedTitle !== "string" || parsedTitle.trim() === "") {
    return res.status(BAD_REQUEST).json({message: "Inserted title is invalid"});
  }

  try {
    const createdFolder = createFolder({
      name: name.trim(),
      title: parsedTitle.trim(),
    });
    return res.status(CREATED).json(createdFolder);
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(CONFLICT).json({message: "Folder name already exists"});
      return;
    }

    throw error;
  }
}

async function remove(req: Request, res: Response) {
  const id = req.params.id as string;
  const dir = path.join(UPLOADS_DIR, id);

  if (!getFolder(id)) {
    return res
      .status(NOT_FOUND)
      .json({message: `Folder with id ${id} not found`});
  }

  try {
    for await (const event of deleteRag(null, id)) {
      if (event.type === RAG_EVENT.ERROR) {
        return res
          .status(BAD_GATEWAY)
          .json({code: event.code, message: event.message});
      }
    }
  } catch (error) {
    console.error("delete failed:", error);
    return res.status(BAD_GATEWAY).json({message: "RAG engine unavailable"});
  }

  deleteFolder(id);

  rmSync(path.join(dir), {force: true, recursive: true});

  return res.status(NO_CONTENT).end();
}

export {create, find, list, remove};
