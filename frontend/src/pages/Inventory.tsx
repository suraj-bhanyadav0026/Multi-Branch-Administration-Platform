import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  Warehouse,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  AlertCircle,
  Truck,
  Layers,
  Sparkles
} from 'lucide-react';

export default function Inventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add Item Modal form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [categoryName, setCategoryName] = useState('Dairy');
  const [unit, setUnit] = useState('Kg');
  const [minStock, setMinStock] = useState('10');
  const [initStock, setInitStock] = useState('0');
  const [initCost, setInitCost] = useState('0');

  // Adjust Stock Modal form states
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [activeItem, setActiveItem] = useState<any>(null);
  const [adjType, setAdjType] = useState('STOCK_IN'); // STOCK_IN, STOCK_OUT, WASTE
  const [adjQty, setAdjQty] = useState('');
  const [adjCost, setAdjCost] = useState('');
  const [adjVendor, setAdjVendor] = useState('');
  const [adjNotes, setAdjNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const invData = await api.getInventory();
      const venData = await api.getVendors();
      setInventory(invData);
      setVendors(venData);
    } catch (err: any) {
      setError(err.message || 'Error loading inventory data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createInventory({
        name,
        categoryName,
        unit,
        currentStock: parseFloat(initStock) || 0,
        minStockLevel: parseFloat(minStock) || 10,
        unitCost: parseFloat(initCost) || 0,
      });

      setSuccess(`Inventory item ${name} created successfully!`);
      setShowAddModal(false);
      // Reset Form
      setName('');
      setCategoryName('Dairy');
      setUnit('Kg');
      setMinStock('10');
      setInitStock('0');
      setInitCost('0');

      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create item');
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createInventoryTransaction({
        inventoryId: activeItem.id,
        type: adjType,
        quantity: parseFloat(adjQty),
        unitCost: adjType === 'STOCK_IN' ? parseFloat(adjCost) : 0,
        vendorId: adjType === 'STOCK_IN' && adjVendor ? adjVendor : null,
        notes: adjNotes
      });

      setSuccess(`Successfully logged stock transaction for ${activeItem.name}!`);
      setShowAdjustModal(false);
      // Reset Form
      setAdjQty('');
      setAdjCost('');
      setAdjVendor('');
      setAdjNotes('');

      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to adjust stock');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Raw Materials Inventory</h1>
          <p className="text-xs text-slate-400 mt-1">Track stocks, safety limits, restock average prices, and spoilage losses</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs px-3.5 py-2 rounded-lg shadow-lg shadow-[#66fcf1]/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Ingredient
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Main Table */}
      <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-bold">Ingredient Name</th>
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Current Stock</th>
                <th className="py-3 px-4 font-bold">Average Price</th>
                <th className="py-3 px-4 font-bold">Safety Stock</th>
                <th className="py-3 px-4 font-bold">Stock Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {inventory.map((item) => {
                const isLow = item.currentStock <= item.minStockLevel;
                return (
                  <tr key={item.id} className="hover:bg-slate-800/10">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#66fcf1]" />
                      {item.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] uppercase font-semibold font-mono">
                        {item.category?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black font-mono">
                      {item.currentStock.toFixed(2)} {item.unit}
                    </td>
                    <td className="py-3.5 px-4 font-bold font-mono">
                      ₹{item.unitCost.toFixed(2)} / {item.unit}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {item.minStockLevel} {item.unit}
                    </td>
                    <td className="py-3.5 px-4">
                      {isLow ? (
                        <span className="flex items-center gap-1 text-rose-400 text-[10px] font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded w-max animate-pulse">
                          <AlertCircle className="w-3 h-3" />
                          LOW STOCK
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded w-max">
                          SAFE STOCK
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setActiveItem(item);
                          setShowAdjustModal(true);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] px-2.5 py-1 rounded"
                      >
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
              {inventory.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="text-center text-slate-500 py-10">No ingredients logged in inventory.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Ingredient */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <Plus className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-[#66fcf1]" />
              Register Raw Material
            </h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Ingredient Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g., Milk, Sugar, Paneer"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                  <select
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white"
                  >
                    <option value="Dairy">Dairy</option>
                    <option value="Flour/Grains">Flour/Grains</option>
                    <option value="Sugar/Sweetener">Sugar/Sweetener</option>
                    <option value="Fuel/Gas">Fuel/Gas</option>
                    <option value="Spices">Spices</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unit of Measurement</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white"
                  >
                    <option value="Kg">Kg (Kilograms)</option>
                    <option value="Ltr">Ltr (Liters)</option>
                    <option value="Pcs">Pcs (Pieces)</option>
                    <option value="Cylinder">Cylinder</option>
                    <option value="Bag">Bag (Bora)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={initStock}
                    onChange={(e) => setInitStock(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unit Cost (₹)</label>
                  <input
                    type="number"
                    value={initCost}
                    onChange={(e) => setInitCost(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Safety Limit</label>
                  <input
                    type="number"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white text-center"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg"
              >
                Register Ingredient
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Adjust / Restock Stock */}
      {showAdjustModal && activeItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAdjustModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <Plus className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-[#66fcf1]" />
              Adjust Stock: {activeItem.name}
            </h3>
            <form onSubmit={handleAdjustStock} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Adjustment Type</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjType('STOCK_IN')}
                    className={`py-2 rounded text-xs font-bold border transition-colors ${
                      adjType === 'STOCK_IN' 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                        : 'bg-[#0b0c10] border-slate-800 text-slate-400'
                    }`}
                  >
                    Restock (IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjType('STOCK_OUT')}
                    className={`py-2 rounded text-xs font-bold border transition-colors ${
                      adjType === 'STOCK_OUT' 
                        ? 'bg-slate-700/30 border-slate-600 text-white' 
                        : 'bg-[#0b0c10] border-slate-800 text-slate-400'
                    }`}
                  >
                    Adjust (OUT)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjType('WASTE')}
                    className={`py-2 rounded text-xs font-bold border transition-colors ${
                      adjType === 'WASTE' 
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
                        : 'bg-[#0b0c10] border-slate-800 text-slate-400'
                    }`}
                  >
                    Wastage
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Quantity to {adjType === 'STOCK_IN' ? 'Add' : 'Deduct'} ({activeItem.unit}) *
                </label>
                <input
                  type="number"
                  required
                  value={adjQty}
                  onChange={(e) => setAdjQty(e.target.value)}
                  placeholder={`E.g., 50 ${activeItem.unit}`}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                />
              </div>

              {adjType === 'STOCK_IN' && (
                <div className="grid grid-cols-2 gap-3 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Purchase Cost (₹/{activeItem.unit}) *</label>
                    <input
                      type="number"
                      required
                      value={adjCost}
                      onChange={(e) => setAdjCost(e.target.value)}
                      placeholder="E.g., 60"
                      className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Vendor (Optional)</label>
                    <div className="relative">
                      <Truck className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-500" />
                      <select
                        value={adjVendor}
                        onChange={(e) => setAdjVendor(e.target.value)}
                        className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 pl-9 text-xs text-white focus:outline-none cursor-pointer"
                      >
                        <option value="">No Vendor (Paid Direct)</option>
                        {vendors.map(v => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Transaction Notes</label>
                <textarea
                  value={adjNotes}
                  onChange={(e) => setAdjNotes(e.target.value)}
                  placeholder="E.g., Spoiled due to refrigerator breakdown / Restock raw milk"
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none h-16 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg uppercase tracking-wide cursor-pointer"
              >
                Log Transaction
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
