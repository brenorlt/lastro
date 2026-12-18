import { comparisonLabel, periodDelta } from "../period-delta";

describe("periodDelta", () => {
  it("calcula a variação contra o período anterior", () => {
    expect(periodDelta("880.00", "1000.00", 1, "down")).toEqual({ value: -12, label: "que o mês anterior", goodWhen: "down" });
    expect(periodDelta("1500.00", "1000.00", 6)).toEqual({ value: 50, label: "que os 6 meses anteriores", goodWhen: "up" });
  });

  it("sem base no período anterior não mostra variação", () => {
    expect(periodDelta("500.00", "0.00", 1)).toBeUndefined();
    expect(periodDelta("500.00", undefined, null)).toBeUndefined();
  });

  it("intervalo que não é de meses inteiros fala em período anterior", () => {
    expect(comparisonLabel(null)).toBe("que o período anterior");
  });
});
