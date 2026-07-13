// import express from "express";
// import { spawn } from "child_process";
// import path from "path";

// const router = express.Router();

// router.post("/risk", (req, res) => {
//   const { lat, lon } = req.body;

//   if (!lat || !lon) {
//     return res.status(400).json({ error: "lat & lon required" });
//   }

//   const scriptPath = path.join(
//     process.cwd(),
//     "ml",
//     "run_inference.py"
//   );

//   const python = spawn("python", [
//     scriptPath,
//     JSON.stringify({ lat, lon })
//   ]);

//   let output = "";

//   python.stdout.on("data", (data) => {
//     output += data.toString();
//   });

//   python.stderr.on("data", (err) => {
//     console.error("Python stderr:", err.toString());
//   });

//   python.on("close", () => {
//     try {
//       res.json(JSON.parse(output));
//     } catch {
//       res.status(500).json({
//         error: "ML inference failed",
//         raw: output
//       });
//     }
//   });
// });

// export default router;


const express = require("express");
const { spawn } = require("child_process");
const path = require("path");

const router = express.Router();

router.post("/risk", (req, res) => {
  const { lat, lon } = req.body;

  if (lat === undefined || lon === undefined) {
    return res.status(400).json({
      error: "lat & lon required",
      received: req.body,
    });
  }

  const scriptPath = path.join(
    process.cwd(),
    "ml",
    "run_inference.py"
  );

  console.log("▶ ML REQUEST:", { lat, lon });

  // ✅ USE `python` (Windows-safe)
  const python = spawn("python", [
    scriptPath,
    lat.toString(),
    lon.toString(),
  ]);

  let stdout = "";
  let stderr = "";

  python.stdout.on("data", (data) => {
    stdout += data.toString();
  });

  python.stderr.on("data", (data) => {
    stderr += data.toString();
    console.error("🐍 PYTHON STDERR:\n", data.toString());
  });

  // 🔴 IMPORTANT: handle spawn errors (prevents Node crash)
  python.on("error", (err) => {
    console.error("❌ Failed to start Python:", err);
    return res.status(500).json({
      error: "Failed to start Python process",
      details: err.message,
    });
  });

  python.on("close", (code) => {
    if (code !== 0) {
      return res.status(500).json({
        error: "Python process crashed",
        exitCode: code,
        stderr,
        stdout,
      });
    }

    try {
      return res.json(JSON.parse(stdout));
    } catch (e) {
      return res.status(500).json({
        error: "Invalid JSON from Python",
        stdout,
        stderr,
      });
    }
  });
});

module.exports = router;



