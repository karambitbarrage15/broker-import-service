import { parseCSV } from "../utils/csv";
import { TradeSchema, Trade } from "../schemas/trade.schema";

export function parseZerodhaCSV(csvText: string) {
  const rows = parseCSV(csvText);

  const validTrades: Trade[] = [];

  const errors: { row: number; reason: string }[] = [];

  rows.forEach((row, index) => {
    try {
     
      if (
        !row.trade_type ||
        !row.trade_date ||
        !row.symbol ||
        !row.quantity ||
        !row.price
      ) {
        throw new Error(
          `Missing required fields in row ${index + 1}`
        );
      }
            const tradeType = row.trade_type.toUpperCase();

      if (
        tradeType !== "BUY" &&
        tradeType !== "SELL"
      ) {
        throw new Error(
          `Invalid trade type: ${row.trade_type}`
        );
      }

      const side = tradeType;

    
      const quantity = Number(row.quantity);

      const price = Number(row.price);
      if (isNaN(quantity) || isNaN(price)) {
        throw new Error(
          "Invalid numeric values"
        );
      }

      
      const [day, month, year] =
        row.trade_date.split("-");

      const parsedDate = new Date(
        `${year}-${month}-${day}`
      );


      if (isNaN(parsedDate.getTime())) {
        throw new Error(
          `Invalid date: ${row.trade_date}`
        );
      }

      const executedAt =
        parsedDate.toISOString();

      
      const totalAmount =
        side === "SELL"
          ? -(quantity * price)
          : quantity * price;

   
      const trade = TradeSchema.parse({
        symbol: row.symbol,

        side,

        quantity,

        price,

        totalAmount,

        currency: "INR",

        executedAt,

        broker: "zerodha",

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