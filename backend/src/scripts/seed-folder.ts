import {LEVEL} from "../constants.ts";
import {createFolder, getFolder} from "../repositories/folder.repository.ts";
import {logger} from "../helpers/logger.helpers.ts";

const SEED_FOLDERS = [
  {
    id: "f1",
    name: "manuali-climatizzazione",
    title: "Manuali climatizzazione",
  },
  {
    id: "f2",
    name: "auto",
    title: "Auto",
  },
  {
    id: "f3",
    name: "casa-e-contratti",
    title: "Casa e contratti",
  },
  {
    id: "f4",
    name: "varie",
    title: "Varie",
  },
];

export function createSeedFolder() {
  const found = [];
  const created = [];

  for (const seed of SEED_FOLDERS) {
    const foundFolder = getFolder(seed.id);

    if (foundFolder) {
      found.push(foundFolder);
      continue;
    }

    const createdFolder = createFolder({
      name: seed.name,
      id: seed.id,
      title: seed.title,
    });

    created.push(createdFolder);
  }

  const listFound = found.map((item) => item.title).join(", ");
  const listcreated = created.map((item) => item.title).join(", ");

  if (created.length) {
    logger({level: LEVEL.INFO, text: `Created seeds: ${listcreated}`});
  }

  if (found.length) {
    logger({level: LEVEL.INFO, text: `Found seeds: ${listFound}`});
  }
}
