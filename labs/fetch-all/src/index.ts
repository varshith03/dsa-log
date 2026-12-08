
import { fetchAll } from "./fetchAll";

async function main() {
  const urls = [
    "http://localhost:4000/item/1",
    "http://localhost:4000/item/2",
    "http://localhost:4000/item/3",
    "http://localhost:4000/item/4",
    "http://localhost:4000/item/5",
    "http://localhost:4000/item/6"
  ];

  const start = Date.now();

  const results = await fetchAll(urls, {
    limit: 3,
    retries: 3
  });

  console.log("Results:", results);
  console.log("Total time:", Date.now() - start, "ms");
}

main().catch(console.error);
