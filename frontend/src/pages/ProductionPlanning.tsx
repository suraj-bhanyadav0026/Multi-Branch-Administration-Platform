import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  CalendarDays,
  Plus,
  Play,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  PlusCircle,
  Trash2,
  Activity
} from 'lucide-react';

export default function ProductionPlanning() {
  const [products, setProducts] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Planner states
  const [planDate, setPlanDate] = useState('');
  const [planItems, setPlanItems] = useState<any[]>([]); // { productId, quantityTarget }[]
  const [estimates, setEstimates] = useState<any[]>([]);

  // Completion modal states
  const [activePlan, setActivePlan] = useState<any>(null);
  const [completionQtys, setCompletionQtys] = useState<Record<string, string>>({});

  const loadData = async () => {
    try {
      const prodData = await api.getRecipes();
      const planData = await api.getPlans();
      setProducts(prodData);
      setPlans(planData);
    } catch (err: any) {
      setError(err.message || 'Error loading production scheduler');
    }
  };

  useEffect(() => {
    loadData();
    // Default today's date for planner
    const today = new Date().toISOString().split('T')[0];
    setPlanDate(today);
  }, []);

  const addPlanItemRow = () => {
    if (products.length === 0) return;
    setPlanItems([...planItems, { productId: products[0].id, quantityTarget: '100' }]);
  };

  const removePlanItemRow = (idx: number) => {
    setPlanItems(planItems.filter((_, i) => i !== idx));
  };

  const updatePlanItemRow = (idx: number, field: string, val: string) => {
    const updated = planItems.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    setPlanItems(updated);
  };

  // Re-estimate deficits whenever planned products/targets change
  const triggerEstimation = async () => {
    setError('');
    if (planItems.length === 0) {
      setEstimates([]);
      return;
    }

    try {
      const payload = planItems.map(item => ({
        productId: item.productId,
        quantityTarget: parseFloat(item.quantityTarget) || 0
      }));
      const est = await api.getProductionEstimate({ items: payload });
      setEstimates(est);
    } catch (err: any) {
      setError(err.message || 'Deficit calculation failed');
    }
  };

  useEffect(() => {
    triggerEstimation();
  }, [planItems]);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (planItems.length === 0) {
      setError('Please add products to plan');
      return;
    }

    setLoading(true);

    try {
      await api.createPlan({
        planDate,
        items: planItems.map(item => ({
          productId: item.productId,
          quantityTarget: parseFloat(item.quantityTarget)
        }))
      });

      setSuccess('Production plan created successfully!');
      setPlanItems([]);
      setEstimates([]);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create plan');
    } finally {
      setLoading(false);
    }
  };

  // Complete Plan Form trigger
  const openCompletePlan = (plan: any) => {
    setActivePlan(plan);
    const qtys: Record<string, string> = {};
    plan.items.forEach((item: any) => {
      qtys[item.id] = item.quantityTarget.toString();
    });
    setCompletionQtys(qtys);
  };

  const handleCompletePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = Object.entries(completionQtys).map(([itemId, qty]) => ({
        itemId,
        quantityActual: parseFloat(qty) || 0
      }));

      await api.completePlan(activePlan.id, { items: payload });
      setSuccess(`Completed Plan #${activePlan.id.slice(0, 8)}! Realized production logged.`);
      setActivePlan(null);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to complete plan');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Production Scheduler</h1>
        <p className="text-xs text-slate-400 mt-1">Plan cooking targets, forecast exact raw material deficits, and log waste variances</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Grid: Planner & Deficit Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Create Planner Form (7 columns) */}
        <div className="lg:col-span-7 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest font-mono">Build Cooking Schedule</h2>
            <button
              type="button"
              onClick={addPlanItemRow}
              className="flex items-center gap-1 text-[10px] bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/20 px-2.5 py-0.5 rounded font-bold"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add Product
            </button>
          </div>

          <form onSubmit={handleCreatePlan} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Production Date *</label>
              <input
                type="date"
                required
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
                className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white"
              />
            </div>

            {/* Target products checklist */}
            <div className="space-y-2">
              {planItems.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center bg-[#0b0c10]/40 p-2 rounded-lg border border-slate-850 animate-fade-in">
                  <select
                    value={item.productId}
                    onChange={(e) => updatePlanItemRow(idx, 'productId', e.target.value)}
                    className="flex-1 bg-[#0b0c10] border border-slate-800 text-xs text-white p-1.5 rounded"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <div className="w-36 flex items-center gap-1 bg-[#0b0c10] border border-slate-800 rounded px-2">
                    <input
                      type="number"
                      value={item.quantityTarget}
                      onChange={(e) => updatePlanItemRow(idx, 'quantityTarget', e.target.value)}
                      className="w-full bg-transparent text-right text-xs text-white py-1.5 font-bold font-mono focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-500 font-semibold">Pcs</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePlanItemRow(idx)}
                    className="p-1.5 rounded text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {planItems.length === 0 && (
                <p className="text-center text-[11px] text-slate-500 py-8 border border-dashed border-slate-800 rounded-lg">
                  No cooking items scheduled. Click Add Product.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-black text-xs py-2.5 rounded-lg uppercase tracking-widest cursor-pointer shadow-lg shadow-[#66fcf1]/10"
            >
              {loading ? 'Scheduling...' : 'Save Plan & Deduct Ingredients'}
            </button>
          </form>
        </div>

        {/* Right: Ingredient Deficit Estimator Forecast (5 columns) */}
        <div className="lg:col-span-5 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Ingredient Forecast</h2>
          <div className="space-y-3">
            {estimates.map((est, idx) => {
              const hasDeficit = est.deficit > 0;
              return (
                <div key={idx} className="bg-[#0b0c10]/40 p-3 rounded-lg border border-slate-850 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-white">{est.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Required: {est.requiredQuantity} {est.unit}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Current Stock: {est.currentStock.toFixed(1)} {est.unit}</span>
                    {hasDeficit ? (
                      <span className="text-rose-400 font-extrabold flex items-center gap-1 font-mono">
                        <AlertTriangle className="w-3 h-3 animate-pulse" />
                        Buy {est.deficit.toFixed(1)} {est.unit} (₹{est.estimatedCost.toFixed(0)})
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-extrabold font-mono">IN STOCK</span>
                    )}
                  </div>
                </div>
              );
            })}
            {estimates.length === 0 && (
              <p className="text-center text-slate-500 text-xs py-10">Select products to calculate ingredient deficits.</p>
            )}
          </div>
        </div>
      </div>

      {/* Roster of active/past plans */}
      <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="font-bold text-sm text-white mb-4">Past Cooking Schedules</h3>
        <div className="space-y-3">
          {plans.map((p: any) => (
            <div key={p.id} className="bg-[#0b0c10]/30 p-4 rounded-xl border border-slate-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs bg-[#45f3ff]/10 text-[#45f3ff] px-2 py-0.5 rounded font-mono font-bold">
                  {p.status}
                </span>
                <span className="text-xs text-slate-450 font-mono ml-2">Plan Date: {new Date(p.planDate).toLocaleDateString()}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {p.items?.map((item: any, i: number) => (
                    <span key={i} className="text-[10px] bg-slate-800 text-white px-2 py-0.5 rounded">
                      {item.product?.name}: {item.quantityTarget} Pcs Target 
                      {p.status === 'COMPLETED' && ` (Actual: ${item.quantityActual})`}
                    </span>
                  ))}
                </div>
              </div>

              {p.status === 'PENDING' && (
                <button
                  onClick={() => openCompletePlan(p)}
                  className="bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Complete Plan
                </button>
              )}
            </div>
          ))}
          {plans.length === 0 && (
            <p className="text-center text-slate-500 text-xs py-6">No historical production schedules found.</p>
          )}
        </div>
      </div>

      {/* Complete Plan Modal */}
      {activePlan && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative text-white">
            <button onClick={() => setActivePlan(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <Trash2 className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              Complete Cooking: Log Actual Output
            </h3>
            <form onSubmit={handleCompletePlanSubmit} className="space-y-4">
              <div className="space-y-3">
                {activePlan.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center bg-[#0b0c10]/40 p-2.5 rounded-lg border border-slate-800">
                    <div>
                      <span className="block text-xs font-bold text-white">{item.product?.name}</span>
                      <span className="block text-[10px] text-slate-400">Target: {item.quantityTarget} Pcs</span>
                    </div>
                    <div className="w-28 flex items-center gap-1.5 bg-[#0b0c10] border border-slate-800 rounded px-2">
                      <input
                        type="number"
                        value={completionQtys[item.id] || ''}
                        onChange={(e) => setCompletionQtys({ ...completionQtys, [item.id]: e.target.value })}
                        className="w-full bg-transparent text-right text-xs text-white py-1.5 font-bold font-mono focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-500 font-semibold">Pcs</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold text-xs py-2.5 rounded-lg uppercase tracking-wide cursor-pointer shadow-lg"
              >
                Close Plan & Log Losses
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
