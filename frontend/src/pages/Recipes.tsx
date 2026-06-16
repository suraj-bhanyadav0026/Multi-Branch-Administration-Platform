import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  CookingPot,
  Plus,
  Trash2,
  DollarSign,
  TrendingUp,
  Percent,
  PlusCircle,
  FileSpreadsheet,
  Award,
  X
} from 'lucide-react';

export default function Recipes() {
  const [products, setProducts] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [profitability, setProfitability] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Recipe Builder Form State
  const [laborCost, setLaborCost] = useState('0');
  const [utilityCost, setUtilityCost] = useState('0');
  const [packagingCost, setPackagingCost] = useState('0');
  const [instructions, setInstructions] = useState('');
  const [ingredients, setIngredients] = useState<any[]>([]); // { inventoryId, quantity }[]

  // Modal: Create Product Form
  const [showProductModal, setShowProductModal] = useState(false);
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('Sweets');

  const loadData = async () => {
    setLoading(true);
    try {
      const prodData = await api.getRecipes();
      const invData = await api.getInventory();
      const profData = await api.getProfitability();

      setProducts(prodData);
      setInventory(invData);
      setProfitability(profData);
    } catch (err: any) {
      setError(err.message || 'Error loading recipe builders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectProductForRecipe = (product: any) => {
    setSelectedProduct(product);
    setError('');
    setSuccess('');

    if (product.recipe) {
      setLaborCost(product.recipe.laborCost.toString());
      setUtilityCost(product.recipe.utilityCost.toString());
      setPackagingCost(product.recipe.packagingCost.toString());
      setInstructions(product.recipe.instructions || '');
      setIngredients(
        product.recipe.ingredients.map((ing: any) => ({
          inventoryId: ing.inventoryId,
          quantity: ing.quantity.toString()
        }))
      );
    } else {
      setLaborCost('0');
      setUtilityCost('0');
      setPackagingCost('0');
      setInstructions('');
      setIngredients([]);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createProduct({
        name: pName,
        sellingPrice: parseFloat(pPrice),
        categoryName: pCategory,
      });

      setSuccess(`Product ${pName} created successfully!`);
      setShowProductModal(false);
      setPName('');
      setPPrice('');
      setPCategory('Sweets');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
    }
  };

  const addIngredientRow = () => {
    if (inventory.length === 0) return;
    setIngredients([...ingredients, { inventoryId: inventory[0].id, quantity: '1' }]);
  };

  const removeIngredientRow = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const updateIngredientRow = (idx: number, field: string, val: string) => {
    setIngredients(
      ingredients.map((ing, i) => (i === idx ? { ...ing, [field]: val } : ing))
    );
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.saveRecipe({
        productId: selectedProduct.id,
        laborCost,
        utilityCost,
        packagingCost,
        instructions,
        ingredients: ingredients.map(ing => ({
          inventoryId: ing.inventoryId,
          quantity: parseFloat(ing.quantity) || 0
        }))
      });

      setSuccess(`Recipe sheet for ${selectedProduct.name} saved successfully!`);
      loadData();
    } catch (err: any) {
      setError(err.message || 'Error saving recipe sheet');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Recipe Builder & Profitability Engine</h1>
        <p className="text-xs text-slate-400 mt-1">Configure ingredient lists to analyze product margins and track raw cost indices</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Grid: Selector and Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Selector Roster (4 columns) */}
        <div className="lg:col-span-4 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest font-mono">Product Cards</h2>
            <button
              type="button"
              onClick={() => setShowProductModal(true)}
              className="flex items-center gap-1 text-[10px] bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/20 px-2 py-0.5 rounded font-bold cursor-pointer hover:bg-[#66fcf1]/20 transition-colors"
            >
              <Plus className="w-3 h-3" />
              Add Product
            </button>
          </div>

          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
            {products.map(prod => {
              const isSelected = selectedProduct?.id === prod.id;
              return (
                <button
                  key={prod.id}
                  onClick={() => selectProductForRecipe(prod)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
                    isSelected 
                      ? 'bg-[#66fcf1]/10 border-[#66fcf1] text-white' 
                      : 'bg-[#0b0c10]/40 border-slate-850 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div>
                    <span className="block text-xs font-bold text-white">{prod.name}</span>
                    <span className="block text-[10px] text-slate-500 mt-1 font-mono uppercase">
                      {prod.category?.name || 'Category'} • Selling: ₹{prod.sellingPrice}
                    </span>
                  </div>
                  <CookingPot className={`w-4.5 h-4.5 ${isSelected ? 'text-[#66fcf1]' : 'text-slate-650'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Recipe Builder Sheet Editor (8 columns) */}
        <div className="lg:col-span-8 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          {selectedProduct ? (
            <form onSubmit={handleSaveRecipe} className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-white">Recipe Sheet: {selectedProduct.name}</h3>
                  <p className="text-[10px] text-slate-400">Specify material ratios and operational costs for 1 Unit</p>
                </div>
                <span className="text-xs font-black text-[#66fcf1] font-mono">Selling Price: ₹{selectedProduct.sellingPrice}</span>
              </div>

              {/* Overheads Section */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-[#0b0c10]/30 rounded-lg border border-slate-800">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Labor Cost (₹)</label>
                  <input
                    type="number"
                    value={laborCost}
                    onChange={(e) => setLaborCost(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded p-1.5 text-xs text-white text-center font-bold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Utility Cost (₹)</label>
                  <input
                    type="number"
                    value={utilityCost}
                    onChange={(e) => setUtilityCost(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded p-1.5 text-xs text-white text-center font-bold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Packaging (₹)</label>
                  <input
                    type="number"
                    value={packagingCost}
                    onChange={(e) => setPackagingCost(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded p-1.5 text-xs text-white text-center font-bold font-mono"
                  />
                </div>
              </div>

              {/* Ingredients ratios lists */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold text-[#66fcf1] uppercase tracking-wider">Required Ingredients</h4>
                  <button
                    type="button"
                    onClick={addIngredientRow}
                    className="flex items-center gap-1 text-[10px] bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/20 px-2 py-0.5 rounded font-bold"
                  >
                    <PlusCircle className="w-3 h-3" />
                    Add Row
                  </button>
                </div>

                <div className="space-y-2">
                  {ingredients.map((ing, index) => {
                    const matchedInv = inventory.find(i => i.id === ing.inventoryId);
                    return (
                      <div key={index} className="flex gap-2 items-center bg-[#0b0c10]/40 p-2 rounded-lg border border-slate-850 animate-fade-in">
                        <select
                          value={ing.inventoryId}
                          onChange={(e) => updateIngredientRow(index, 'inventoryId', e.target.value)}
                          className="flex-1 bg-[#0b0c10] border border-slate-800 text-xs text-white p-1.5 rounded"
                        >
                          {inventory.map(inv => (
                            <option key={inv.id} value={inv.id}>{inv.name} (₹{inv.unitCost}/{inv.unit})</option>
                          ))}
                        </select>
                        <div className="w-32 flex items-center gap-1.5 bg-[#0b0c10] border border-slate-800 rounded px-2">
                          <input
                            type="number"
                            step="any"
                            value={ing.quantity}
                            onChange={(e) => updateIngredientRow(index, 'quantity', e.target.value)}
                            className="w-full bg-transparent text-right text-xs text-white py-1.5 font-bold font-mono focus:outline-none"
                          />
                          <span className="text-[10px] text-slate-500 font-medium shrink-0">
                            {matchedInv?.unit || 'unit'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeIngredientRow(index)}
                          className="p-1.5 rounded text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                  {ingredients.length === 0 && (
                    <p className="text-center text-[11px] text-slate-500 py-6">No ingredients added yet. Click Add Row.</p>
                  )}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Preparation Instructions (Optional)</label>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Mix raw milk and curdle with citric acid..."
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none h-20 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-black text-xs py-2.5 rounded-lg uppercase tracking-widest shadow-lg shadow-[#66fcf1]/10 cursor-pointer"
              >
                Save Recipe & Recalculate Margins
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-2 border-2 border-dashed border-slate-800 rounded-xl">
              <CookingPot className="w-10 h-10 text-slate-600 animate-bounce" />
              <span className="text-xs">Select a product from the left to build its recipe sheet</span>
            </div>
          )}
        </div>
      </div>

      {/* Profitability rankings ledger */}
      <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="font-bold text-sm text-white mb-4 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-[#66fcf1]" />
          Profitability Index Analysis
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-bold">Rank</th>
                <th className="py-3 px-4 font-bold">Product Name</th>
                <th className="py-3 px-4 font-bold">Selling Price</th>
                <th className="py-3 px-4 font-bold">Raw Material Cost</th>
                <th className="py-3 px-4 font-bold">Overhead Costs</th>
                <th className="py-3 px-4 font-bold">Total Cost</th>
                <th className="py-3 px-4 font-bold">Net Profit</th>
                <th className="py-3 px-4 font-bold">Margin (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {profitability.map((item, index) => {
                const margin = item.marginPercent;
                let colorClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                if (margin < 25) {
                  colorClass = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
                } else if (margin < 50) {
                  colorClass = 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
                }

                return (
                  <tr key={item.id} className="hover:bg-slate-800/10">
                    <td className="py-3 px-4 font-black text-white font-mono">#{index + 1}</td>
                    <td className="py-3 px-4 font-bold text-white">{item.name}</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹{item.sellingPrice}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">₹{item.ingredientCost.toFixed(1)}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      ₹{(item.laborCost + item.utilityCost + item.packagingCost).toFixed(1)}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold">₹{item.productionCost.toFixed(1)}</td>
                    <td className={`py-3 px-4 font-mono font-bold ${item.profit >= 0 ? 'text-[#66fcf1]' : 'text-rose-400'}`}>
                      ₹{item.profit.toFixed(1)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${colorClass}`}>
                        {item.marginPercent.toFixed(0)}% Margin
                      </span>
                    </td>
                  </tr>
                );
              })}
              {profitability.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-slate-500 py-6">No records compiled yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Product */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative text-white">
            <button onClick={() => setShowProductModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <CookingPot className="w-5 h-5 text-[#66fcf1]" />
              Add Menu Product
            </h3>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="E.g., Rasgulla, Chole Bhature"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="E.g., 20"
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-850 rounded-lg p-2 text-xs text-white"
                  >
                    <option value="Sweets">Sweets</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer"
              >
                Register Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
