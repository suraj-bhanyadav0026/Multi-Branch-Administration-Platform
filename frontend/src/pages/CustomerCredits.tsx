import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  BookOpen,
  Plus,
  Coins,
  ChevronRight,
  TrendingDown,
  UserCheck,
  CheckCircle,
  FileText
} from 'lucide-react';

export default function CustomerCredits() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add Customer Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Repayment Modal states
  const [showRepayModal, setShowRepayModal] = useState(false);
  const [activeCust, setActiveCust] = useState<any>(null);
  const [amountPaid, setAmountPaid] = useState('');
  const [repayMethod, setRepayMethod] = useState('CASH'); // CASH, UPI, CARD
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const custData = await api.getCredits();
      const logData = await api.getCreditTransactions();
      setCustomers(custData);
      setLogs(logData);
    } catch (err: any) {
      setError(err.message || 'Error loading credits ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createCredit({
        name,
        phone,
      });

      setSuccess(`Credit ledger account registered for ${name}!`);
      setShowAddModal(false);
      setName('');
      setPhone('');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to add customer account');
    }
  };

  const triggerRepayment = (cust: any) => {
    setActiveCust(cust);
    setAmountPaid(cust.outstandingBalance.toString());
    setNotes(`Clear outstanding balance`);
    setShowRepayModal(true);
  };

  const handleRepaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.repayCredit({
        creditId: activeCust.id,
        amount: parseFloat(amountPaid),
        paymentMethod: repayMethod,
        notes
      });

      setSuccess(`Repayment of ₹${amountPaid} logged for ${activeCust.name}!`);
      setShowRepayModal(false);
      setAmountPaid('');
      setNotes('');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Repayment failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Customer Udhaar Book</h1>
          <p className="text-xs text-slate-400 mt-1">Track outstanding customer credit balances, log repayments, and manage credit ledgers</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs px-3.5 py-2 rounded-lg shadow-lg shadow-[#66fcf1]/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Account
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Customer Ledger list (8 columns) */}
        <div className="lg:col-span-8 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Udhaar Profiles</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-bold">Customer Name</th>
                  <th className="py-2.5 px-3 font-bold">Phone Number (ID)</th>
                  <th className="py-2.5 px-3 font-bold">Outstanding Udhaar</th>
                  <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {customers.map((cust: any) => (
                  <tr key={cust.id} className="hover:bg-slate-800/10">
                    <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#66fcf1]" />
                      {cust.name}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">{cust.phone}</td>
                    <td className={`py-3 px-3 font-black font-mono text-sm ${cust.outstandingBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      ₹{cust.outstandingBalance.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {cust.outstandingBalance > 0 ? (
                        <button
                          onClick={() => triggerRepayment(cust)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                        >
                          Collect Cash
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-600">Cleared</span>
                      )}
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="text-center text-slate-500 py-10">No customer credit profiles found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Credit & Repayment history timeline (4 columns) */}
        <div className="lg:col-span-4 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Ledger History</h2>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {logs.map((log: any) => (
              <div key={log.id} className="bg-[#0b0c10]/40 p-3 rounded-lg border border-slate-850 flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs text-white">{log.customerCredit?.name}</span>
                  <span className={`font-mono text-xs font-bold ${log.type === 'REPAYMENT' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {log.type === 'REPAYMENT' ? '+' : '-'} ₹{log.amount}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-400">
                  <span className="truncate max-w-[150px]">{log.notes || log.type}</span>
                  <span className="font-mono">{new Date(log.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-center text-slate-500 text-xs py-10">No ledger transactions compiled.</p>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Add Customer Credit Account */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <Plus className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#66fcf1]" />
              Open Ledger Profile
            </h3>
            <form onSubmit={handleAddCustomer} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g., Anil Yadav"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone Number (ID / Search Index) *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="E.g., +91 9999911111"
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer"
              >
                Register Udhaar File
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Collect Payment / Record Repayment */}
      {showRepayModal && activeCust && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowRepayModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <Plus className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-1.5">
              <Coins className="w-5 h-5 text-emerald-400" />
              Collect Repayment: {activeCust.name}
            </h3>
            <form onSubmit={handleRepaySubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Repayment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder={`Max ₹${activeCust.outstandingBalance}`}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Repayment Channel</label>
                  <select
                    value={repayMethod}
                    onChange={(e) => setRepayMethod(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-850 rounded-lg p-2.5 text-xs text-white"
                  >
                    <option value="CASH">CASH</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">CARD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="E.g., Cleared half amount"
                    className="w-full bg-[#0b0c10] border border-slate-850 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer"
              >
                Log Credit Repayment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
