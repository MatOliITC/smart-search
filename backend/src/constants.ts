export const OK = 200;
export const CREATED = 201;
export const NO_CONTENT = 204;
export const BAD_REQUEST = 400;
export const NOT_FOUND = 404;
export const CONFLICT = 409;
export const BAD_GATEWAY = 502;

export const LEVEL = {
  ERROR: "ERR",
  WARNING: "WARN",
  INFO: "INFO",
} as const;

export type Level = (typeof LEVEL)[keyof typeof LEVEL];

export const DOCUMENT_STATUS = {
  PENDING: "pending",
  INDEXING: "indexing",
  READY: "ready",
  ERROR: "error",
} as const;

export type DocumentStatus =
  (typeof DOCUMENT_STATUS)[keyof typeof DOCUMENT_STATUS];
