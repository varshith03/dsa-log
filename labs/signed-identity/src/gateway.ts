import express from "express";
import { signIdentity } from "./identity";

// Stands in for real login: token -> user id.
const SESSIONS = new Map([
  ["demo-token-alice", "1001"],
  ["demo-token-bob", "2002"],
]);

export function createGateway(secret: string, apiUrl: string) {
  if (!secret) throw new Error("identity secret is required");

  const app = express();

  app.get("/me", async (req, res) => {
    const token = req.headers.authorization?.replace(/^Bearer /, "") ?? "";
    const userId = SESSIONS.get(token);
    if (!userId) {
      res.status(401).json({ error: "not_logged_in" });
      return;
    }

    // A fresh set of headers: nothing the client sent is forwarded, so a
    // client-supplied x-legacy-user-id never reaches the API.
    const upstream = await fetch(`${apiUrl}/me`, { headers: signIdentity(userId, secret) });
    res.status(upstream.status).json(await upstream.json());
  });

  return app;
}
