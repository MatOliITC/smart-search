import fs from "node:fs";
import path from "node:path";
import {DatabaseSync} from "node:sqlite";
import {DB_PATH} from "../config.ts";

const SQLITE_CONSTRAINT_UNIQUE = 2067;

fs.mkdirSync(path.dirname(DB_PATH), {recursive: true});

export const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS folders (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,
    title       TEXT NOT NULL,
    created_at  TEXT NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS documents (
    id          TEXT PRIMARY KEY,
    folder_id   TEXT NOT NULL REFERENCES folders(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    title       TEXT NOT NULL,
    status      TEXT NOT NULL
                CHECK(status IN ('pending','indexing','ready','error')),
    chunks      INTEGER,
    error_code  TEXT,
    created_at  TEXT NOT NULL,
    UNIQUE(folder_id, name)
  );
`);

export function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Error &&
    "errcode" in error &&
    error.errcode === SQLITE_CONSTRAINT_UNIQUE
  );
}
