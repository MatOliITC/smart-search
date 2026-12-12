import {DOCUMENT_STATUS} from "../constants.ts";
import {
  createDocument,
  deleteDocument,
  getDocument,
  listDocuments,
  updateDocumentStatus,
} from "../repositories/document.repository.ts";

const test = createDocument({
  folderId: "f1",
  name: "testDocument",
  title: "Test document",
});
console.log("Created: ", test);
const list = listDocuments({folderId: "f1"});
console.log("List: ", list);
const getDoc = getDocument({id: test.id});
console.log("Get doc: ", getDoc);
const updated = updateDocumentStatus({
  id: test.id,
  status: DOCUMENT_STATUS.READY,
  chunks: 12,
  errorCode: null,
});
console.log("Is updated? ", updated);
const updatedDoc = getDocument({id: test.id});
console.log("Updated doc: ", updatedDoc);
const deleteDoc = deleteDocument({id: test.id});
console.log("Is deleted? ", deleteDoc);
