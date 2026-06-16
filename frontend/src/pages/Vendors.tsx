import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Truck, Plus, DollarSign, Package, XCircle, Coins } from 'lucide-react';

export default function Vendors() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add Vendor
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [productsSupply, setProductsSupply] = useState('');

  // Pay Vendor
  const [showPayModal, setShowPayModal] = useState(false);
  const [activeVendor, setActiveVendor] = useState<any>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('CASH');
  const [payNotes, setPayNotes] = useState('');

  const loadVendors = async () => {
    setLoading(true);
    try {
      const data = await api.getVendors();
      setVendors(data);
    } catch (err: any) {
      setError(err.message || 'Error loading vendors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadVendors(); }, []);

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.createVendor({ name, phone, productsSupply });
      setSuccess(`Vendor ${name} registered!`);
      setShowAddModal(false);
      setName(''); setPhone(''); setProductsSupply('');
      loadVendors();
    } catch (err: any) {
      setError(err.message || 'Failed to add vendor');
    }
  };

  const triggerPay = (v: any) => {
    setActiveVendor(v);
    setPayAmount(v.outstandingBalance?.toString() || '0');
    setPayNotes('');
    setShowPayModal(true);
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.payVendor({
        vendorId: activeVendor.id,
        amount: payAmount,
        paymentMethod: payMethod,
        notes: payNotes
      });
      setSuccess(`Payment of ₹${payAmount} logged for ${activeVendor.name}!`);
      setShowPayModal(false);
      loadVendors();
    } catch (err: any) {
      setError(err.message || 'Payment failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Vendor & Supplier Ledger</h1>
          <p className="text-xs text-slate-400 mt-1">Manage raw material suppliers, track outstanding balances, and log payments</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs px-3.5 py-2 rounded-lg shadow-lg shadow-[#66fcf1]/10 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Vendor
        </button>
      </div>

      {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>}
      {success && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>}

      {/* Vendor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Table */}
        <div className="lg:col-span-8 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Supplier Directory</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-bold">Vendor Name</th>
                  <th className="py-2.5 px-3 font-bold">Supplies</th>
                  <th className="py-2.5 px-3 font-bold">Phone</th>
                  <th className="py-2.5 px-3 font-bold">Outstanding</th>
                  <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {vendors.map((v: any) => (
                  <tr key={v.id} className="hover:bg-slate-800/10">
                    <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#66fcf1]" />
                      {v.name}
                    </td>
                    <td className="py-3 px-3 text-slate-300 text-[11px]">{v.productsSupply || '—'}</td>
                    <td className="py-3 px-3 font-mono text-slate-400">{v.phone || '—'}</td>
                    <td className={`py-3 px-3 font-black font-mono ${v.outstandingBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      ₹{(v.outstandingBalance || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button onClick={() => triggerPay(v)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer">
                        Log Payment
                      </button>
                    </td>
                  </tr>
                ))}
                {vendors.length === 0 && !loading && (
                  <tr><td colSpan={5} className="text-center text-slate-500 py-10">No vendors registered yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment History */}
        <div className="lg:col-span-4 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Payment History</h2>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {vendors.flatMap(v => (v.payments || []).map((p: any) => ({ ...p, vendorName: v.name }))).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((p: any, idx: number) => (
              <div key={idx} className="bg-[#0b0c10]/40 p-3 rounded-lg border border-slate-850 flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs text-white">{p.vendorName}</span>
                  <span className="font-mono text-xs text-emerald-400 font-bold">₹{p.amount}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span>{p.paymentMethod} • {p.notes || '—'}</span>
                  <span className="font-mono">{new Date(p.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
            {vendors.flatMap(v => v.payments || []).length === 0 && (
              <p className="text-center text-slate-500 text-xs py-10">No vendor payments logged yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Vendor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><XCircle className="w-5 h-5" /></button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#66fcf1]" /> Register Supplier
            </h3>
            <form onSubmit={handleAddVendor} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Vendor Name *</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="E.g., Sharma Dairy Farm" className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Products They Supply</label>
                <input type="text" value={productsSupply} onChange={(e) => setProductsSupply(e.target.value)} placeholder="E.g., Milk, Paneer, Curd" className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none" />
              </div>
              <button type="submit" className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer">Register Vendor</button>
            </form>
          </div>
        </div>
      )}

      {/* Pay Vendor Modal */}
      {showPayModal && activeVendor && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowPayModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white"><XCircle className="w-5 h-5" /></button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-1.5">
              <Coins className="w-5 h-5 text-emerald-400" /> Pay: {activeVendor.name}
            </h3>
            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment Amount (₹) *</label>
                <input type="number" required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Channel</label>
                  <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white">
                    <option value="CASH">CASH</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">BANK TRANSFER</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Notes</label>
                  <input type="text" value={payNotes} onChange={(e) => setPayNotes(e.target.value)} placeholder="June milk bill" className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none" />
                </div>
              </div>
              <button type="submit" className="w-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer">Log Payment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
