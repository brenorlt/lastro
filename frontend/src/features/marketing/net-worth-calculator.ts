/** Valores que a calculadora do hero mostra antes de a pessoa digitar os dela. */
export const CALCULATOR_EXAMPLE = { cash: "12400", invested: "38000", debts: "6850" } as const;

export interface CalculatorInput {
  /** Decimais normalizados do MoneyInput ("1234.56"); "" ou "invalid" contam como zero. */
  cash: string;
  invested: string;
  debts: string;
}

function amount(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** A conta do Lastro: tudo o que você tem menos tudo o que você deve. */
export function netWorthFrom({ cash, invested, debts }: CalculatorInput) {
  const assets = amount(cash) + amount(invested);
  const liabilities = amount(debts);
  return { assets, liabilities, netWorth: assets - liabilities };
}
