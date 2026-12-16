import {getDocument} from "../repositories/document.repository.ts";
import {indexDocument} from "../services/indexing.service.ts";

const id = process.argv[2];

if (!id) {
  console.error("Uso: node src/scripts/try-index-document.ts <id-documento>");
  process.exit(1);
}

const document = getDocument({id});

if (!document) {
  console.error(`Documento ${id} non trovato`);
  process.exit(1);
}

await indexDocument(document);

console.log(getDocument({id}));
