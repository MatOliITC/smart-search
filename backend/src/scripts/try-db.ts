import {db} from "../db/database.ts";

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
  .all();

console.log(tables);
