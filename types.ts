
export interface UserInput {
  market: 'TW' | 'US';
  stockName: string;
  capitalSize: number;
  buyPrice: number;
  buyDate: string;
}

export interface StockData {
  date: string;
  high: number;
  low: number;
  close: number;
}

export interface PositionSizing {
  unitSizeInShares: number;
  riskPerUnit: number;
}

export interface Entry {
  level: number;
  price: number;
  cumulativeShares: number;
}

export interface StopLossPlan {
  initialStopLossPrice: number;
  trailingStopLossDescription: string;
}

export interface HypotheticalScenario {
  targetExitPrice: number;
  totalProfit: number;
  returnOnCapital: number;
  annualizedReturn: number;
  holdingPeriodDays: number;
}

export interface TradingPlan {
  positionSizing: PositionSizing;
  entryPlan: Entry[];
  stopLossPlan: StopLossPlan;
  profitTakingPlan: {
    description: string;
  };
  hypotheticalScenario: HypotheticalScenario;
  summary: string;
  atr: number;
}