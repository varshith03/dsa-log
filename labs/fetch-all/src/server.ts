
import express from "express";

const app = express();

const attempts = new Map<string, number>();

app.get("/item/:id", async (req, res) => {
  const id = req.params.id;

  const count = (attempts.get(id) || 0) + 1;
  attempts.set(id, count);

  await new Promise(resolve => setTimeout(resolve, 300));

  if (count <= 2) {
    console.log(`FAIL: ${id}, attempt ${count}`);
    return res.status(500).json({ error: "Temporary failure" });
  }

  console.log(`SUCCESS: ${id}`);

  res.json({ id, message: "Success" });
});

app.listen(4000, () => {
  console.log("Flaky server running on port 4000");
});
