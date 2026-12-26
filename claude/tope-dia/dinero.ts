/* Céntimos a texto, como los escribe el motor: C$1,234.50, $80. */
export const displayMoney = (c: number, cordobas: boolean): string => `${cordobas ? "C$" : "$"}${(c / 100).toLocaleString("en-US", c % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
