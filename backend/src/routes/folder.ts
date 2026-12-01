import {Router} from "express";
import {create, find, list} from "../controllers/folder.ts";

export const foldersRouter = Router();

foldersRouter.get("/", list);
foldersRouter.post("/", create);
foldersRouter.get("/:id", find);
