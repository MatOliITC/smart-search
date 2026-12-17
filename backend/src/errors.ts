import type {ServiceErrorCode} from "./constants.ts";

export class ServiceError extends Error {
  code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);

    this.code = code;
    this.name = "ServiceError";
  }
}
