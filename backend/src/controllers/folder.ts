import type {Request, Response} from "express";
import {createFolder, getFolder, listFolders} from "../db/folders.ts";
import {BAD_REQUEST, CONFLICT, CREATED, OK, NOT_FOUND} from "../constants.ts";
import {isUniqueViolation} from "../db/database.ts";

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

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(BAD_REQUEST).json({message: "Inserted name is invalid"});
  }

  try {
    const createdFolder = createFolder(name.trim());
    return res.status(CREATED).json(createdFolder);
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(CONFLICT).json({message: "Folder name already exists"});
      return;
    }

    throw error;
  }
}

export {create, find, list};
