// server.js
import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
//import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Use Multer for file uploads
const upload = multer({ dest: "uploads/" });

// In-memory store for uploaded documents
let documents = [];
let docIdCounter = 1;

// Open AI client setup
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// -------------------
// Upload Documents
// -------------------
app.post("/api/upload", upload.array("files"), async (req, res) => {
  try {
    const results = [];

    for (const file of req.files) {
      const content = fs.readFileSync(file.path, "utf-8");

      // Open AI service to generate summary and markdown
      // const response = await openai.chat.completions.create({
      //   model: "gpt-4o-mini",
      //   messages: [
      //     { role: "system", content: "You summarize documents clearly and concisely." },
      //     { role: "user", content: `Summarize the following document:\n\n${content}` },
      //   ],
      // });

      // const summary = response.choices[0].message.content;

      // Mock AI summary & markdown
      const summary = `Summary for ${file.originalname} (mocked)`;
      const markdown = `# ${file.originalname}\n\nThis is mocked markdown content.`;

      // Store in memory
      const doc = {
        id: docIdCounter++,
        filename: file.originalname,
        content,
        summary,
        markdown,
      };
      documents.push(doc);

      results.push(doc);

      // Remove temp file
      fs.unlinkSync(file.path);
    }

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upload documents" });
  }
});

// -------------------
// Get All Documents
// -------------------
app.get("/api/documents", (req, res) => {
  res.json(documents);
});

// -------------------
// Get Document by ID
// -------------------
app.get("/api/documents/:id", (req, res) => {
  const id = Number(req.params.id);
  const doc = documents.find((d) => d.id === id);
  if (!doc) return res.status(404).json({ error: "Document not found" });

  res.json(doc);
});

// -------------------
// Start Server
// -------------------
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Mock backend running on port ${PORT}`);
});