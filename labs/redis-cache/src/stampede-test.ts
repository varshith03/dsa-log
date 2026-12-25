// Fires 50 requests at the same moment against a cold cache key,
// then reports how many of them reached the database.

const BASE = "http://127.0.0.1:3010";
const PARALLEL = 50;

type Result = { status: number; source: string; ms: number };

async function run(path: string) {
  await fetch(`${BASE}/reset`, { method: "POST" });

  const start = Date.now();
  const results: Result[] = await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      const res = await fetch(`${BASE}${path}`);
      const body = (await res.json()) as { source?: string };
      return { status: res.status, source: body.source ?? "none", ms: Date.now() - start };
    })
  );

  const { dbHits } = (await (await fetch(`${BASE}/stats`)).json()) as { dbHits: number };
  const slowest = Math.max(...results.map((r) => r.ms));

  const breakdown: Record<string, number> = {};
  for (const r of results) {
    const key = `${r.status} ${r.source}`;
    breakdown[key] = (breakdown[key] ?? 0) + 1;
  }

  console.log(`\n${path}`);
  console.log(`  requests:        ${PARALLEL}`);
  console.log(`  DB hits:         ${dbHits}`);
  console.log(`  slowest request: ${slowest} ms`);
  console.log(`  responses:`, breakdown);
}

async function main() {
  await run("/naive");
  await run("/locked");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
