// Convert kilograms to integer grams before multiplying. Round each line to IQD.
export function lineAmount(price: number, quantity: number): number {
  assertMoney(price, "unit price");
  assertQuantity(quantity);
  const result = Number(
    (BigInt(price) * BigInt(Math.round(quantity * 1000)) + 500n) / 1000n,
  );
  assertMoney(result, "line total");
  return result;
}

export function roundToCashDenomination(
  value: number,
  denomination = 250,
): number {
  assertMoney(value, "cash total");
  if (!Number.isSafeInteger(denomination) || denomination <= 0)
    throw new Error(
      "[CASH_DENOMINATION_MUST_POSITIVE] Cash denomination must be a positive integer",
    );
  const rounded =
    Math.floor((value + Math.floor(denomination / 2)) / denomination) *
    denomination;
  assertMoney(rounded, "rounded cash total");
  return rounded;
}
