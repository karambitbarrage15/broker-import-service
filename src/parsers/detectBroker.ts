export type BrokerType = "zerodha" | "ibkr";

export function detectBroker(headers: string[]): BrokerType {
  const normalizedHeaders = headers.map((header) =>
    header.toLowerCase()
  );

  const isZerodha =
    normalizedHeaders.includes("trade_date") &&
    normalizedHeaders.includes("trade_type");

  if (isZerodha) {
    return "zerodha";
  }

  const isIBKR =
    normalizedHeaders.includes("datetime") &&
    normalizedHeaders.includes("buy/sell");

  if (isIBKR) {
    return "ibkr";
  }

  throw new Error("Unknown broker format");
} 