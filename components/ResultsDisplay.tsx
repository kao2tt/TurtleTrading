
import React from 'react';
import type { TradingPlan } from '../types';
import {
  InfoIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  TargetIcon,
} from './icons/Icons';

interface ResultsDisplayProps {
  plan: TradingPlan;
}

const StatCard: React.FC<{ title: string; value: string; subValue?: string, color: string }> = ({ title, value, subValue, color }) => (
    <div className={`bg-gray-800 p-4 rounded-lg border-l-4 ${color}`}>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
        {subValue && <p className="text-xs text-gray-500">{subValue}</p>}
    </div>
);


export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ plan }) => {
  const { positionSizing, entryPlan, stopLossPlan, profitTakingPlan, hypotheticalScenario, summary, atr } = plan;

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700 shadow-md">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <InfoIcon className="w-6 h-6 text-emerald-400" />
          策略摘要
        </h3>
        <p className="text-gray-300">{summary}</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="ATR (N值)" value={atr.toFixed(2)} subValue="20日波動率" color="border-cyan-500" />
        <StatCard title="每單位股數" value={`${positionSizing.unitSizeInShares}`} subValue="1% 資金風險" color="border-blue-500" />
        <StatCard title="初始停損價" value={`$${stopLossPlan.initialStopLossPrice.toFixed(2)}`} subValue="距入場價 2N" color="border-red-500" />
        <StatCard title="預期年化報酬" value={`${(hypotheticalScenario.annualizedReturn * 100).toFixed(1)}%`} subValue={`持有 ${hypotheticalScenario.holdingPeriodDays} 天`} color="border-emerald-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUpIcon className="w-6 h-6 text-emerald-400" />
            建倉計劃 (最多4單位)
          </h3>
          <ul className="space-y-3">
            {entryPlan.map((entry) => (
              <li key={entry.level} className="flex justify-between items-center bg-gray-900 p-3 rounded-md">
                <span className="font-medium text-gray-300">
                  第 {entry.level} 單位
                  <span className="text-xs text-gray-500 ml-2"> (加倉點 +{((entry.level-1) * 0.5).toFixed(1)}N)</span>
                </span>
                <div className="text-right">
                    <p className="font-semibold text-emerald-400">${entry.price.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">累計 {entry.cumulativeShares} 股</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingDownIcon className="w-6 h-6 text-red-400" />
            風險與平倉管理
          </h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-200">停損策略</h4>
              <p className="text-sm text-gray-400">{stopLossPlan.trailingStopLossDescription}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-200">複合式 ATR 鎖利策略</h4>
              <p className="text-sm text-gray-400">{profitTakingPlan.description}</p>
            </div>
          </div>
        </div>

      </div>

      <div className="bg-gray-800/80 p-6 rounded-2xl border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <TargetIcon className="w-6 h-6 text-yellow-400" />
          假設情境分析
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
                <p className="text-sm text-gray-400">目標出場價</p>
                <p className="text-lg font-bold text-yellow-300">${hypotheticalScenario.targetExitPrice.toFixed(2)}</p>
            </div>
            <div>
                <p className="text-sm text-gray-400">總利潤</p>
                <p className="text-lg font-bold text-emerald-400">${hypotheticalScenario.totalProfit.toFixed(2)}</p>
            </div>
            <div>
                <p className="text-sm text-gray-400">資金回報率</p>
                <p className="text-lg font-bold text-emerald-400">{(hypotheticalScenario.returnOnCapital * 100).toFixed(2)}%</p>
            </div>
             <div>
                <p className="text-sm text-gray-400">年化報酬率</p>
                <p className="text-lg font-bold text-emerald-400">{(hypotheticalScenario.annualizedReturn * 100).toFixed(1)}%</p>
            </div>
        </div>
      </div>
    </div>
  );
};