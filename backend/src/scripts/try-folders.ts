import {
  createFolder,
  listFolders,
  getFolder,
  deleteFolder,
} from "../repositories/folder.repository.ts";

const test = createFolder({name: "test"});
console.log("Created:", test);
const list = listFolders();
console.log(list);
const get = getFolder(test.id);
console.log(get);
const isDeleted = deleteFolder(test.id);
console.log(isDeleted);
console.log(getFolder("non-esiste"));
console.log(deleteFolder(test.id));
