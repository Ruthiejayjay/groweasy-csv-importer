import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { getAuth } from "@clerk/express";
import { parseCsv, batchRows, RowBatch } from "../services/csvService";
import { extractBatch, ExtractedRecord } from "../services/aiExtractionService";
import { validateAndSplit, SkippedRecord } from "../services/validationService";
import { withRetry, runWithConcurrency } from "../utils/batchRetry";
import { AppError, ErrorCode } from "../utils/errors";
import { ImportResult } from "../types/importResult";
import { requireAuth } from "../middleware/requireAuth";
import { saveImport } from "../db/importRepository";

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.toLowerCase().endsWith(".csv");

    if (!isCsv) {
      cb(new AppError(ErrorCode.INVALID_CSV, "Only .csv files are accepted"));
      return;
    }

    cb(null, true);
  },
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

const router = Router();

const BATCH_SIZE = Number(process.env.BATCH_SIZE) || 25;
const BATCH_CONCURRENCY = Number(process.env.BATCH_CONCURRENCY) || 4;
const BATCH_MAX_RETRIES = Number(process.env.BATCH_MAX_RETRIES) || 3;

router.post(
  "/import",
  requireAuth,
  upload.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = getAuth(req);
      if (!userId) {
        throw new AppError(ErrorCode.UNAUTHORIZED, "Unauthorized", 401);
      }

      if (!req.file) {
        throw new AppError(
          ErrorCode.NO_FILE_UPLOADED,
          "No CSV file was uploaded",
        );
      }

      const startedAt = Date.now();
      const csvText = req.file.buffer.toString("utf-8");
      const rows = parseCsv(csvText);
      const batches: RowBatch[] = batchRows(rows, BATCH_SIZE);

      const result: ImportResult = {
        imported: [],
        skipped: [],
        totalImported: 0,
        totalSkipped: 0,
      };

      await runWithConcurrency(batches, BATCH_CONCURRENCY, async (batch) => {
        try {
          const extracted: ExtractedRecord[] = await withRetry(
            () => extractBatch(batch.rows, batch.rowNumbers),
            BATCH_MAX_RETRIES,
          );

          const { imported, skipped } = validateAndSplit(
            extracted,
            batch.rows,
            batch.rowNumbers,
          );
          result.imported.push(...imported);
          result.skipped.push(...skipped);
        } catch (err) {
          const reason =
            err instanceof Error
              ? err.message
              : "AI extraction failed for this batch";
          const batchSkipped: SkippedRecord[] = batch.rowNumbers.map(
            (rowNum, idx) => ({
              row: rowNum,
              reason: `Batch processing failed: ${reason}`,
              raw: batch.rows[idx],
            }),
          );
          result.skipped.push(...batchSkipped);
        }
      });

      result.totalImported = result.imported.length;
      result.totalSkipped = result.skipped.length;

      const importId = await saveImport({
        userId,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        rawCsv: csvText,
        totalRows: rows.length,
        imported: result.imported,
        skipped: result.skipped,
        durationMs: Date.now() - startedAt,
      });

      result.importId = importId;

      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
