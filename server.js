const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Papa = require("papaparse");

// 🔥 AI import
const { processQuery } = require("./ai");

const app = express();
app.use(cors());
app.use(express.json());

let storedData = [];

// 📁 File upload setup
const upload = multer({ storage: multer.memoryStorage() });


// ✅ Test route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});


// ✅ CSV Upload Route
app.post("/upload", upload.single("file"), (req, res) => {
  try {
    const csv = req.file.buffer.toString();

    const parsed = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true,
    });

    storedData = parsed.data;

    res.json(storedData);

  } catch (error) {
    res.status(500).json({ error: "Upload failed" });
  }
});


// 🤖 ✅ AI Query Route (FINAL)
app.post("/query", async (req, res) => {
  try {
    const { query } = req.body;

    if (!storedData.length) {
      return res.status(400).json({ error: "No data uploaded" });
    }
console.log("Query received:", query);
    // 🔥 AI call
    const aiResult = await processQuery(query);
    console.log("AI Result:", aiResult);

    let result = [];

    // 🔹 TOP
    if (aiResult.operation === "top") {
      result = storedData
        .sort((a, b) => Number(b[aiResult.metric]) - Number(a[aiResult.metric]))
        .slice(0, aiResult.limit || 3);
    }

    // 🔹 AVERAGE
    else if (aiResult.operation === "average") {
      const sum = storedData.reduce(
        (acc, row) => acc + Number(row[aiResult.metric]),
        0
      );
      result = sum / storedData.length;
    }

    // 🔹 DEFAULT (fallback)
    else {
      result = storedData;
    }

    res.json({ result, aiResult });

  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: "AI Query failed" });
  }
});


// 🚀 Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});