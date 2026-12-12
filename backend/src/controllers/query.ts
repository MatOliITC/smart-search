import type {Request, Response} from "express";
import {queryRag} from "../rag/rag-client.ts";
import {BAD_GATEWAY, BAD_REQUEST, LEVEL, NOT_FOUND, OK} from "../constants.ts";
import {getFolder} from "../repositories/folder.repository.ts";
import {logger} from "../helpers/logger.helpers.ts";

const DEFAULT_TOP_K = 5;

async function create(req: Request, res: Response) {
  const folderId = req.body?.folderId;
  const question = req.body?.question;
  const topK = req.body?.topK ?? DEFAULT_TOP_K;

  if (typeof folderId !== "string" || folderId.trim() === "") {
    res.status(BAD_REQUEST).json({message: "folderId is required"});
    return;
  }

  if (typeof question !== "string" || question.trim() === "") {
    res.status(BAD_REQUEST).json({message: "question is required"});
    return;
  }

  if (!Number.isInteger(topK) || topK < 1) {
    res.status(BAD_REQUEST).json({message: "topK must be a positive integer"});
    return;
  }

  if (!getFolder(folderId)) {
    res.status(NOT_FOUND).json({message: `Folder ${folderId} not found.`});
    return;
  }

  res.status(OK).type("application/x-ndjson");

  try {
    for await (const event of queryRag(folderId, question, topK)) {
      res.write(JSON.stringify(event) + "\n");
    }
    res.end();
  } catch (error) {
    logger({
      level: LEVEL.ERROR,
      text: `Query failed: ${error}`,
    });

    if (!res.headersSent) {
      res
        .status(BAD_GATEWAY)
        .type("application/json")
        .json({message: "RAG engine unavailable"});
      return;
    }

    const errorEvent = {
      type: "error",
      code: "STREAM_INTERRUPTED",
      message: "Connection with the RAG engine was interrupted",
    };
    res.write(JSON.stringify(errorEvent) + "\n");
    res.end();
  }
}

export {create};
