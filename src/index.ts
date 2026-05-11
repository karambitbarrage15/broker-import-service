import express from "express";
import multer from "multer";

import { detectBroker } from "./parsers/detectBroker";

import { parseZerodhaCSV } from "./parsers/zerodha.parser";

import { parseIBKRCsv } from "./parsers/ibkr.parser";

const app = express();

const upload = multer();

app.post(
  "/import",
  upload.single("file"),
  (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "CSV file is required",
        });
      }

      const csvText =
        req.file.buffer.toString("utf-8");

      const firstLine =
        csvText.split("\n")[0];
        if(!firstLine){return res.status(400).json({error:"Empty CSV file  ",})}
      const headers = firstLine
        .split(",")
        .map((header) =>
          header.trim()
        );

      const broker =
        detectBroker(headers);

      let result;

      if (broker === "zerodha") {
        result =
          parseZerodhaCSV(csvText);
      } else {
        result =
          parseIBKRCsv(csvText);
      }

      return res.json({
        broker,
        ...result,
      });
    } catch (error) {
      return res.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      });
    }
  }
);

app.listen(3000, () => {
  console.log(
    "Server running on port 3000"
  );
});