import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  Receipt,
  Plus,
  DollarSign,
  TrendingDown,
  Calendar,
  Layers,
  FileText
} from 'lucide-react';

export default function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [category, setCategory] = useState('UTILITIES'); // UTILITIES, RENT, STAFF, MAINTENANCE, RAW_MATERIALS, OTHER
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [billUrl, setBillUrl] = useState('');

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const data = await api.getExpenses();
      setExpenses(data);
    } catch (err: any) {
      setError(err.message || 'Error loading expense registry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createExpense({
        category,
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        notes,
        billUrl
      });

      setSuccess('Expense logged successfully!');
      // Reset
      setAmount('');
      setNotes('');
      setDate('');
      setBillUrl('');
      loadExpenses();
    } catch (err: any) {
      setError(err.message || 'Failed to log expense');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Expense Registry</h1>
        <p className="text-xs text-slate-400 mt-1">Log operational overheads including utilities, salaries, repairs, and supply bills</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Log Expense Form (5 Columns) */}
        <div className="lg:col-span-5 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Log New Expense</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Expense Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50 cursor-pointer"
              >
                <option value="UTILITIES">UTILITIES (Electricity / Water / Internet)</option>
                <option value="RENT">RENT (Shop Lease / Building rent)</option>
                <option value="STAFF">STAFF (Salaries / Bonuses / Meals)</option>
                <option value="MAINTENANCE">MAINTENANCE (AC repair / Kitchen upgrades)</option>
                <option value="RAW_MATERIALS">RAW MATERIALS (Supplier payments / Restock cash)</option>
                <option value="OTHER">OTHER OPERATIONAL</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="E.g., 4500"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bill Reference / Bill URL (Optional)</label>
              <input
                type="text"
                value={billUrl}
                onChange={(e) => setBillUrl(e.target.value)}
                placeholder="E.g., http://drive.google.com/bill.pdf"
                className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Notes / Description *</label>
              <textarea
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g., Electricity bill for Main Sweet counter May 2026"
                className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none h-20 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-black text-xs py-2.5 rounded-lg uppercase tracking-widest cursor-pointer shadow-lg shadow-[#66fcf1]/10"
            >
              Record Expense
            </button>
          </form>
        </div>

        {/* Right: History Log (7 Columns) */}
        <div className="lg:col-span-7 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Recent Expenses</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-bold">Category</th>
                  <th className="py-2.5 px-3 font-bold">Amount</th>
                  <th className="py-2.5 px-3 font-bold">Details</th>
                  <th className="py-2.5 px-3 font-bold">Date</th>
                  <th className="py-2.5 px-3 font-bold text-right">Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/30">
                {expenses.map((exp: any) => (
                  <tr key={exp.id} className="hover:bg-slate-800/10">
                    <td className="py-3 px-3">
                      <span className="bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-black text-white font-mono">₹{exp.amount}</td>
                    <td className="py-3 px-3 text-slate-300 leading-normal max-w-xs truncate" title={exp.notes}>
                      {exp.notes}
                    </td>
                    <td className="py-3 px-3 text-slate-450 font-mono text-[10px]">
                      {new Date(exp.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {exp.billUrl ? (
                        <a
                          href={exp.billUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-sky-400 hover:underline text-[10px]"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View
                        </a>
                      ) : (
                        <span className="text-slate-600 text-[10px]">None</span>
                      )}
                    </td>
                  </tr>
                ))}
                {expenses.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="text-center text-slate-500 py-10">No expenses recorded yet.</td>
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
