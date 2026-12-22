import {LEVEL} from "../constants.ts";
import {logger} from "../helpers/logger.helpers.ts";

type Job = () => Promise<void>;

const jobs: Job[] = [];
let isRunning = false;

async function runNext() {
  if (isRunning) {
    return;
  }

  isRunning = true;

  while (jobs.length) {
    const job = jobs.shift();

    if (!job) {
      break;
    }

    try {
      await job();
    } catch (error) {
      logger({text: `Job failed: ${String(error)}`, level: LEVEL.ERROR});
    }
  }

  isRunning = false;
}

export function enqueue(job: Job) {
  jobs.push(job);
  void runNext();
}
