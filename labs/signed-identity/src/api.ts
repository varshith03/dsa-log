import express from "express";
import { verifyIdentity } from "./identity";

export function createApi(secret: string) {
  if (!secret) throw new Error("identity secret is required");

  const app = express();

  app.use((req, res, next) => {
    const result = verifyIdentity(req.headers, secret);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }
    // Handlers read the verified value, never the raw header.
    res.locals.userId = result.userId;
    next();
  });

  app.get("/me", (_req, res) => {
    res.json({ userId: res.locals.userId });
  });

  return app;
}
