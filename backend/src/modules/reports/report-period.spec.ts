import { describe, expect, it } from '@jest/globals';
import { comparisonWindow, monthsSpanned } from './report-period.js';

describe('monthsSpanned (calendário)', () => {
  it('meses completos contam exatamente', () => {
    expect(monthsSpanned('2026-07-01', '2026-09-30')).toBe(3);
    expect(monthsSpanned('2026-02-01', '2026-02-28')).toBe(1);
  });
  it('meses parciais contam a fração de dias', () => {
    expect(monthsSpanned('2026-09-16', '2026-09-30')).toBe(1);
    expect(monthsSpanned('2026-08-17', '2026-09-30')).toBeCloseTo(15 / 31 + 1, 6);
  });
});

describe('comparisonWindow', () => {
  it('um mês inteiro compara com o mês anterior inteiro', () => {
    expect(comparisonWindow('2026-12-01', '2026-12-31')).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
      months: 1,
    });
    expect(comparisonWindow('2026-03-01', '2026-03-31')).toEqual({
      from: '2026-02-01',
      to: '2026-02-28',
      months: 1,
    });
  });
  it('vários meses inteiros comparam com os mesmos N meses antes, cruzando o ano', () => {
    expect(comparisonWindow('2026-01-01', '2026-06-30')).toEqual({
      from: '2025-07-01',
      to: '2025-12-31',
      months: 6,
    });
  });
  it('intervalo que não é de meses inteiros usa a janela de mesmo tamanho', () => {
    expect(comparisonWindow('2026-03-10', '2026-03-19')).toEqual({
      from: '2026-02-28',
      to: '2026-03-09',
      months: null,
    });
  });
});
