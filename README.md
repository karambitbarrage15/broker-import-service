# Broker CSV Trade Import Service

This project is a backend service built in TypeScript that imports broker trade CSV files and converts them into a single standardized trade format.

Different brokers export CSVs in different formats, so the goal of this project was to build a system that can automatically detect the broker, parse the CSV correctly, validate the data, and return clean normalized trades while safely handling invalid rows.

Currently supported brokers:

- Zerodha-style CSVs
- IBKR-style CSVs

---

# Features

- Automatic broker detection using CSV headers
- Separate parser for each broker
- Trade normalization into a common schema
- Runtime validation using Zod
- Handles invalid rows without crashing the entire import
- Returns summary stats and row-level errors
- Preserves original raw CSV row data for debugging/auditing

---

# Tech Stack

- Node.js
- TypeScript
- Express
- Multer
- Zod
- csv-parse

---

# Installation

Clone the repository:
