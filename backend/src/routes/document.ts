import {Router} from "express";
import {MAX_FILES, upload} from "../helpers/upload.helpers.ts";
import {
  list,
  remove,
  upload as uploadDocuments,
} from "../controllers/document.ts";

export const documentRouter = Router();

documentRouter.post(
  "/:id/documents",
  upload.array("files", MAX_FILES),
  uploadDocuments,
);
documentRouter.get("/:id/documents", list);
documentRouter.delete("/:id/documents/:documentId", remove);
