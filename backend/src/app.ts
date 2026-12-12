import express from "express";
import {healthRouter} from "./routes/health.ts";
import {queryRouter} from "./routes/query.ts";
import {foldersRouter} from "./routes/folder.ts";
import {createSeedFolder} from "./scripts/seed-folder.ts";
import {documentRouter} from "./routes/document.ts";

const app = express();

createSeedFolder();

app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/query", queryRouter);
app.use("/api/folders", foldersRouter);
app.use("/api/folders", documentRouter);

export default app;
