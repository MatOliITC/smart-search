import {Router} from "express";
import {create} from "../controllers/query.ts";

export const queryRouter = Router();

queryRouter.post("/", create);
