// Only these fields of a row
export const pick = (row, fields) => Object.fromEntries(fields.map((field) => [field, row[field]]));
