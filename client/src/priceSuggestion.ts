const priceAmount = String.raw`(\d+(?:[ \u00a0\u202f]+\d{3})*)`;
const rubles = String.raw`(?:₽|руб\.?)`;
const average = String.raw`(?:средняя\s+цена\s*:\s*)?${priceAmount}\s*(?:${rubles}\s*)?[,;(]?`;
const range = String.raw`${priceAmount}\s*(?:${rubles}\s*)?[–—-]\s*${priceAmount}\s*${rubles}(?![\p{L}\d])`;
const priceSuggestionPattern = new RegExp(
  String.raw`^\s*(?:[-•]\s+)?(?:(?:${average}\s*)?диапазон\s*:\s*)?${range}`,
  "imu",
);

export const getSuggestedPrice = (response: string): number | null => {
  const match = response.replaceAll("*", "").match(priceSuggestionPattern);
  if (!match) return null;

  const [, reportedAverage, lowerBound, upperBound] = match;
  const parseAmount = (value: string) => Number(value.replace(/\s/g, ""));
  const lower = parseAmount(lowerBound);
  const upper = parseAmount(upperBound);
  if (
    !Number.isSafeInteger(lower) ||
    !Number.isSafeInteger(upper) ||
    lower <= 0 ||
    upper < lower
  ) {
    return null;
  }

  if (reportedAverage) {
    const price = parseAmount(reportedAverage);
    if (price >= lower && price <= upper) return price;
  }

  return lower + Math.round((upper - lower) / 2);
};
