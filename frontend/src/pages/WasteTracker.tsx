import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Trash2, AlertTriangle, Plus, DollarSign, Calendar } from 'lucide-react';

export default function WasteTracker() {
  const [logs, setLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({ totalCost: 0, totalQuantity: 0, breakdown: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('Kg');
  const [cost, setCost] = useState('');
  const [reason, setReason] = useState('SPOILED'); // SPOILED, BURNT, EXPIRED, OTHER
  const [date, setDate] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const logData = await api.getWaste();
      const sumData = await api.getWasteSummary();
      setLogs(logData);
      setSummary(sumData);
    } catch (err: any) {
      setError(err.message || 'Error loading waste log registry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createWaste({
        itemName,
        quantity: parseFloat(quantity),
        unit,
        cost: parseFloat(cost),
        reason,
        date: date ? new Date(date) : new Date()
      });

      setSuccess(`Wastage record logged successfully!`);
      // Reset
      setItemName('');
      setQuantity('');
      setCost('');
      setReason('SPOILED');
      setDate('');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to log waste');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Wastage Tracker & Loss Audit</h1>
        <p className="text-xs text-slate-400 mt-1">Track ingredient spoilage, burnt sweets, and expiry losses to control margins</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Summary Ratios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#1f2833]/40 border border-rose-500/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Financial Loss</span>
            <span className="text-xl font-extrabold text-rose-450 mt-1 block">₹{summary.totalCost.toLocaleString()}</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <Trash2 className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {summary.breakdown.map((r: any, idx: number) => (
          <div key={idx} className="bg-[#1f2833]/20 border border-slate-800 rounded-xl p-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Loss by {r.reason}</span>
            <span className="text-lg font-bold text-white mt-1 block">₹{r.cost.toLocaleString()}</span>
          </div>
        ))}
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Log Form (5 columns) */}
        <div className="lg:col-span-5 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Log Wastage Event</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Item Name *</label>
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="E.g., Rasgulla batch #2, Raw Milk"
                className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantity Lost *</label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="E.g., 10"
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white"
                >
                  <option value="Kg">Kg</option>
                  <option value="Ltr">Ltr</option>
                  <option value="Pcs">Pcs</option>
                  <option value="Cylinder">Cylinder</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Estimated Loss Cost (₹) *</label>
                <input
                  type="number"
                  required
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="E.g., 600"
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Loss Reason *</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white"
                >
                  <option value="SPOILED">SPOILED (Fermented / Sour)</option>
                  <option value="BURNT">BURNT (Cooking error)</option>
                  <option value="EXPIRED">EXPIRED (Past shelf date)</option>
                  <option value="OTHER">OTHER / UNREALIZED LOSS</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Date of Event</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-black text-xs py-2.5 rounded-lg uppercase tracking-widest cursor-pointer shadow-lg shadow-[#66fcf1]/10"
            >
              Record Loss Log
            </button>
          </form>
        </div>

        {/* Right: History Log List (7 columns) */}
        <div className="lg:col-span-7 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Loss Logs Registry</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-bold">Item Name</th>
                  <th className="py-2.5 px-3 font-bold">Qty</th>
                  <th className="py-2.5 px-3 font-bold">Loss Cost</th>
                  <th className="py-2.5 px-3 font-bold">Reason</th>
                  <th className="py-2.5 px-3 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/30">
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-800/10">
                    <td className="py-3 px-3 font-bold text-white">{log.itemName}</td>
                    <td className="py-3 px-3 font-mono font-medium">{log.quantity} {log.unit}</td>
                    <td className="py-3 px-3 font-black text-rose-400 font-mono">₹{log.cost}</td>
                    <td className="py-3 px-3">
                      <span className="bg-rose-500/10 text-rose-450 border border-rose-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono">
                        {log.reason}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">
                      {new Date(log.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="text-center text-slate-500 py-10">No wastage records logged yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
