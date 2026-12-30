import { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { AppError, ErrorCode } from "../utils/errors";

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const auth = getAuth(req);

  if (!auth.userId) {
    return next(
      new AppError(
        ErrorCode.UNAUTHORIZED,
        "Authentication required. Please sign in.",
        401,
      ),
    );
  }

  next();
}