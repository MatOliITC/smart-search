import {Router} from "express";
import {create, find, list, remove} from "../controllers/folder.ts";

export const foldersRouter = Router();

foldersRouter.get("/", list);
foldersRouter.post("/", create);
foldersRouter.get("/:id", find);
foldersRouter.delete("/:id", remove);
