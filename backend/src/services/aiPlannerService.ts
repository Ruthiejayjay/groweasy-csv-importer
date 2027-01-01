import { GoogleGenAI, Type } from "@google/genai";
import { AppError, ErrorCode } from "../utils/errors";
import { RawRow } from "./csvService";
import {
  ImportOptions,
  SCHEMA_PRESETS,
  TransformPlan,
} from "../types/schema";

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

interface ColumnProfile {
  header: string;
  nonEmptyCount: number;
  uniqueCount: number;
  sampleValues: string[];
  distinctValues?: string[];
}

function profileColumns(rows: RawRow[]): ColumnProfile[] {
  if (rows.length === 0) return [];
  const headers = Object.keys(rows[0]);

  return headers.map((header) => {
    const nonEmpty: string[] = [];
    const unique = new Set<string>();

    for (const row of rows) {
      const val = (row[header] ?? "").trim();
      if (val !== "") {
        nonEmpty.push(val);
        if (unique.size < 30) unique.add(val);
      }
    }

    const profile: ColumnProfile = {
      header,
      nonEmptyCount: nonEmpty.length,
      uniqueCount: unique.size,
      sampleValues: nonEmpty.slice(0, 5),
    };

    // Include distinct values for low-cardinality columns so AI can normalize inconsistent labels
    if (unique.size > 0 && unique.size <= 20) {
      profile.distinctValues = Array.from(unique);
    }

    return profile;
  });
}

const PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedDomain: { type: Type.STRING },
    summary: { type: Type.STRING },
    issuesDetected: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    columns: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          key: { type: Type.STRING },
          label: { type: Type.STRING },
          sourceColumns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          type: {
            type: Type.STRING,
            enum: [
              "string",
              "email",
              "phone",
              "number",
              "currency",
              "date",
              "boolean",
              "category",
            ],
          },
          joinWith: { type: Type.STRING, nullable: true },
          description: { type: Type.STRING, nullable: true },
          valueMap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                from: { type: Type.STRING },
                to: { type: Type.STRING },
              },
              required: ["from", "to"],
            },
          },
        },
        required: ["key", "label", "sourceColumns", "type"],
      },
    },
  },
  required: ["detectedDomain", "summary", "issuesDetected", "columns"],
};

function buildSystemPrompt(options: ImportOptions): string {
  const preset = SCHEMA_PRESETS.find((p) => p.id === options.schemaMode);

  let modeInstructions: string;

  if (options.schemaMode === "auto") {
    modeInstructions = `MODE: AUTO-CLEAN (ANY CSV)
- Preserve all meaningful columns from the uploaded CSV (do NOT drop useful columns).
- Give each column a clean snake_case "key" and a human-readable Title Case "label".
- Merge obviously split columns ONLY if clearly helpful (e.g. "First Name" + "Last Name" -> "full_name" with joinWith: " "), otherwise map 1:1.
- Infer the accurate data "type" for every column.
- For "category" columns with inconsistent casing/typos (e.g. "paid", "PAID", "Paid"), provide valueMap entries mapping raw values to one clean canonical label.`;
  } else if (options.schemaMode === "custom" && options.customColumns?.length) {
    modeInstructions = `MODE: CUSTOM TARGET SCHEMA
Map the uploaded CSV columns onto these exact target columns:
${options.customColumns.map((c) => `- ${c}`).join("\n")}
- Use snake_case for each "key" and clean Title Case for "label".
- If a target column has no matching source column in the CSV, set sourceColumns to [].`;
  } else if (preset && preset.fields.length > 0) {
    const fieldDocs = preset.fields
      .map((f) => `- ${f.key} (${f.label}, type=${f.type}): ${f.description}`)
      .join("\n");
    modeInstructions = `MODE: PRESET (${preset.name})
Map the uploaded CSV columns onto this target schema:
${fieldDocs}
- Include every preset field in "columns" in order. If a preset field has no matching column in the CSV, set sourceColumns to [].
- You may merge multiple source columns into one target field using joinWith (e.g. " " or "; ").`;
  } else {
    modeInstructions = `MODE: AUTO-CLEAN — preserve and clean all columns from the uploaded CSV.`;
  }

  return `You are RowCraft's AI CSV schema planner. Given column profiles and sample rows from ANY arbitrary CSV file, produce a deterministic transformation plan.

${modeInstructions}

RULES:
1. Every string inside "sourceColumns" MUST match an exact header string from the input CSV. Never invent header names.
2. "detectedDomain" should be a short 2–4 word label (e.g. "Sales Pipeline", "E-commerce Orders", "Customer Support Tickets", "Real Estate Leads").
3. "summary" should be 1 concise sentence explaining what the file contains and how it will be cleaned.
4. "issuesDetected" should list 1–5 concrete data quality observations spotted in the sample (e.g. mixed date formats, messy casing, extra whitespace, missing values, inconsistent status labels). Keep each item short.
5. Never fabricate data.`;
}

function buildUserPrompt(rows: RawRow[]): string {
  const profiles = profileColumns(rows);
  const sampleRows = rows.slice(0, 12);

  return JSON.stringify({
    totalRows: rows.length,
    columnProfiles: profiles,
    sampleRows,
  });
}

export async function planTransformation(
  rows: RawRow[],
  options: ImportOptions,
): Promise<TransformPlan> {
  if (!genAI) {
    throw new AppError(
      ErrorCode.AI_PROVIDER_NOT_CONFIGURED,
      "No AI provider configured — set GEMINI_API_KEY in your environment",
      500,
    );
  }

  const response = await genAI.models.generateContent({
    model: MODEL,
    contents: buildUserPrompt(rows),
    config: {
      systemInstruction: buildSystemPrompt(options),
      responseMimeType: "application/json",
      responseSchema: PLAN_SCHEMA,
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const text = response.text;
  if (!text) {
    throw new AppError(
      ErrorCode.AI_EXTRACTION_FAILED,
      "Gemini returned an empty transformation plan",
      502,
    );
  }

  let plan: TransformPlan;
  try {
    plan = JSON.parse(text) as TransformPlan;
  } catch {
    throw new AppError(
      ErrorCode.AI_EXTRACTION_FAILED,
      "Gemini returned invalid JSON for transformation plan",
      502,
    );
  }

  if (!Array.isArray(plan.columns) || plan.columns.length === 0) {
    // Safe fallback: preserve original headers as string columns
    const headers = Object.keys(rows[0] || {});
    plan.columns = headers.map((h) => ({
      key: h
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "") || h,
      label: h,
      sourceColumns: [h],
      type: "string",
    }));
  }

  // Filter out any hallucinated source column names not actually present in the CSV
  const validHeaders = new Set(Object.keys(rows[0] || {}));
  plan.columns = plan.columns.map((col) => ({
    ...col,
    sourceColumns: (col.sourceColumns || []).filter((h) => validHeaders.has(h)),
  }));

  return plan;
}