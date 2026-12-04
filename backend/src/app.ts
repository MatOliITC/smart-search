import express from "express";
import {healthRouter} from "./routes/health.ts";
import {queryRouter} from "./routes/query.ts";
import {foldersRouter} from "./routes/folder.ts";
import {createSeedFolder} from "./scripts/seed-folder.ts";

const app = express();

createSeedFolder();

app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/query", queryRouter);
app.use("/api/folders", foldersRouter);

export default app;
