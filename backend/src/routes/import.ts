import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { getAuth } from "@clerk/express";
import { parseCsv } from "../services/csvService";
import { planTransformation } from "../services/aiPlannerService";
import { applyTransformPlan } from "../services/transformEngine";
import { withRetry } from "../utils/batchRetry";
import { AppError, ErrorCode } from "../utils/errors";
import { ImportResult } from "../types/importResult";
import { ImportOptions, SCHEMA_PRESETS, SchemaMode } from "../types/schema";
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

const VALID_MODES = new Set<SchemaMode>([
  "auto",
  "crm_leads",
  "ecommerce_orders",
  "product_inventory",
  "custom",
]);

function parseStringArray(raw: unknown): string[] | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((v) => String(v).trim()).filter(Boolean);
    }
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
}

router.get("/presets", (_req, res) => {
  res.json({ presets: SCHEMA_PRESETS });
});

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

      const rawMode = String(req.body?.schemaMode || "auto") as SchemaMode;
      const schemaMode: SchemaMode = VALID_MODES.has(rawMode) ? rawMode : "auto";

      const options: ImportOptions = {
        schemaMode,
        customColumns: parseStringArray(req.body?.customColumns),
        requiredFields: parseStringArray(req.body?.requiredFields),
        deduplicate: req.body?.deduplicate === "true",
      };

      const startedAt = Date.now();
      const csvText = req.file.buffer.toString("utf-8");
      const rows = parseCsv(csvText);

      // 1 single Gemini call to design the transformation plan
      const plan = await withRetry(
        () => planTransformation(rows, options),
        2,
      );

      // Deterministic, instant transformation across all rows
      const { imported, skipped, cellsCleaned } = applyTransformPlan(
        rows,
        plan,
        options,
      );

      const durationMs = Date.now() - startedAt;
      const aiSummary = {
        detectedDomain: plan.detectedDomain,
        summary: plan.summary,
        issuesDetected: plan.issuesDetected || [],
      };

      const importId = await saveImport({
        userId,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        rawCsv: csvText,
        schemaMode,
        columns: plan.columns,
        aiSummary,
        totalRows: rows.length,
        imported,
        skipped,
        cellsCleaned,
        durationMs,
      });

      const result: ImportResult = {
        importId,
        fileName: req.file.originalname,
        schemaMode,
        columns: plan.columns,
        aiSummary,
        imported,
        skipped,
        totalRows: rows.length,
        totalImported: imported.length,
        totalSkipped: skipped.length,
        cellsCleaned,
        durationMs,
      };

      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

export default router;