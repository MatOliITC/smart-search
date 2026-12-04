import type {Level} from "../constants.ts";

export function logger({text, level}: {text: string; level: Level}) {
  const message = `[${level}] | ${new Date().toISOString()}: ${text}`;
  console.log(message);
}
