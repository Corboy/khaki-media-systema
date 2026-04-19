import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Loader2, CreditCard } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/Cards';

import { formatCurrency, formatDate } from '../../utils';
import { getStudioPayments, createStudioPayment, getStudioProjects, updateStudioProject } from '../../services/studioService';
import type { StudioPayment, StudioProject } from '../../types';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';

export default function StudioPayments() {
  const [payments, setPayments] = useState<StudioPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    project_id: '',
    amount: '',
    payment_method: 'BANK_TRANSFER',
    reference_number: '',
    payment_date: new Date().toISOString().split('T')[0]
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [paymentsData, projectsData] = await Promise.all([
        getStudioPayments(),
        getStudioProjects(),
      ]);

      setPayments(paymentsData);
      // Only show projects that are not completed for recording payments
      setProjects(projectsData.filter(p => p.status !== 'COMPLETED'));
    } catch (err) {
      console.error('Error fetching studio payments:', err);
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
      if (isNaN(amount) || amount <= 0) throw new Error('Invalid amount');

      await createStudioPayment({
        project_id: form.project_id,
        amount,
        payment_method: form.payment_method,
        reference_number: form.reference_number,
        payment_date: form.payment_date
      });

      // Update project paid_amount logic
      const selectedProj = projects.find(p => p.id === form.project_id);
      if (selectedProj) {
        const newPaid = (selectedProj.paid_amount || 0) + amount;
        await updateStudioProject(form.project_id, { 
          paid_amount: newPaid,
          payment_status: newPaid >= (selectedProj.total_amount || 0) ? 'PAID' : (newPaid > 0 ? 'PARTIAL' : 'UNPAID')
        });
      }

      await fetchData();
      setShowModal(false);
      setForm({ 
        project_id: '', 
        amount: '', 
        payment_method: 'BANK_TRANSFER', 
        reference_number: '', 
        payment_date: new Date().toISOString().split('T')[0] 
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error recording payment';
      console.error('Error recording payment:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = payments.filter(p => 
    p.project_title?.toLowerCase().includes(search.toLowerCase()) ||
    p.client_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Studio Payments"
        subtitle="Manage recording and production service collections"
        action={
          <button onClick={() => setShowModal(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Payment
          </button>
        }
      />

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by project or client..."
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
                  <th className="text-left py-4">Date</th>
                  <th className="text-left py-4">Project / Client</th>
                  <th className="text-left py-4">Method</th>
                  <th className="text-left py-4 font-mono">Ref No.</th>
                  <th className="text-left text-right py-4">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="text-xs text-[#8c8c91]">{formatDate(p.payment_date)}</td>
                    <td>
                      <div className="font-semibold text-white">{p.project_title}</div>
                      <div className="text-[10px] text-[#c9982a]">{p.client_name}</div>
                    </td>
                    <td>
                       <div className="flex items-center gap-1.5">
                        <CreditCard size={12} className="text-[#65656b]" />
                        <span className="text-xs text-[#d1d1d6]">{p.payment_method.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="font-mono text-[10px] text-[#65656b]">{p.reference_number || 'N/A'}</td>
                    <td className="text-right font-bold text-white">{formatCurrency(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-[#65656b] italic">No studio payments recorded yet.</div>
            )}
          </div>
        )}
      </Card>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Record Studio Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Assign to Project" required>
            <select value={form.project_id} onChange={e => setForm({...form, project_id: e.target.value})} className="input-field appearance-none" required>
              <option value="">Select a project...</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.client_name}) - Remaining: {formatCurrency((p.total_amount || 0) - (p.paid_amount || 0))}
                </option>
              ))}
            </select>
          </FormField>
          
          <FormRow>
            <FormField label="Payment Amount (TZS)" required>
              <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="input-field text-white font-bold" placeholder="0" required />
            </FormField>
            <FormField label="Method">
              <select value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className="input-field appearance-none">
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
                <option value="MPESA">M-Pesa</option>
                <option value="TIGO_PESA">Tigo Pesa</option>
              </select>
            </FormField>
          </FormRow>

          <FormField label="Transaction Reference (Optional)">
            <input type="text" value={form.reference_number} onChange={e => setForm({...form, reference_number: e.target.value})} className="input-field font-mono" placeholder="e.g. SELCOM-987654" />
          </FormField>

          <FormField label="Date of Payment">
            <input type="date" value={form.payment_date} onChange={e => setForm({...form, payment_date: e.target.value})} className="input-field" required />
          </FormField>

          <FormActions onCancel={() => setShowModal(false)} submitLabel="Save Payment Record" loading={saving} />
        </form>
      </Modal>
    </div>
  );
}

