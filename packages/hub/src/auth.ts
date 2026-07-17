import type { Request, Response, NextFunction } from "express";

export type AuthMode = "none" | "apikey";

export function createAuthMiddleware(mode: AuthMode, apiKey?: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (mode === "none") return next();
    const header = req.headers.authorization || "";
    const token = header.replace(/^Bearer\s+/i, "").trim();
    const key = apiKey || process.env.OBS_API_KEY || "";
    if (!key) {
      res.status(500).json({ code: 500, message: "OBS_API_KEY not configured", data: null });
      return;
    }
    if (token !== key) {
      res.status(401).json({ code: 401, message: "unauthorized", data: null });
      return;
    }
    next();
  };
}
