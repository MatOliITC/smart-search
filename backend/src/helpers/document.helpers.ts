import path from "node:path";
import {UPLOADS_DIR} from "../config.ts";
import type {Document} from "../types/document.ts";

export function getDocumentPath(document: Document) {
  const ext = path.extname(document.name).toLowerCase();
  const documentPath = `${document.folder_id}/${document.id + ext}`;
  return path.join(UPLOADS_DIR, documentPath);
}
