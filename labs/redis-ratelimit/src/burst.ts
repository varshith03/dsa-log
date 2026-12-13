// Phase 2: show the fixed-window boundary burst.
// Limit is 5 req / 10s. The window starts at request 1 and ends 10s later.
// We send 5 requests near the end of window 1, then 5 right after it resets.
// All 10 pass within ~1.7s, which is double the limit.

const URL = "http://127.0.0.1:3001/";
const start = Date.now();
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function hit(label: string) {
  const res = await fetch(URL);
  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`${elapsed}s  ${label.padEnd(28)} ${res.status}`);
}

async function main() {
  await hit("req 1 (starts window 1)");   // t=0, count 1
  await sleep(8500);
  for (let i = 2; i <= 5; i++) {
    await hit(`req ${i} (window 1)`);      // t~8.5s, count 2..5, all 200
  }
  await hit("req 6 (window 1, over)");     // t~8.5s, count 6, 429
  await sleep(1700);                       // window 1 ends at t~10s
  for (let i = 7; i <= 11; i++) {
    await hit(`req ${i} (window 2)`);      // t~10.2s, new window, all 200
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
