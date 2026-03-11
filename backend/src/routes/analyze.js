import { Router } from "express";
import { upload } from "../middlewares/upload.js";
import { parseFile } from "../services/parser.js";
import { generateSummary } from "../services/ai.js";
import { sendSummaryEmail } from "../services/email.js";

export const analyzeRouter = Router();

analyzeRouter.post(
  "/analyze",
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const { email } = req.body;
    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "A valid recipient email is required." });
    }

    try {
      const parsedData = await parseFile(req.file.buffer, req.file.originalname);
      const summary = await generateSummary(parsedData, req.file.originalname);
      await sendSummaryEmail(email, summary, req.file.originalname);

      return res.status(200).json({
        message: "Summary generated and sent successfully.",
        recipient: email,
        preview: summary,
        meta: {
          filename: req.file.originalname,
          rows: parsedData.rowCount,
          columns: parsedData.columns,
        },
      });
    } catch (err) {
      console.error("Analysis error:", err.message);

      if (err.message.includes("AI generation")) return res.status(502).json({ error: err.message });
      if (err.message.includes("Email delivery")) return res.status(502).json({ error: err.message });
      if (err.message.includes("no data") || err.message.includes("Unsupported"))
        return res.status(400).json({ error: err.message });

      return res.status(500).json({ error: "An unexpected error occurred." });
    }
  }
);