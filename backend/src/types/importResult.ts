import { CrmRecord } from "./crm";
import { SkippedRecord } from "../services/validationService";

export interface ImportResult {
  importId?: string;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
  totalImported: number;
  totalSkipped: number;
}
