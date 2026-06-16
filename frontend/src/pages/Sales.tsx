import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Percent,
  CreditCard,
  User,
  Phone,
  Printer,
  X,
  FileText
} from 'lucide-react';

export default function Sales() {
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('CASH');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Invoice printer modal
  const [activeInvoice, setActiveInvoice] = useState<any>(null);

  const loadData = async () => {
    try {
      const prodData = await api.getRecipes(); // Fetches all products
      const salesData = await api.getSales();
      setProducts(prodData);
      setOrders(salesData.orders);
    } catch (err: any) {
      setError(err.message || 'Error loading sales page data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = (product: any) => {
    setError('');
    setSuccess('');
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, val: number) => {
    setCart(cart.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + val;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);
  };

  const getNetTotal = () => {
    return Math.max(0, getSubtotal() - discount);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (cart.length === 0) {
      setError('Please add products to the cart');
      return;
    }

    if (paymentMethod === 'CREDIT' && (!customerName || !customerPhone)) {
      setError('Customer name and phone are required for credit checkouts');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customerName: paymentMethod === 'CREDIT' || customerName ? customerName : null,
        customerPhone: paymentMethod === 'CREDIT' || customerPhone ? customerPhone : null,
        discount,
        paymentMethod,
        dueDate: paymentMethod === 'CREDIT' ? dueDate : null,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      };

      const res = await api.createSale(payload);
      setSuccess('Order successfully recorded!');

      // Set invoice for printer view
      const completeInvoice = {
        ...res.order,
        items: cart.map(item => ({
          product: { name: item.name },
          quantity: item.quantity,
          unitPrice: item.sellingPrice,
          totalPrice: item.sellingPrice * item.quantity
        }))
      };
      setActiveInvoice(completeInvoice);

      // Reset Form State
      setCart([]);
      setDiscount(0);
      setPaymentMethod('CASH');
      setCustomerName('');
      setCustomerPhone('');
      setDueDate('');

      // Refresh Sales Registry
      loadData();
    } catch (err: any) {
      setError(err.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Point of Sale (POS)</h1>
        <p className="text-xs text-slate-400 mt-1">Record daily business sales and print invoices</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* POS Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Grid Selector (8 Columns) */}
        <div className="lg:col-span-7 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Product Menu</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {products.map(prod => (
              <button
                key={prod.id}
                onClick={() => addToCart(prod)}
                className="bg-[#0b0c10]/60 border border-slate-800 hover:border-[#66fcf1]/50 text-left p-4 rounded-xl transition-all hover:scale-[1.02] flex flex-col justify-between h-28 group relative overflow-hidden cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-8 h-8 bg-[#66fcf1]/5 rounded-bl-2xl flex items-center justify-center text-[#66fcf1] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="w-4 h-4" />
                </div>
                <span className="text-xs bg-[#45f3ff]/10 text-[#45f3ff] px-2 py-0.5 rounded w-max font-semibold font-mono uppercase">
                  {prod.category?.name || 'Food'}
                </span>
                <div>
                  <span className="block font-bold text-sm text-white truncate mt-2">{prod.name}</span>
                  <span className="block font-black text-xs text-[#66fcf1] font-mono mt-1">₹{prod.sellingPrice}</span>
                </div>
              </button>
            ))}
            {products.length === 0 && (
              <p className="text-slate-500 text-xs py-10 text-center col-span-3">No products available. Add products in Recipe Builder.</p>
            )}
          </div>
        </div>

        {/* Right: Cart & Payment Checkout (5 Columns) */}
        <div className="lg:col-span-5 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Current Invoice</h2>

          {/* Cart items list */}
          <div className="space-y-2.5 max-h-60 overflow-y-auto mb-4 border-b border-slate-800 pb-4 pr-1">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center bg-[#0b0c10]/40 p-2.5 rounded-lg border border-slate-850">
                <div className="overflow-hidden">
                  <span className="block text-xs font-bold text-white truncate">{item.name}</span>
                  <span className="block text-[10px] text-slate-400 font-mono">₹{item.sellingPrice} x {item.quantity}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 rounded bg-[#1f2833] hover:bg-slate-700 text-white">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-bold text-white font-mono w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 rounded bg-[#1f2833] hover:bg-slate-700 text-white">
                    <Plus className="w-3 h-3" />
                  </button>
                  <button onClick={() => removeFromCart(item.id)} className="p-1 rounded text-rose-400 hover:bg-rose-500/10">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-slate-500 gap-2">
                <ShoppingBag className="w-8 h-8 text-slate-600 animate-pulse" />
                <span className="text-xs">Cart is empty</span>
              </div>
            )}
          </div>

          {/* Pricing calculations */}
          <div className="space-y-2 mb-4 border-b border-slate-800 pb-4 text-xs font-medium">
            <div className="flex justify-between">
              <span className="text-slate-400">Subtotal:</span>
              <span className="text-white font-bold font-mono">₹{getSubtotal()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-[#66fcf1]" />
                Discount (₹):
              </span>
              <input
                type="number"
                value={discount || ''}
                onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-20 bg-[#0b0c10] border border-slate-800 text-right text-xs rounded p-1 text-[#66fcf1] font-bold font-mono"
              />
            </div>
            <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-800/40">
              <span className="text-white">Total Bill:</span>
              <span className="text-[#66fcf1] font-black font-mono">₹{getNetTotal()}</span>
            </div>
          </div>

          {/* Form parameters */}
          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment Method</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50 cursor-pointer"
                >
                  <option value="CASH">CASH</option>
                  <option value="UPI">UPI (GooglePay/Paytm)</option>
                  <option value="CARD">Debit/Credit CARD</option>
                  <option value="CREDIT">CREDIT (Udhaar ledger)</option>
                </select>
              </div>
            </div>

            {/* Optional Customer info or mandatory if CREDIT */}
            <div className="space-y-3 p-3 bg-[#0b0c10]/40 rounded-lg border border-slate-800">
              <h4 className="text-[10px] font-bold text-[#66fcf1] uppercase tracking-wider">
                Customer Ledger Details {paymentMethod === 'CREDIT' && '*'}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <User className="absolute left-2 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required={paymentMethod === 'CREDIT'}
                    placeholder="Customer Name"
                    className="w-full bg-[#0b0c10] border border-slate-850 rounded py-2 pl-8 pr-2 text-[11px] text-white focus:outline-none placeholder-slate-650"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-2 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required={paymentMethod === 'CREDIT'}
                    placeholder="Phone (Udhaar ID)"
                    className="w-full bg-[#0b0c10] border border-slate-850 rounded py-2 pl-8 pr-2 text-[11px] text-white focus:outline-none placeholder-slate-650"
                  />
                </div>
              </div>

              {paymentMethod === 'CREDIT' && (
                <div>
                  <label className="block text-[9px] font-bold text-rose-400 uppercase mb-1">Udhaar Due Date *</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-850 text-white p-2 rounded text-xs"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] hover:opacity-90 active:scale-95 text-[#0b0c10] font-black text-xs py-2.5 rounded-lg transition-all shadow-lg shadow-[#66fcf1]/10 uppercase tracking-widest cursor-pointer"
            >
              {loading ? 'Logging order...' : 'Place Order & Print Bill'}
            </button>
          </form>
        </div>
      </div>

      {/* Recent sales logs (History) */}
      <div className="bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h3 className="font-bold text-sm text-white mb-4">Daily Sales Registry</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-bold">Order ID</th>
                <th className="py-3 px-4 font-bold">Customer</th>
                <th className="py-3 px-4 font-bold">Total Bill</th>
                <th className="py-3 px-4 font-bold">Payment Method</th>
                <th className="py-3 px-4 font-bold">Date & Time</th>
                <th className="py-3 px-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {orders.map((ord: any) => (
                <tr key={ord.id} className="hover:bg-slate-800/10">
                  <td className="py-3 px-4 font-mono font-semibold text-[#66fcf1]">{ord.id.slice(0, 8)}...</td>
                  <td className="py-3 px-4 font-medium">
                    {ord.customerName ? `${ord.customerName} (${ord.customerPhone})` : 'Walk-in Customer'}
                  </td>
                  <td className="py-3 px-4 font-bold font-mono">₹{ord.netAmount}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      ord.paymentMethod === 'CREDIT' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {ord.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{new Date(ord.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => setActiveInvoice(ord)}
                      className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-white font-bold px-2 py-1 rounded"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View Invoice
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-slate-500 py-6">No sales transactions logged today.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Receipt Modal */}
      {activeInvoice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl shadow-2xl p-6 relative">
            <button
              onClick={() => setActiveInvoice(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt layout */}
            <div id="print-area" className="space-y-4 text-white text-xs">
              <div className="text-center pb-4 border-b border-dashed border-slate-700">
                <span className="text-sm font-black uppercase tracking-widest block">GOGATRACK HOTEL & SWEETS</span>
                <span className="text-[10px] text-slate-400 block">Patna City, Bihar • GSTIN: 10AACFG8899M1Z3</span>
                <span className="text-[9px] text-slate-500 mt-1 block">TAX INVOICE</span>
              </div>

              <div className="space-y-1 font-mono text-[10px] text-slate-300">
                <div className="flex justify-between">
                  <span>INVOICE NO:</span>
                  <span className="font-bold">{activeInvoice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>DATE:</span>
                  <span>{new Date(activeInvoice.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER:</span>
                  <span className="font-bold">{activeInvoice.customerName || 'Walk-in'}</span>
                </div>
                <div className="flex justify-between">
                  <span>PAYMENT MODE:</span>
                  <span className="font-bold uppercase">{activeInvoice.paymentMethod}</span>
                </div>
              </div>

              {/* Items List */}
              <table className="w-full text-left text-[11px] font-mono border-t border-b border-dashed border-slate-700 py-2">
                <thead>
                  <tr className="text-slate-400">
                    <th className="pb-1 font-bold">Item Description</th>
                    <th className="pb-1 text-center font-bold">Qty</th>
                    <th className="pb-1 text-right font-bold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {activeInvoice.items?.map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td className="py-1 font-medium">{item.product?.name}</td>
                      <td className="py-1 text-center">{item.quantity}</td>
                      <td className="py-1 text-right">₹{item.totalPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summary */}
              <div className="space-y-1.5 text-right font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Gross Sales:</span>
                  <span>₹{activeInvoice.totalAmount}</span>
                </div>
                {activeInvoice.discount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>Discount (-):</span>
                    <span>₹{activeInvoice.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black border-t border-dashed border-slate-700 pt-1.5">
                  <span className="text-[#66fcf1]">NET TOTAL:</span>
                  <span className="text-[#66fcf1]">₹{activeInvoice.netAmount}</span>
                </div>
              </div>

              <div className="text-center pt-4 border-t border-dashed border-slate-700 text-[10px] text-slate-400">
                <p>Thank you! Visit again.</p>
                <p className="text-[8px] text-slate-500 font-mono mt-1">SaaS Invoice Powered by GogaTrack</p>
              </div>
            </div>

            {/* Print and Close controls */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Bill
              </button>
              <button
                onClick={() => setActiveInvoice(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
