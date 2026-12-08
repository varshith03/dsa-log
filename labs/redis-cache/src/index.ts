
import express from "express";
import Redis from "ioredis";
import { performance } from "node:perf_hooks";

const app = express();
const redis = new Redis("redis://localhost:6379");

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

// Mock slow database function
async function slowFunction() {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    id: 1,
    name: "Varshith",
    fetchedAt: new Date().toISOString()
  };
}

// Cache-aside endpoint
app.get("/user", async (req, res) => {
  const start = performance.now();

  try {
    const cachedData = await redis.get("user:1");

    let data;
    let cacheStatus;

    if (cachedData) {
      // Cache HIT
      data = JSON.parse(cachedData);
      cacheStatus = "HIT";
    } else {
      // Cache MISS
      data = await slowFunction();

      // Store result for 10 seconds
      await redis.set("user:1", JSON.stringify(data), "EX", 10);

      cacheStatus = "MISS";
    }

    const latency = Number(
      (performance.now() - start).toFixed(2)
    );

    console.log(`Cache: ${cacheStatus} | Latency: ${latency}ms`);

    res.json({
      cache: cacheStatus,
      latency: `${latency}ms`,
      data
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
