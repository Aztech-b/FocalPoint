const express = require("express");
const multer = require("multer");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();
fs.mkdirSync("uploads", { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".pdf";
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({ storage });
app.post("/extract", upload.single("book"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF uploaded" });
  }

  const inputPdfPath = req.file.path;
  const outputTxtPath = `${inputPdfPath}.txt`;

  // Run: python3 extract.py <inputPdfPath> <outputTxtPath>
  // Note: If you use a virtual environment, point to './.venv/bin/python' instead of 'python3'
  const pythonProcess = spawn("./.venv/bin/python", ["-u", "main.py", inputPdfPath, outputTxtPath], {
    stdio: "inherit",
  });
  // const pythonProcess = spawn("./.venv/bin/python", ["main.py", inputPdfPath, outputTxtPath]);

  // Log any Python errors to the Node console
  // pythonProcess.stderr.on("data", data => {
  //   console.error(`Python Error: ${data}`);
  // });

  // When Python finishes running:
  pythonProcess.on("close", code => {
    if (code !== 0) {
      return res.status(500).json({ error: "Failed to process PDF" });
    }

    // Read the cleaned text file that Python generated
    const data = fs.readFileSync(outputTxtPath, "utf-8");

    // Clean up temporary files so your server hard drive doesn't fill up
    // fs.unlinkSync(inputPdfPath);
    // fs.unlinkSync(outputTxtPath);

    // Send the cleaned book text back to your frontend
    res.json(data);
  });
});

app.listen(3000, () => console.log("Server running on port 3000"));
