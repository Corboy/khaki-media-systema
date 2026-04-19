import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Loader2 } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/Cards';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils';
import { getTimberPayments, createTimberPayment, getTimberOrders, updateTimberOrder } from '../../services/timberService';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';
import type { TimberPayment, CreateTimberPayment, TimberOrder } from '../../types';

const EMPTY_FORM: Omit<CreateTimberPayment, 'amount'> & { amount: string } = {
  order_id: '',
  amount: '',
  payment_method: 'CASH',
  reference_number: '',
  payment_date: new Date().toISOString().split('T')[0]
};

export default function TimberPayments() {
  const [payments, setPayments] = useState<TimberPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [orders, setOrders] = useState<TimberOrder[]>([]);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [paymentsData, ordersData] = await Promise.all([
        getTimberPayments(),
        getTimberOrders()
      ]);

      setPayments(paymentsData);
      // Filter for orders that still have a balance or were recently delivered
      setOrders(ordersData.filter(o => (o.total_amount - (o.paid_amount || 0)) > 0));
    } catch (err) {
      console.error('Error fetching payments data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const amount = parseFloat(form.amount);
      if (isNaN(amount) || amount <= 0) throw new Error('Valid amount is required');

      // 1. Insert payment
      await createTimberPayment({
        order_id: form.order_id,
        amount,
        payment_method: form.payment_method,
        reference_number: form.reference_number,
        payment_date: form.payment_date
      });

      // 2. Update order paid_amount
      const selectedOrder = orders.find(o => o.id === form.order_id);
      if (selectedOrder) {
        const newPaid = (selectedOrder.paid_amount || 0) + amount;
        await updateTimberOrder(selectedOrder.id, { paid_amount: newPaid });
      }

      await fetchData();
      setShowModal(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error recording payment';
      console.error('Error recording payment:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = payments.filter(p => 
    p.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.reference_number?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Timber Payments"
        subtitle="Track collections and customer balances"
        action={
          <button onClick={() => setShowModal(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Record Payment
          </button>
        }
      />

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by customer or reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-20 text-[#65656b]">
            <Loader2 className="animate-spin" size={30} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Date</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Customer</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Method</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Reference</th>
                  <th className="text-right font-semibold text-[#8c8c91] text-xs uppercase py-4">Amount Paid</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                    <td className="text-xs text-[#8c8c91]">{formatDate(p.payment_date)}</td>
                    <td>
                      <div className="font-semibold text-white text-sm">{p.customer_name}</div>
                      <div className="text-[10px] text-[#65656b] mt-0.5">Order ID: {p.order_id.slice(0,8)}</div>
                    </td>
                    <td><Badge variant="neutral">{p.payment_method}</Badge></td>
                    <td className="font-mono text-[11px] text-[#8c8c91]">{p.reference_number || 'N/A'}</td>
                    <td className="text-right font-bold text-emerald-400">{formatCurrency(p.amount)}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-20 text-[#65656b] text-sm italic">
                      No payments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Record Timber Payment"
        subtitle="Manage customer payments and balances"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Select Order" required>
             <div className="relative">
              <select 
                value={form.order_id} 
                onChange={e => setForm({...form, order_id: e.target.value})} 
                className="input-field appearance-none" 
                required
              >
                <option value="">Choose an order...</option>
                {orders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.customer_name} - {formatCurrency(o.total_amount - (o.paid_amount || 0))} remaining
                  </option>
                ))}
              </select>
            </div>
          </FormField>
          
          <FormRow>
            <FormField label="Amount Received (TZS)" required>
              <input 
                type="number" 
                value={form.amount} 
                onChange={e => setForm({...form, amount: e.target.value})} 
                className="input-field" 
                placeholder="0" 
                required 
              />
            </FormField>
            <FormField label="Payment Method">
              <select 
                value={form.payment_method} 
                onChange={e => setForm({...form, payment_method: e.target.value})} 
                className="input-field appearance-none"
              >
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="MPESA">M-Pesa</option>
                <option value="TIGO_PESA">Tigo Pesa</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </FormField>
          </FormRow>

          <FormField label="Reference Number (Optional)">
            <input 
              type="text" 
              value={form.reference_number || ''} 
              onChange={e => setForm({...form, reference_number: e.target.value})} 
              className="input-field font-mono" 
              placeholder="e.g. TXN12345678" 
            />
          </FormField>

          <FormField label="Payment Date">
            <input 
              type="date" 
              value={form.payment_date} 
              onChange={e => setForm({...form, payment_date: e.target.value})} 
              className="input-field" 
              required 
            />
          </FormField>

          <FormActions onCancel={() => setShowModal(false)} submitLabel="Record Payment" loading={saving} />
        </form>
      </Modal>
    </div>
  );
}

