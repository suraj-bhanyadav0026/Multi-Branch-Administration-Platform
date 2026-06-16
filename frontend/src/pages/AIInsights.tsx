import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  TrendingUp,
  AlertTriangle,
  ShoppingCart,
  Activity,
  Heart,
  RefreshCw,
  ChevronRight,
  Sparkles,
  Zap
} from 'lucide-react';

export default function AIInsights() {
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'forecast' | 'purchase' | 'health'>('health');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [f, r, h] = await Promise.all([
        api.getAIForecast(),
        api.getAIRecommendations(),
        api.getAIHealth()
      ]);
      setForecasts(f);
      setRecommendations(r);
      setHealth(h);
    } catch (err: any) {
      setError(err.message || 'Error loading AI insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const healthColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-rose-400';
  };

  const healthBg = (score: number) => {
    if (score >= 80) return 'from-emerald-500/20 to-emerald-500/5';
    if (score >= 60) return 'from-yellow-500/20 to-yellow-500/5';
    return 'from-rose-500/20 to-rose-500/5';
  };

  const priorityColor = (p: string) => {
    if (p === 'HIGH') return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    if (p === 'MEDIUM') return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    return 'bg-slate-800 text-slate-400 border-slate-700';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-[#66fcf1]" />
            AI Business Insights
          </h1>
          <p className="text-xs text-slate-400 mt-1">Machine-learning powered forecasting, purchase recommendations, and health analysis</p>
        </div>
        <button onClick={loadAll} disabled={loading} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1f2833] border border-[#66fcf1]/20 text-[#66fcf1] hover:bg-[#66fcf1]/10 rounded-lg transition-colors cursor-pointer disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Recompute
        </button>
      </div>

      {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-10 h-10 border-4 border-[#66fcf1] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Health Score Hero */}
          {health && (
            <div className={`bg-gradient-to-br ${healthBg(health.healthScore)} border border-slate-800 rounded-xl p-6 shadow-2xl`}>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-20 h-20 rounded-2xl bg-[#0b0c10]/60 flex items-center justify-center border border-slate-800 shadow-inner`}>
                    <span className={`text-3xl font-black font-mono ${healthColor(health.healthScore)}`}>{health.healthScore}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Business Health Index</span>
                    <span className={`text-lg font-extrabold ${healthColor(health.healthScore)} block mt-0.5`}>{health.status}</span>
                    <span className="text-[10px] text-slate-500 block">{health.alerts.length} active alerts detected</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className={`w-5 h-5 ${healthColor(health.healthScore)} ${health.healthScore >= 80 ? 'animate-pulse' : ''}`} />
                  <Activity className={`w-5 h-5 ${healthColor(health.healthScore)}`} />
                </div>
              </div>

              {/* Alerts */}
              {health.alerts.length > 0 && (
                <div className="mt-5 space-y-2">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Active Alerts</h3>
                  {health.alerts.map((alert: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 bg-[#0b0c10]/40 p-3 rounded-lg border border-slate-800/50">
                      <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300 leading-relaxed">{alert}</span>
                    </div>
                  ))}
                </div>
              )}
              {health.alerts.length === 0 && (
                <div className="mt-4 text-center">
                  <span className="text-xs text-emerald-400 font-semibold">🎉 All systems healthy — no alerts at this time.</span>
                </div>
              )}
            </div>
          )}

          {/* Tab Toggle */}
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('forecast')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'forecast' ? 'bg-[#66fcf1] text-[#0b0c10]' : 'bg-[#1f2833] text-slate-400 hover:text-white border border-slate-800'}`}>
              <TrendingUp className="w-3.5 h-3.5 inline mr-1.5" /> Demand Forecast
            </button>
            <button onClick={() => setActiveTab('purchase')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'purchase' ? 'bg-[#66fcf1] text-[#0b0c10]' : 'bg-[#1f2833] text-slate-400 hover:text-white border border-slate-800'}`}>
              <ShoppingCart className="w-3.5 h-3.5 inline mr-1.5" /> Purchase Recommendations
            </button>
            <button onClick={() => setActiveTab('health')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'health' ? 'bg-[#66fcf1] text-[#0b0c10]' : 'bg-[#1f2833] text-slate-400 hover:text-white border border-slate-800'}`}>
              <Zap className="w-3.5 h-3.5 inline mr-1.5" /> Health Details
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'forecast' && (
            <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
              <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Weekly Demand Forecast per Product</h2>
              {forecasts.length === 0 ? (
                <p className="text-center text-slate-500 text-xs py-10">No products configured for forecasting. Add products and sales data first.</p>
              ) : (
                <div className="space-y-4">
                  {forecasts.map((f: any) => (
                    <div key={f.productId} className="bg-[#0b0c10]/40 p-4 rounded-lg border border-slate-800/50">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-sm text-white">{f.name}</span>
                        <span className="text-[10px] bg-[#66fcf1]/10 text-[#66fcf1] px-2 py-0.5 rounded font-mono">₹{f.sellingPrice}/unit</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        {Object.entries(f.weeklyForecast).map(([day, qty]: [string, any]) => (
                          <div key={day} className="text-center bg-[#1f2833]/60 p-2 rounded-lg border border-slate-800/30">
                            <span className="text-[9px] text-slate-400 block font-bold uppercase">{day.slice(0, 3)}</span>
                            <span className="text-sm font-extrabold text-white block mt-1">{qty}</span>
                            <span className="text-[9px] text-slate-500">units</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'purchase' && (
            <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
              <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Smart Purchase Recommendations</h2>
              {recommendations.length === 0 ? (
                <p className="text-center text-emerald-400 text-xs py-10 font-semibold">All inventory levels are adequate — no purchases needed right now.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2.5 px-3 font-bold">Ingredient</th>
                        <th className="py-2.5 px-3 font-bold">Current Stock</th>
                        <th className="py-2.5 px-3 font-bold">Min Level</th>
                        <th className="py-2.5 px-3 font-bold">Plan Needs</th>
                        <th className="py-2.5 px-3 font-bold">Buy Qty</th>
                        <th className="py-2.5 px-3 font-bold">Est. Cost</th>
                        <th className="py-2.5 px-3 font-bold">Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {recommendations.map((r: any) => (
                        <tr key={r.inventoryId} className="hover:bg-slate-800/10">
                          <td className="py-3 px-3 font-bold text-white">{r.name}</td>
                          <td className="py-3 px-3 font-mono">{r.currentStock} {r.unit}</td>
                          <td className="py-3 px-3 font-mono text-slate-400">{r.minStockLevel} {r.unit}</td>
                          <td className="py-3 px-3 font-mono text-yellow-400">{r.pendingPlanNeeds.toFixed(1)}</td>
                          <td className="py-3 px-3 font-mono font-bold text-[#66fcf1]">{r.suggestedPurchase} {r.unit}</td>
                          <td className="py-3 px-3 font-mono font-bold text-white">₹{r.estimatedCost.toLocaleString()}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono border ${priorityColor(r.priority)}`}>{r.priority}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'health' && health && (
            <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
              <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Health Analysis Breakdown</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0b0c10]/40 p-4 rounded-lg border border-slate-800/50 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Health Score</span>
                  <span className={`text-4xl font-black font-mono block mt-2 ${healthColor(health.healthScore)}`}>{health.healthScore}</span>
                  <span className="text-[10px] text-slate-500 block mt-1">out of 100</span>
                </div>
                <div className="bg-[#0b0c10]/40 p-4 rounded-lg border border-slate-800/50 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Status</span>
                  <span className={`text-2xl font-extrabold block mt-2 ${healthColor(health.healthScore)}`}>{health.status}</span>
                </div>
                <div className="bg-[#0b0c10]/40 p-4 rounded-lg border border-slate-800/50 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Alerts</span>
                  <span className="text-4xl font-black font-mono block mt-2 text-white">{health.alerts.length}</span>
                  <span className="text-[10px] text-slate-500 block mt-1">issues detected</span>
                </div>
              </div>

              {health.alerts.length > 0 && (
                <div className="mt-6 space-y-2">
                  {health.alerts.map((alert: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 bg-rose-500/5 p-3 rounded-lg border border-rose-500/10">
                      <ChevronRight className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-300 leading-relaxed">{alert}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
