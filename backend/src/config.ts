import path from "node:path";

export const PORT = 4000;
export const BASE_RAG_URL = "http://127.0.0.1:8000";

export const DB_PATH = path.join(
  import.meta.dirname,
  "..",
  "data",
  "smart-search.db",
);

export const UPLOADS_DIR = path.join(
  import.meta.dirname,
  "..",
  "data",
  "uploads",
);

export const ADMITTED_EXT = [".md", ".txt"];
