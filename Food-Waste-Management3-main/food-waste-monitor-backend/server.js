const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "food-waste-data.json");
const DEFAULT_LIMIT = 500;

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

function readStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return {
      limit: Number(parsed.limit) > 0 ? Number(parsed.limit) : DEFAULT_LIMIT,
      logs: Array.isArray(parsed.logs) ? parsed.logs : []
    };
  } catch {
    return { limit: DEFAULT_LIMIT, logs: [] };
  }
}

function writeStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temp = DB_FILE + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(store, null, 2));
  fs.renameSync(temp, DB_FILE);
}

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Food Waste Management System API is running" });
});

app.get("/api/dashboard", (_req, res) => {
  const store = readStore();
  res.json({ limit: store.limit, logs: store.logs.slice(0, 500) });
});

app.post("/api/readings", (req, res) => {
  const grams = Number(req.body.grams);
  const student = cleanText(req.body.student, 24);
  const block = cleanText(req.body.block, 24);

  if (!Number.isFinite(grams) || grams < 0 || grams > 10000000) {
    return res.status(400).json({ error: "Enter a valid waste weight in grams." });
  }
  if (!student || !block) {
    return res.status(400).json({ error: "Student ID and hostel block are required." });
  }

  const store = readStore();
  const reading = {
    id: Date.now().toString() + "-" + Math.random().toString(16).slice(2),
    ts: Date.now(),
    grams,
    thr: store.limit,
    student,
    block
  };
  store.logs.unshift(reading);
  store.logs = store.logs.slice(0, 5000);
  writeStore(store);
  res.status(201).json({ message: "Reading saved", reading });
});

app.put("/api/limit", (req, res) => {
  const limit = Number(req.body.limit);
  if (!Number.isFinite(limit) || limit <= 0 || limit > 10000000) {
    return res.status(400).json({ error: "Warning limit must be greater than 0." });
  }
  const store = readStore();
  store.limit = limit;
  writeStore(store);
  res.json({ message: "Warning limit updated", limit: store.limit });
});

app.put("/api/readings/:id", (req, res) => {
  const student = cleanText(req.body.student, 24);
  const block = cleanText(req.body.block, 24);
  if (!student || !block) {
    return res.status(400).json({ error: "Student ID/name and hostel block are required." });
  }
  const store = readStore();
  const reading = store.logs.find((r) => String(r.id) === String(req.params.id));
  if (!reading) return res.status(404).json({ error: "Reading not found." });
  reading.student = student;
  reading.block = block;
  writeStore(store);
  res.json({ message: "Reading updated", reading });
});

app.delete("/api/readings", (_req, res) => {
  const store = readStore();
  store.logs = [];
  writeStore(store);
  res.json({ message: "All readings deleted" });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  console.log(`Food Waste Management System running at http://localhost:${PORT}`);
});
