import type {DocumentStatus} from "../constants.ts";

export type Document = {
  id: string;
  folder_id: string;
  name: string;
  title: string;
  status: DocumentStatus;
  chunks: number | null;
  error_code: string | null;
  created_at: string;
};
