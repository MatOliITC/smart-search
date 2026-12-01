import {db} from "./database.ts";
import {randomUUID} from "node:crypto";

const NO_ITEMS = 0;

export type Folder = {
  id: string;
  name: string;
  created_at: string;
};

export function createFolder(name: string): Folder {
  const folder: Folder = {
    id: randomUUID(),
    name,
    created_at: new Date().toISOString(),
  };

  db.prepare("INSERT INTO folders (id, name, created_at) VALUES (?,?,?)").run(
    folder.id,
    folder.name,
    folder.created_at,
  );

  return folder;
}

export function listFolders(): Folder[] {
  const folders = db
    .prepare("SELECT id, name, created_at FROM folders ORDER BY name")
    .all() as Folder[];

  return folders;
}

export function getFolder(id: string): Folder | undefined {
  const folder = db
    .prepare("SELECT id, name, created_at FROM folders WHERE id = ?")
    .get(id) as Folder | undefined;

  return folder;
}

export function deleteFolder(id: string): boolean {
  const response = db.prepare("DELETE FROM folders WHERE id = ?").run(id);

  return response.changes > NO_ITEMS;
}
