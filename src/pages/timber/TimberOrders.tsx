import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';
import { formatCurrency, formatDate } from '../../utils';
import { getTimberOrders, createTimberOrder, updateTimberOrder, deleteTimberOrder, getTimberCustomers, getTimberProducts } from '../../services/timberService';
import type { TimberOrder, TimberCustomer, TimberProduct, CreateTimberOrder, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { canEditRecord } from '../../utils/permissions';

const EMPTY_FORM = { customer_id: '', product_id: '', quantity: '', paid_amount: '', status: 'PENDING' as OrderStatus };

export default function TimberOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<TimberOrder[]>([]);
  const [customers, setCustomers] = useState<TimberCustomer[]>([]);
  const [products, setProducts] = useState<TimberProduct[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editOrder, setEditOrder] = useState<TimberOrder | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersData, customersData, productsData] = await Promise.all([
        getTimberOrders(),
        getTimberCustomers(),
        getTimberProducts()
      ]);

      setOrders(ordersData);
      setCustomers(customersData);
      setProducts(productsData);
    } catch (err) {
      console.error('Error fetching timber data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const selectedProduct = products.find((p: TimberProduct) => p.id === form.product_id);
  const computedTotal = selectedProduct ? (selectedProduct.unit_price || 0) * (parseInt(form.quantity) || 0) : 0;

  const filtered = orders.filter((o: TimberOrder) => {
    const matchSearch =
      o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.product_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openAdd = () => {
    setEditOrder(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (o: TimberOrder) => {
    setEditOrder(o);
    setForm({
      customer_id: o.customer_id,
      product_id: o.product_id,
      quantity: o.quantity.toString(),
      paid_amount: (o.paid_amount || 0).toString(),
      status: o.status as OrderStatus,
    });
    setShowModal(true);
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      await deleteTimberOrder(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting order';
      alert(message);
    }
    setOpenMenuId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const qty = parseInt(form.quantity) || 0;
    const paid = parseFloat(form.paid_amount) || 0;
    const total = computedTotal;

    const payload: CreateTimberOrder = {
      customer_id: form.customer_id,
      product_id: form.product_id,
      quantity: qty,
      total_amount: total,
      paid_amount: paid,
      status: form.status,
    };

    try {
      if (editOrder) {
        await updateTimberOrder(editOrder.id, payload);
      } else {
        await createTimberOrder(payload);
      }
      
      await fetchData();
      setShowModal(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving order';
      console.error('Error saving order:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const totals = orders.reduce((acc, o) => ({
    revenue: acc.revenue + (o.total_amount || 0),
    collected: acc.collected + (o.paid_amount || 0),
  }), { revenue: 0, collected: 0 });

  const totalBalance = totals.revenue - totals.collected;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Timber Orders"
        subtitle={`${orders.length} total orders`}
        action={
          <button onClick={openAdd} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> New Order
          </button>
        }
      />

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(totals.revenue), color: '#c9982a' },
          { label: 'Collected', value: formatCurrency(totals.collected), color: '#10b981' },
          { label: 'Outstanding', value: formatCurrency(totalBalance), color: '#f59e0b' },
        ].map((s) => (
          <div key={s.label} className="premium-card p-4 text-center">
            <div className="font-bold text-lg" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-[#65656b] mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
            <Search size={15} />
          </span>
          <input
            type="text"
            placeholder="Search customer or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          {['ALL', 'PENDING', 'PROCESSING', 'DELIVERED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s as OrderStatus | 'ALL')}
              className={
                filterStatus === s
                  ? 'btn-gold text-xs px-3 py-2 whitespace-nowrap'
                  : 'btn-ghost text-xs px-3 py-2 whitespace-nowrap'
              }
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
              <Loader2 className="animate-spin" size={30} />
              <span>Loading orders...</span>
            </div>
          ) : (
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Date</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Customer</th>
                  <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Product</th>
                  <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Qty</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Total</th>
                  <th className="text-left hidden lg:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Paid</th>
                  <th className="text-left hidden lg:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Balance</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Status</th>
                  <th className="text-left py-4"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-white/5 transition-colors group">
                    <td className="text-[#8c8c91] text-xs whitespace-nowrap">{formatDate(o.created_at)}</td>
                    <td className="font-medium text-white">{o.customer_name}</td>
                    <td className="hidden md:table-cell text-[#8c8c91] text-xs">{o.product_name}</td>
                    <td className="hidden sm:table-cell text-[#8c8c91] text-xs">{o.quantity}</td>
                    <td className="text-white font-semibold">{formatCurrency(o.total_amount)}</td>
                    <td className="hidden lg:table-cell text-emerald-400 text-xs">{formatCurrency(o.paid_amount || 0)}</td>
                    <td className="hidden lg:table-cell">
                      <span className={(o.total_amount - (o.paid_amount || 0)) > 0 ? 'text-amber-400 text-xs' : 'text-[#3d3d42] text-xs'}>
                        {formatCurrency(o.total_amount - (o.paid_amount || 0))}
                      </span>
                    </td>
                    <td><Badge variant={getStatusVariant(o.status)}>{o.status}</Badge></td>
                    <td>
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === o.id ? null : o.id)}
                          className="text-[#3d3d42] hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5"
                        >
                          <MoreVertical size={15} />
                        </button>
                        {openMenuId === o.id && (
                          <div className="absolute right-0 top-7 z-20 bg-[#1c1c1f] border border-[rgba(201,152,42,0.15)] rounded-xl shadow-2xl overflow-hidden min-w-[130px]">
                            {canEditRecord(o.created_at, user?.role) ? (
                              <>
                                <button
                                  onClick={() => openEdit(o)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#d1d1d6] hover:bg-[rgba(201,152,42,0.08)] transition-colors"
                                >
                                  <Pencil size={13} /> Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(o.id)}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                                >
                                  <Trash2 size={13} /> Delete
                                </button>
                              </>
                            ) : (
                              <div className="px-4 py-3 text-[10px] text-[#65656b] italic leading-tight">
                                Edit period expired (5h). Contact Admin.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-[#65656b] text-sm italic">No orders found.</div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editOrder ? 'Edit Order' : 'New Timber Order'}
        subtitle="Fill in the order details below"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormRow>
            <FormField label="Customer" required>
              <select
                value={form.customer_id}
                onChange={(e) => setForm((f) => ({ ...f, customer_id: e.target.value }))}
                className="input-field appearance-none"
                required
              >
                <option value="">Select customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Product" required>
              <select
                value={form.product_id}
                onChange={(e) => setForm((f) => ({ ...f, product_id: e.target.value }))}
                className="input-field appearance-none"
                required
              >
                <option value="">Select product</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({formatCurrency(p.unit_price)})</option>)}
              </select>
            </FormField>
          </FormRow>

          <FormRow>
            <FormField label="Quantity (units)" required>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                className="input-field"
                placeholder="0"
                min="1"
                required
              />
            </FormField>
            <FormField label="Amount Paid (TZS)">
              <input
                type="number"
                value={form.paid_amount}
                onChange={(e) => setForm((f) => ({ ...f, paid_amount: e.target.value }))}
                className="input-field"
                placeholder="0"
                min="0"
              />
            </FormField>
          </FormRow>

          {selectedProduct && form.quantity && (
            <div className="p-4 rounded-xl bg-[rgba(201,152,42,0.06)] border border-[rgba(201,152,42,0.15)] shadow-lg">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#8c8c91]">Unit Price</span>
                <span className="text-white font-semibold">{formatCurrency(selectedProduct.unit_price)}</span>
              </div>
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-[rgba(201,152,42,0.1)]">
                <span className="text-[#c9982a] font-semibold text-sm">Total</span>
                <span className="text-[#c9982a] font-bold text-lg">{formatCurrency(computedTotal)}</span>
              </div>
            </div>
          )}

          <FormField label="Status">
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as OrderStatus }))}
              className="input-field appearance-none"
            >
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </FormField>

          <FormActions
            onCancel={() => setShowModal(false)}
            submitLabel={editOrder ? 'Update Order' : 'Place Order'}
            loading={saving}
          />
        </form>
      </Modal>

      {openMenuId && <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />}
    </div>
  );
}

