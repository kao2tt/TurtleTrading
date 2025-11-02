
import React, { useState, useCallback } from 'react';
import { InputForm } from './components/InputForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { getHistoricalData, generateTradingPlan } from './services/geminiService';
import { calculateATR } from './utils/calculator';
import type { TradingPlan, UserInput } from './types';
import { TurtleIcon, ZapIcon, BarChartIcon } from './components/icons/Icons';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tradingPlan, setTradingPlan] = useState<TradingPlan | null>(null);

  const handleCalculate = useCallback(async (userInput: UserInput) => {
    setIsLoading(true);
    setError(null);
    setTradingPlan(null);

    try {
      // Step 1: Get historical data
      const market = userInput.market === 'TW' ? 'TPE' : 'NASDAQ';
      const stockData = await getHistoricalData(userInput.stockName, market, userInput.buyDate);

      if (stockData.length < 21) {
        throw new Error("Not enough historical data to calculate ATR. Please choose an earlier date.");
      }

      // Step 2: Calculate ATR
      const atr = calculateATR(stockData);
      if (isNaN(atr) || atr <= 0) {
        throw new Error("Could not calculate a valid ATR from the historical data.");
      }
      
      // Step 3: Generate trading plan with Gemini
      const plan = await generateTradingPlan(userInput, atr, stockData);
      setTradingPlan(plan);

    } catch (e: any) {
      console.error(e);
      setError(e.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10 md:mb-16">
          <div className="flex items-center justify-center gap-4 mb-4">
            <TurtleIcon className="w-12 h-12 text-emerald-400" />
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
              海龜法則交易計算器
            </h1>
          </div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            輸入您的交易參數，利用 AI 生成基於海龜法則的完整建倉與平倉計劃。
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <InputForm onCalculate={handleCalculate} isLoading={isLoading} />
          </div>

          <div className="lg:col-span-8">
            {isLoading && (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800/50 rounded-lg p-8">
                <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-500 h-12 w-12 mb-4"></div>
                <h2 className="text-xl font-semibold text-white">正在生成交易計劃...</h2>
                <p className="text-gray-400">AI 正在分析數據並制定最佳策略，請稍候。</p>
                <style>{`.loader { border-top-color: #34d399; animation: spinner 1.5s linear infinite; } @keyframes spinner { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
              </div>
            )}

            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <strong className="font-bold">錯誤：</strong>
                <span className="block sm:inline ml-2">{error}</span>
              </div>
            )}

            {!isLoading && !error && !tradingPlan && (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800/80 rounded-2xl p-10 text-center border-2 border-dashed border-gray-700">
                <div className="space-y-4">
                    <div className="flex justify-center space-x-4">
                        <ZapIcon className="w-16 h-16 text-gray-500" />
                        <BarChartIcon className="w-16 h-16 text-gray-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">準備開始您的交易分析</h2>
                    <p className="text-gray-400 max-w-md">
                        在左側面板填寫您的股票、資金和買入信息，我們將為您生成一份詳細的 AI 驅動交易策略。
                    </p>
                </div>
              </div>
            )}

            {tradingPlan && (
              <div className="space-y-8">
                <ResultsDisplay plan={tradingPlan} />
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center py-6 text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} AI Turtle Trader. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
