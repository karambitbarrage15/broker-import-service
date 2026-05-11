import { parseCSV } from "../utils/csv";
import { TradeSchema, Trade } from "../schemas/trade.schema";

export function parseIBKRCsv(csvText: string) {
  const rows = parseCSV(csvText);

  const validTrades: Trade[] = [];

  const errors: { row: number; reason: string }[] = [];

  rows.forEach((row, index) => {
    try {
      // Validate required fields
      if (
        !row["Symbol"] ||
        !row["Buy/Sell"] ||
        !row["Quantity"] ||
        !row["TradePrice"] ||
        !row["DateTime"] ||
        !row["Currency"]
      ) {
        throw new Error(
          `Missing required fields in row ${index + 1}`
        );
      }

      // Normalize trade side
      let side: "BUY" | "SELL";

      if (row["Buy/Sell"] === "BOT") {
        side = "BUY";
      } else if (row["Buy/Sell"] === "SLD") {
        side = "SELL";
      } else {
        throw new Error(
          `Invalid trade side: ${row["Buy/Sell"]}`
        );
      }

      // Normalize symbol
      let symbol = row["Symbol"];

      if (symbol.includes(".")) {
        symbol = symbol.replace(".", "/");
      }

      // Convert quantity and price
      const quantity = Number(row["Quantity"]);

      const price = Number(row["TradePrice"]);

      // Validate numeric conversion
      if (isNaN(quantity) || isNaN(price)) {
        throw new Error(
          "Invalid numeric values"
        );
      }

      // Validate quantity
      if (quantity <= 0) {
        throw new Error(
          `Invalid quantity: ${quantity}`
        );
      }

      // Parse date
      let parsedDate: Date;

      // ISO format
      if (row["DateTime"].includes("T")) {
        parsedDate = new Date(row["DateTime"]);
      } else {
        // MM/DD/YYYY format
        const [month, day, year] =
          row["DateTime"].split("/");

        parsedDate = new Date(
          `${year}-${month}-${day}`
        );
      }

      // Validate date
      if (isNaN(parsedDate.getTime())) {
        throw new Error(
          `Invalid date: ${row["DateTime"]}`
        );
      }

      const executedAt =
        parsedDate.toISOString();

      // Calculate total amount
      const totalAmount =
        side === "SELL"
          ? -(quantity * price)
          : quantity * price;

      // Validate trade object
      const trade = TradeSchema.parse({
        symbol,

        side,

        quantity,

        price,

        totalAmount,

        currency: row["Currency"],

        executedAt,

        broker: "ibkr",

        rawData: row,
      });

      validTrades.push(trade);
    } catch (error) {
      errors.push({
        row: index + 1,

        reason:
          error instanceof Error
            ? error.message
            : "Unknown error",
      });
    }
  });

  return {
    trades: validTrades,

    errors,

    summary: {
      total: rows.length,
      valid: validTrades.length,
      skipped: errors.length,
    },
  };
}