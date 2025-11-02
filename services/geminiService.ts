
import { GoogleGenAI, Type } from "@google/genai";
import type { StockData, TradingPlan, UserInput } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const dataFetchingModel = 'gemini-2.5-flash';
const planningModel = 'gemini-2.5-pro';

const stockDataSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            date: { type: Type.STRING },
            high: { type: Type.NUMBER },
            low: { type: Type.NUMBER },
            close: { type: Type.NUMBER },
        },
        required: ['date', 'high', 'low', 'close'],
    },
};

export async function getHistoricalData(stockName: string, market: string, buyDate: string): Promise<StockData[]> {
    const prompt = `Provide the daily high, low, and closing prices for stock ticker ${stockName} on the ${market} exchange for the 40 trading days ending on (and including) the day before ${buyDate}. Return the data as a JSON array of objects, where each object has 'date' (YYYY-MM-DD), 'high', 'low', and 'close' keys. Sort the data in chronological order (oldest first).`;
    
    try {
        const response = await ai.models.generateContent({
            model: dataFetchingModel,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: stockDataSchema,
            },
        });

        const jsonText = response.text.trim();
        const data = JSON.parse(jsonText) as StockData[];

        // Validate data
        if (!Array.isArray(data) || data.some(d => !d.date || isNaN(d.high) || isNaN(d.low) || isNaN(d.close))) {
          throw new Error("Invalid data structure received from API.");
        }
        
        return data;

    } catch (error) {
        console.error("Error fetching historical data:", error);
        throw new Error(`Failed to fetch historical data for ${stockName}. The ticker might be invalid or there is no data for the selected date.`);
    }
}

const tradingPlanSchema = {
  type: Type.OBJECT,
  properties: {
    positionSizing: {
      type: Type.OBJECT,
      properties: {
        unitSizeInShares: { type: Type.INTEGER },
        riskPerUnit: { type: Type.NUMBER },
      },
      required: ['unitSizeInShares', 'riskPerUnit'],
    },
    entryPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.INTEGER },
          price: { type: Type.NUMBER },
          cumulativeShares: { type: Type.INTEGER },
        },
        required: ['level', 'price', 'cumulativeShares'],
      },
    },
    stopLossPlan: {
      type: Type.OBJECT,
      properties: {
        initialStopLossPrice: { type: Type.NUMBER },
        trailingStopLossDescription: { type: Type.STRING },
      },
      required: ['initialStopLossPrice', 'trailingStopLossDescription'],
    },
    profitTakingPlan: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
      },
      required: ['description'],
    },
    hypotheticalScenario: {
      type: Type.OBJECT,
      properties: {
        targetExitPrice: { type: Type.NUMBER },
        totalProfit: { type: Type.NUMBER },
        returnOnCapital: { type: Type.NUMBER },
        annualizedReturn: { type: Type.NUMBER },
        holdingPeriodDays: {type: Type.INTEGER}
      },
      required: ['targetExitPrice', 'totalProfit', 'returnOnCapital', 'annualizedReturn', 'holdingPeriodDays'],
    },
    summary: { type: Type.STRING },
    atr: { type: Type.NUMBER },
  },
  required: ['positionSizing', 'entryPlan', 'stopLossPlan', 'profitTakingPlan', 'hypotheticalScenario', 'summary', 'atr'],
};


export async function generateTradingPlan(userInput: UserInput, atr: number, historicalData: StockData[]): Promise<TradingPlan> {
  const prompt = `
    You are an expert financial analyst specializing in the Turtle Trading system. 
    Given the following data:
    - Stock: ${userInput.stockName}
    - Capital: ${userInput.capitalSize}
    - Entry Price: ${userInput.buyPrice}
    - Calculated 20-day ATR (N): ${atr}
    - Recent 21-day historical closing prices (oldest to newest): ${historicalData.slice(-21).map(d => d.close).join(', ')}

    Generate a complete Turtle Trading plan in JSON format. Follow these rules precisely:
    1.  **positionSizing**:
        - Calculate Unit Size: (1% of Capital) / ATR. Round down to the nearest whole share.
        - Risk per Unit: 1% of Capital.
    2.  **entryPlan**:
        - Create an array for 4 units.
        - Level 1 is at the user's buyPrice.
        - Subsequent levels (2, 3, 4) are at intervals of 0.5 * ATR above the previous level's price.
        - Calculate the cumulative shares for each level.
    3.  **stopLossPlan**:
        - Initial Stop-Loss: Entry Price - 2 * ATR.
        - Trailing Stop Description: Explain that the stop-loss should be trailed upwards by 2 * ATR from the price of the MOST RECENTLY added unit.
    4.  **profitTakingPlan**:
        - Description: Describe a robust, multi-step ATR-based trailing stop strategy for locking in profits. For example: "Once profit reaches 3N, move stop to breakeven. At 5N, trail by 2.5N from the highest price." Be creative and professional.
    5.  **hypotheticalScenario**:
        - Target Exit Price: Project a plausible exit price, e.g., Entry Price + 5 * ATR.
        - Holding Period: Assume a reasonable holding period, like 90 days.
        - Total Profit: Calculate profit assuming all 4 units were bought and exited at the target price.
        - Return on Capital: (Total Profit / Capital Size).
        - Annualized Return: ((1 + Return on Capital) ^ (365 / Holding Period)) - 1.
    6.  **summary**: Write a brief, easy-to-understand summary of the plan in Traditional Chinese.
    7.  **atr**: Include the ATR value provided.
  `;

  try {
    const response = await ai.models.generateContent({
        model: planningModel,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: tradingPlanSchema,
        },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as TradingPlan;

  } catch (error) {
      console.error("Error generating trading plan:", error);
      throw new Error("AI failed to generate a trading plan. This could be due to unusual input values or an API issue.");
  }
}