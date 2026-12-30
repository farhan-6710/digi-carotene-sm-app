const inrFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// "₹25,000"; empty when there is no amount
export function formatInr(amount) {
  return amount === null || amount === undefined ? "" : inrFormat.format(amount);
}
