
import type { StockData } from '../types';

/**
 * Calculates the Average True Range (ATR) using Wilder's Smoothing Method.
 * This is the method used by the original Turtle Traders for their "N" value.
 * @param data - Array of stock data, sorted chronologically (oldest first).
 * @param period - The number of periods for the ATR, defaults to 20.
 * @returns The smoothed ATR value for the last day in the dataset.
 */
export function calculateATR(data: StockData[], period: number = 20): number {
  if (data.length < period + 1) {
    throw new Error(`Not enough data to calculate ATR. Need at least ${period + 1} data points, but got ${data.length}.`);
  }

  const trueRanges: number[] = [];
  
  // Calculate True Range for each period
  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevClose = data[i - 1].close;

    const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
    trueRanges.push(tr);
  }

  // Calculate the initial ATR value as a simple moving average of the first 'period' TRs.
  let atr = trueRanges.slice(0, period).reduce((sum, val) => sum + val, 0) / period;
  
  // Apply Wilder's smoothing for the remaining true ranges.
  // Formula: ATR = (Prev_ATR * (period - 1) + Current_TR) / period
  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
  }

  // Return the final, smoothed ATR value.
  return atr;
}