import express from "express";
import {healthRouter} from "./routes/health.ts";
import {queryRouter} from "./routes/query.ts";
import {foldersRouter} from "./routes/folder.ts";

const app = express();

app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/query", queryRouter);
app.use("/api/folders", foldersRouter);

export default app;
