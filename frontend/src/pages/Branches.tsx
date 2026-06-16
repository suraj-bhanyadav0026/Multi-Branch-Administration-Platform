import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Building, Plus, XCircle, TrendingUp, TrendingDown, DollarSign, Users, Package, BarChart3 } from 'lucide-react';

export default function Branches() {
  const [branches, setBranches] = useState<any[]>([]);
  const [consolidated, setConsolidated] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add Branch Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [branchData, consData] = await Promise.all([
        api.getBranches(),
        api.getConsolidated()
      ]);
      setBranches(branchData);
      setConsolidated(consData);
    } catch (err: any) {
      setError(err.message || 'Error loading branch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.createBranch({ name, address, phone });
      setSuccess(`Branch "${name}" created successfully!`);
      setShowAddModal(false);
      setName(''); setAddress(''); setPhone('');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create branch');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Multi-Branch Control Center</h1>
          <p className="text-xs text-slate-400 mt-1">Manage all branches, compare performance, and view consolidated financials</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs px-3.5 py-2 rounded-lg shadow-lg shadow-[#66fcf1]/10 cursor-pointer">
          <Plus className="w-4 h-4" /> New Branch
        </button>
      </div>

      {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>}
      {success && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>}

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-10 h-10 border-4 border-[#66fcf1] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Consolidated Summary Cards */}
          {consolidated && (
            <div>
              <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-3 font-mono">Consolidated Financials (All Branches)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#1f2833]/40 border border-emerald-500/20 rounded-xl p-5 flex items-center justify-between shadow-lg">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Revenue</span>
                    <span className="text-xl font-extrabold text-emerald-400 mt-1 block">₹{consolidated.consolidated.revenue.toLocaleString()}</span>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
                <div className="bg-[#1f2833]/40 border border-rose-500/20 rounded-xl p-5 flex items-center justify-between shadow-lg">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Expenses</span>
                    <span className="text-xl font-extrabold text-rose-400 mt-1 block">₹{consolidated.consolidated.expenses.toLocaleString()}</span>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                </div>
                <div className="bg-[#1f2833]/40 border border-[#66fcf1]/20 rounded-xl p-5 flex items-center justify-between shadow-lg">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Profit</span>
                    <span className={`text-xl font-extrabold mt-1 block ${consolidated.consolidated.profit >= 0 ? 'text-[#66fcf1]' : 'text-rose-400'}`}>
                      ₹{consolidated.consolidated.profit.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-[#66fcf1]/10 flex items-center justify-center text-[#66fcf1] border border-[#66fcf1]/20">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Branch-wise Performance Table */}
          <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
            <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Branch-wise Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3 font-bold">Branch Name</th>
                    <th className="py-2.5 px-3 font-bold">Address</th>
                    <th className="py-2.5 px-3 font-bold">Staff</th>
                    <th className="py-2.5 px-3 font-bold">Products</th>
                    <th className="py-2.5 px-3 font-bold">Revenue</th>
                    <th className="py-2.5 px-3 font-bold">Expenses</th>
                    <th className="py-2.5 px-3 font-bold">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {branches.map((b: any) => {
                    const consEntry = consolidated?.branches?.find((cb: any) => cb.id === b.id);
                    return (
                      <tr key={b.id} className="hover:bg-slate-800/10">
                        <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                          <Building className="w-4 h-4 text-[#66fcf1]" />
                          {b.name}
                        </td>
                        <td className="py-3 px-3 text-slate-400 text-[11px]">{b.address || '—'}</td>
                        <td className="py-3 px-3 font-mono">
                          <span className="flex items-center gap-1"><Users className="w-3 h-3 text-slate-400" /> {b._count?.users || 0}</span>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <span className="flex items-center gap-1"><Package className="w-3 h-3 text-slate-400" /> {b._count?.products || 0}</span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-emerald-400">₹{(consEntry?.revenue || 0).toLocaleString()}</td>
                        <td className="py-3 px-3 font-mono font-bold text-rose-400">₹{(consEntry?.expenses || 0).toLocaleString()}</td>
                        <td className={`py-3 px-3 font-mono font-black ${(consEntry?.profit || 0) >= 0 ? 'text-[#66fcf1]' : 'text-rose-400'}`}>
                          ₹{(consEntry?.profit || 0).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                  {branches.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-slate-500 py-10">No branches found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Branch Profit Comparison Visual */}
          {consolidated && consolidated.branches && consolidated.branches.length > 1 && (
            <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
              <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4" /> Revenue Share Distribution
              </h2>
              <div className="space-y-3">
                {consolidated.branches.map((b: any) => {
                  const totalRev = consolidated.consolidated.revenue || 1;
                  const pct = ((b.revenue / totalRev) * 100).toFixed(1);
                  return (
                    <div key={b.id}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-white">{b.name}</span>
                        <span className="text-xs font-mono text-[#66fcf1]">{pct}%</span>
                      </div>
                      <div className="w-full h-3 bg-[#0b0c10] rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-[#66fcf1] to-[#45f3ff] rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Branch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><XCircle className="w-5 h-5" /></button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <Building className="w-5 h-5 text-[#66fcf1]" /> Create New Branch
            </h3>
            <form onSubmit={handleAddBranch} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Branch Name *</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="E.g., Main Market Branch" className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Address</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="E.g., Shop No. 12, Main Bazaar" className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none" />
              </div>
              <button type="submit" className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer">Create Branch</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
