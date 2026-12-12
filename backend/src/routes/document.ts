import {Router} from "express";
import {MAX_FILES, upload} from "../helpers/upload.helpers.ts";
import {upload as uploadDocuments} from "../controllers/document.ts";

export const documentRouter = Router();

documentRouter.post(
  "/:id/documents",
  upload.array("files", MAX_FILES),
  uploadDocuments,
);
