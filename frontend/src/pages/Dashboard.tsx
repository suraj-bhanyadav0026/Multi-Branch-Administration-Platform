import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  TrendingDown,
  Warehouse,
  Users,
  AlertTriangle,
  Award,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [charts, setCharts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const met = await api.getMetrics();
      const ch = await api.getCharts();
      setMetrics(met);
      setCharts(ch);
    } catch (err: any) {
      setError(err.message || 'Error loading dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-[#66fcf1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-center">
        <p className="text-sm font-semibold">{error}</p>
        <button onClick={loadData} className="mt-3 text-xs bg-rose-500 text-white px-3 py-1.5 rounded-lg font-bold">Retry</button>
      </div>
    );
  }

  const { today, monthly, insights } = metrics || {
    today: { sales: 0, expenses: 0, profit: 0, orders: 0 },
    monthly: { sales: 0, expenses: 0, profit: 0, employeeCost: 0, inventoryCost: 0 },
    insights: { topProducts: [], productProfitability: [], lowStockAlerts: 0, unpaidEmployees: [] }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Refresh */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Business Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time financials, inventory, and performance metrics</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1f2833] border border-[#66fcf1]/20 text-[#66fcf1] hover:bg-[#66fcf1]/10 rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Grid: Daily Summary */}
      <div>
        <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-3 font-mono">Today's Performance</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Today's Sales */}
          <div className="bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-4 flex items-center justify-between shadow-lg backdrop-blur-md">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Sales</span>
              <span className="text-lg md:text-xl font-extrabold text-white mt-1 block">₹{today.sales.toLocaleString()}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Today's Expenses */}
          <div className="bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-4 flex items-center justify-between shadow-lg backdrop-blur-md">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Expenses</span>
              <span className="text-lg md:text-xl font-extrabold text-white mt-1 block">₹{today.expenses.toLocaleString()}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Today's Net Profit */}
          <div className="bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-4 flex items-center justify-between shadow-lg backdrop-blur-md">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Profit</span>
              <span className={`text-lg md:text-xl font-extrabold mt-1 block ${today.profit >= 0 ? 'text-[#66fcf1]' : 'text-rose-400'}`}>
                ₹{today.profit.toLocaleString()}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#66fcf1]/10 flex items-center justify-center text-[#66fcf1] border border-[#66fcf1]/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>

          {/* Card 4: Today's Orders */}
          <div className="bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-4 flex items-center justify-between shadow-lg backdrop-blur-md">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Orders</span>
              <span className="text-lg md:text-xl font-extrabold text-white mt-1 block">{today.orders} Orders</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#c5c6c7]/10 flex items-center justify-center text-[#c5c6c7] border border-[#c5c6c7]/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Monthly Summary */}
      <div>
        <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-3 font-mono">Monthly Ledger</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Sales Revenue</span>
            <span className="text-base font-extrabold text-white mt-1 block">₹{monthly.sales.toLocaleString()}</span>
          </div>
          <div className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Operating Expenses</span>
            <span className="text-base font-extrabold text-rose-400 mt-1 block">₹{monthly.expenses.toLocaleString()}</span>
          </div>
          <div className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Net Profit</span>
            <span className="text-base font-extrabold text-emerald-400 mt-1 block">₹{monthly.profit.toLocaleString()}</span>
          </div>
          <div className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Employee Salaries</span>
            <span className="text-base font-extrabold text-white mt-1 block">₹{monthly.employeeCost.toLocaleString()}</span>
          </div>
          <div className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Inventory Purchases</span>
            <span className="text-base font-extrabold text-[#66fcf1] mt-1 block">₹{monthly.inventoryCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Sales vs Expenses Analytics Chart */}
      <div className="bg-[#1f2833]/30 border border-[#66fcf1]/10 rounded-xl p-5 shadow-xl backdrop-blur-md">
        <h3 className="text-sm font-bold text-white mb-4">Financial Growth (Last 30 Days)</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#66fcf1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#66fcf1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2e303a" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} />
              <YAxis stroke="#9ca3af" fontSize={10} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2833', borderColor: 'rgba(102,252,241,0.2)', color: '#fff', borderRadius: '8px' }}
                labelClassName="text-slate-400 text-xs"
              />
              <Area type="monotone" dataKey="sales" name="Sales (₹)" stroke="#66fcf1" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              <Area type="monotone" dataKey="expenses" name="Expenses (₹)" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Widget 1: Top Products & Low Stock Alerts */}
        <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#66fcf1]" />
              Top Products (Volume)
            </h3>
            <div className="mt-3 space-y-2">
              {insights.topProducts.map((p: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center bg-[#0b0c10]/40 px-3 py-2 rounded-lg border border-slate-800/50">
                  <span className="text-xs text-white font-medium">{p.name}</span>
                  <span className="text-xs bg-[#66fcf1]/10 text-[#66fcf1] px-2 py-0.5 rounded font-bold font-mono">{p.quantity} sold</span>
                </div>
              ))}
              {insights.topProducts.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-4">No sales recorded yet.</p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 mt-auto">
            <div className="flex items-center justify-between bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-rose-400">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0 animate-bounce" />
                <div>
                  <span className="block text-xs font-bold">Critical Stock Risk</span>
                  <span className="text-[10px] text-slate-400">{insights.lowStockAlerts} items below min level</span>
                </div>
              </div>
              <span className="text-lg font-black font-mono">{insights.lowStockAlerts}</span>
            </div>
          </div>
        </div>

        {/* Widget 2: Most Profitable Products */}
        <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5">
          <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
            Most Profitable (Margin %)
          </h3>
          <div className="mt-3 space-y-2">
            {insights.productProfitability.map((p: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center bg-[#0b0c10]/40 px-3 py-2 rounded-lg border border-slate-800/50">
                <div>
                  <span className="text-xs text-white font-medium block">{p.name}</span>
                  <span className="text-[10px] text-slate-400">Selling Price: ₹{p.sellingPrice}</span>
                </div>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold font-mono">
                  {p.marginPercent.toFixed(0)}% margin
                </span>
              </div>
            ))}
            {insights.productProfitability.length === 0 && (
              <p className="text-center text-xs text-slate-500 py-4">Configure recipes to compute profit.</p>
            )}
          </div>
        </div>

        {/* Widget 3: Salary Dues */}
        <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5">
          <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#66fcf1]" />
            Salary Payments Due
          </h3>
          <div className="mt-3 space-y-2">
            {insights.unpaidEmployees.map((emp: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center bg-[#0b0c10]/40 px-3 py-2 rounded-lg border border-slate-800/50">
                <div>
                  <span className="text-xs text-white font-medium block">{emp.name}</span>
                  <span className="text-[10px] text-slate-400 uppercase">{emp.role}</span>
                </div>
                <span className="text-xs text-white font-bold font-mono">₹{emp.salary.toLocaleString()}</span>
              </div>
            ))}
            {insights.unpaidEmployees.length === 0 && (
              <p className="text-center text-xs text-emerald-400 font-semibold py-4">All employees paid for this month!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
