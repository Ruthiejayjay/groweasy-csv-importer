import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { clerkMiddleware, getAuth } from "@clerk/express";
import importRouter from "./routes/import";
import { requireAuth } from "./middleware/requireAuth";
import { initDb, pool } from "./db/pool";
import { AppError, ErrorCode } from "./utils/errors";

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

app.use(cors({ origin: CORS_ORIGIN.split(","), credentials: true }));
app.use(express.json());
app.use(clerkMiddleware());

app.get("/health", async (_req, res) => {
  let dbConnected = false;
  try {
    await pool.query("SELECT 1");
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  res.json({
    status: "ok",
    dbConnected,
    providerConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.get("/api/me", requireAuth, (req, res) => {
  const { userId } = getAuth(req);
  res.json({ userId });
});

app.use("/api", importRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({ code: err.code, message: err.message });
  }

  console.error(err);
  res.status(500).json({
    code: ErrorCode.INTERNAL_ERROR,
    message: "An unexpected error occurred",
  });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`RowCraft backend listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize PostgreSQL:", err);
    process.exit(1);
  });
