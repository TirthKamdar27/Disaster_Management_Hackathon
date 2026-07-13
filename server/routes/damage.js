// const express = require("express");
// const { spawn } = require("child_process");
// const path = require("path");

// const router = express.Router();

// router.post("/map", (req, res) => {
//   const { city, bbox } = req.body;

//   // -----------------------------
//   // Validation
//   // -----------------------------
//   if (!city || !bbox || !Array.isArray(bbox)) {
//     return res.status(400).json({
//       error: "city and bbox (array) are required",
//       received: req.body
//     });
//   }

//   const scriptPath = path.join(
//     process.cwd(),
//     "damage",
//     "run_damage_inference.py"
//   );

//   console.log("🛰️ DAMAGE REQUEST:", { city, bbox });
//   console.log("🐍 Python script:", scriptPath);

//   const python = spawn("python", [
//     scriptPath,
//     JSON.stringify({ city, bbox }),
//   ]);

//   let stdout = "";
//   let stderr = "";

//   // -----------------------------
//   // Capture STDOUT
//   // -----------------------------
//   python.stdout.on("data", (data) => {
//     stdout += data.toString();
//   });

//   // -----------------------------
//   // Capture STDERR (warnings allowed)
//   // -----------------------------
//   python.stderr.on("data", (data) => {
//     stderr += data.toString();
//     console.warn("🐍 PYTHON STDERR:\n", data.toString());
//   });

//   // -----------------------------
//   // Process exit
//   // -----------------------------
//   python.on("close", (code) => {
//     console.log("🐍 Python exit code:", code);

//     // ❌ Python actually crashed
//     if (code !== 0) {
//       return res.status(500).json({
//         error: "Damage inference crashed",
//         exitCode: code,
//         stderr,
//         stdout
//       });
//     }

//     // ❌ Python returned invalid JSON
//     try {
//       const result = JSON.parse(stdout);
//       return res.json(result);
//     } catch (err) {
//       return res.status(500).json({
//         error: "Invalid JSON from damage inference",
//         parseError: err.message,
//         stdout,
//         stderr
//       });
//     }
//   });
// });

// module.exports = router;


const express = require("express");
const { spawn } = require("child_process");
const path = require("path");

const router = express.Router();

router.post("/map", (req, res) => {
  const { city, bbox } = req.body;

  if (!city || !bbox) {
    return res.status(400).json({ error: "city and bbox required" });
  }

  const script = path.join(
    process.cwd(),
    "damage",
    "run_damage_inference.py"
  );

  const python = spawn("python", [
    script,
    JSON.stringify({ city, bbox }),
  ]);

  let stdout = "";
  let stderr = "";

  python.stdout.on("data", d => stdout += d.toString());
  python.stderr.on("data", d => stderr += d.toString());

  python.on("close", () => {
    try {
      const result = JSON.parse(stdout);
      res.json(result);
    } catch (e) {
      res.status(500).json({
        error: "Invalid JSON from damage inference",
        stderr,
        stdout
      });
    }
  });
});

module.exports = router;
