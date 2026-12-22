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

export const SERVICE_ERROR = {
  FILE_TYPE_NOT_ALLOWED: "FILE_TYPE_NOT_ALLOWED",
  DOCUMENT_ALREADY_EXISTS: "DOCUMENT_ALREADY_EXISTS",
  RAG_UNAVAILABLE: "RAG_UNAVAILABLE",
  RAG_OPERATION_FAILED: "RAG_OPERATION_FAILED",
} as const;

export type ServiceErrorCode =
  (typeof SERVICE_ERROR)[keyof typeof SERVICE_ERROR];
