import {rmSync} from "node:fs";
import {deleteFolder} from "../repositories/folder.repository.ts";
import path from "node:path";
import {UPLOADS_DIR} from "../config.ts";
import {removeFromRag} from "../helpers/rag.helpers.ts";

export async function removeFolder(id: string) {
  const dir = path.join(UPLOADS_DIR, id);

  await removeFromRag({
    documentId: null,
    folderId: id,
  });

  deleteFolder(id);

  rmSync(dir, {force: true, recursive: true});
}
