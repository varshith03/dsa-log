import { randomBytes } from "node:crypto";
import { createApi } from "./api";
import { createGateway } from "./gateway";

// Gateway and API share one process here, so a random per-run secret works.
// As two separate services, both would need the same IDENTITY_SECRET.
const secret = process.env.IDENTITY_SECRET || randomBytes(32).toString("hex");

createApi(secret).listen(4001, "127.0.0.1", () => console.log("API     http://127.0.0.1:4001"));
createGateway(secret, "http://127.0.0.1:4001").listen(4000, "127.0.0.1", () =>
  console.log("gateway http://127.0.0.1:4000")
);
