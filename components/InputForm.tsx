
import React, { useState } from 'react';
import type { UserInput } from '../types';
import { CalculatorIcon } from './icons/Icons';

interface InputFormProps {
  onCalculate: (data: UserInput) => void;
  isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onCalculate, isLoading }) => {
  const [market, setMarket] = useState<'TW' | 'US'>('US');
  const [stockName, setStockName] = useState('AAPL');
  const [capitalSize, setCapitalSize] = useState('100000');
  const [buyPrice, setBuyPrice] = useState('180');
  const [buyDate, setBuyDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate({
      market,
      stockName,
      capitalSize: parseFloat(capitalSize),
      buyPrice: parseFloat(buyPrice),
      buyDate,
    });
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-6">交易參數</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">市場選擇</label>
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => setMarket('TW')}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-l-lg focus:z-10 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-colors ${
                market === 'TW' ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              台股
            </button>
            <button
              type="button"
              onClick={() => setMarket('US')}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-r-lg focus:z-10 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-colors ${
                market === 'US' ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              美股
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="stockName" className="block text-sm font-medium text-gray-300 mb-2">
            股票名稱/代碼
          </label>
          <input
            type="text"
            id="stockName"
            value={stockName}
            onChange={(e) => setStockName(e.target.value.toUpperCase())}
            className="w-full bg-gray-900 border border-gray-600 text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"
            placeholder="例如 AAPL, 2330"
            required
          />
        </div>
        <div>
          <label htmlFor="capitalSize" className="block text-sm font-medium text-gray-300 mb-2">
            資金規模 ($)
          </label>
          <input
            type="number"
            id="capitalSize"
            value={capitalSize}
            onChange={(e) => setCapitalSize(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"
            placeholder="例如 100000"
            required
            min="1000"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="buyPrice" className="block text-sm font-medium text-gray-300 mb-2">
              買入價格
            </label>
            <input
              type="number"
              id="buyPrice"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"
              placeholder="例如 150.5"
              required
              min="0.01"
              step="0.01"
            />
          </div>
          <div>
            <label htmlFor="buyDate" className="block text-sm font-medium text-gray-300 mb-2">
              買入日期
            </label>
            <input
              type="date"
              id="buyDate"
              value={buyDate}
              onChange={(e) => setBuyDate(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center items-center gap-2 text-white bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:outline-none focus:ring-emerald-800 font-medium rounded-lg text-sm px-5 py-3 text-center transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>計算中...</span>
            </>
          ) : (
            <>
              <CalculatorIcon className="w-5 h-5" />
              <span>生成交易計劃</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
