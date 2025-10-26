import express from "express";
import axios from "axios";
import multer from "multer";
import cors from "cors"; 
import FormData from "form-data";
import fs from "fs";
import dotenv from "dotenv";
import PDFMerger from "pdf-merger-js";
import { PDFDocument } from "pdf-lib";

dotenv.config();

const app = express();
app.use(cors());
const upload = multer({ dest: "uploads/" });

app.post("/convert", upload.single("File"), async (req, res) => {
  const file = req.file;

  const formData = new FormData();
  formData.append("File", fs.createReadStream(file.path), {
    filename: file.originalname, 
    contentType:
      file.originalname.endsWith(".docx")
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : file.originalname.endsWith(".xlsx")
        ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        : file.originalname.endsWith(".pptx")
        ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        : "application/octet-stream",
  });

  console.log("Received file:", file.originalname);
  const ext = file.originalname.split(".").pop().toLowerCase();
  let endpoint = "";
  if (ext === "docx") endpoint = "https://v2.convertapi.com/convert/docx/to/pdf";
  else if (ext === "xlsx") endpoint = "https://v2.convertapi.com/convert/xlsx/to/pdf";
  else if (ext === "pptx") endpoint = "https://v2.convertapi.com/convert/pptx/to/pdf";
  else {
    fs.unlinkSync(file.path);
    return res.status(400).send("Unsupported file type");
  }

 
try {
    const apiResponse = await axios.post(endpoint, formData, {
      headers: {
        Authorization: `Bearer ${process.env.CONVERTAPI_SECRET}`,
        ...formData.getHeaders(),
      },

    });

    const apiData = apiResponse.data;

    if (!apiData.Files || apiData.Files.length === 0) {
        throw new Error("Conversion failed: API returned no file data.");
    }

    const fileData = apiData.Files[0].FileData;
    const fileName = apiData.Files[0].FileName;

    if (!fileData) {
         throw new Error("Conversion failed: FileData is missing in API response.");
    }

    const pdfBuffer = Buffer.from(fileData, 'base64');
    
    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
    });
    res.send(pdfBuffer); 

  } catch (err) {
    console.error("Conversion error:", err.response?.data || err.message);
    res.status(500).json({
        error: "Conversion failed",
        details: err.response?.data || err.message,
    });
  } finally {
    if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
    }
  }
});

app.post('/merge', upload.array('files', 10), async (req, res) => {
  const files = req.files;

  if (!files || files.length < 2) {
    return res.status(400).send('Please upload at least 2 PDF files to merge.');
  }

  try {
    const merger = new PDFMerger();

    for (const file of files) {
      await merger.add(file.path); 
    }

    const mergedPdfBuffer = await merger.saveAsBuffer();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="merged.pdf"`,
    });
    res.send(mergedPdfBuffer);

  } catch (error) {
    console.error('Error merging PDFs:', error);
    res.status(500).send('Failed to merge PDFs.');
  } finally {
    files.forEach(file => {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    });
  }
});

app.post("/compress", upload.single("file"), async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).send("No file uploaded.");
  }

  try {
    const pdfBytes = fs.readFileSync(file.path);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true, compress: true });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.originalname.replace(/\.\w+$/, "-compressed.pdf")}"`,
    });
    res.send(Buffer.from(compressedPdfBytes));
  } catch (err) {
    console.error("PDF compression error:", err);
    res.status(500).send("Failed to compress PDF.");
  } finally {
    if (file && fs.existsSync(file.path)) fs.unlinkSync(file.path);
  }
});

app.listen(4000, () => console.log("Server running on port 4000"));
