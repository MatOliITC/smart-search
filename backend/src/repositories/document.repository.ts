import {randomUUID} from "node:crypto";
import type {Document} from "../types/document.ts";
import {DOCUMENT_STATUS, type DocumentStatus} from "../constants.ts";
import {db} from "../db/database.ts";

const NO_CHANGES = 0;
const NO_ITEMS = 0;

export function createDocument({
  folderId,
  name,
  title,
}: {
  folderId: string;
  name: string;
  title?: string;
}): Document {
  const document = {
    id: randomUUID(),
    folder_id: folderId,
    name: name.trim(),
    title: title ? title.trim() : name.trim(),
    status: DOCUMENT_STATUS.PENDING,
    chunks: null,
    error_code: null,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    "INSERT INTO documents (id, folder_id, name, title, status, chunks, error_code, created_at) VALUES (?,?,?,?,?,?,?,?)",
  ).run(
    document.id,
    document.folder_id,
    document.name,
    document.title,
    document.status,
    document.chunks,
    document.error_code,
    document.created_at,
  );

  return document;
}

export function listDocuments({folderId}: {folderId: string}): Document[] {
  const documents = db
    .prepare(
      "SELECT id, folder_id, name, title, status, chunks, error_code, created_at FROM documents WHERE folder_id = ? ORDER BY created_at",
    )
    .all(folderId) as Document[];

  return documents;
}

export function listNotIndexedDocuments(): Document[] {
  const documents = db
    .prepare(
      "SELECT id, folder_id, name, title, status, chunks, error_code, created_at FROM documents WHERE status IN (?, ?) ORDER BY created_at",
    )
    .all(DOCUMENT_STATUS.INDEXING, DOCUMENT_STATUS.PENDING) as Document[];

  return documents;
}

export function getDocument({id}: {id: string}): Document | undefined {
  const document = db
    .prepare(
      "SELECT id, folder_id, name, title, status, chunks, error_code, created_at FROM documents WHERE id = ?",
    )
    .get(id) as Document;

  return document;
}

export function updateDocumentStatus({
  id,
  status,
  chunks,
  errorCode,
}: {
  id: string;
  status: DocumentStatus;
  chunks?: number | null;
  errorCode?: string | null;
}): boolean {
  const result = db
    .prepare(
      "UPDATE documents SET status = ?, chunks = ?, error_code = ? WHERE id = ?",
    )
    .run(status, chunks ?? null, errorCode ?? null, id);

  return result.changes > NO_CHANGES;
}

export function deleteDocument({id}: {id: string}): boolean {
  const response = db.prepare("DELETE from documents WHERE id = ?").run(id);

  return response.changes > NO_ITEMS;
}
