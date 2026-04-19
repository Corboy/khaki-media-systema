import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Phone, MapPin, MessageSquare, MoreVertical, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/ui/Cards';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';
import { getInitials } from '../../utils';
import { getTimberCustomers, createTimberCustomer, updateTimberCustomer, deleteTimberCustomer } from '../../services/timberService';
import type { TimberCustomer, CreateTimberCustomer } from '../../types';

const COLORS = ['#3b82f6', '#c9982a', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];
const EMPTY_FORM: CreateTimberCustomer = { name: '', phone: '', location: '', notes: '' };

export default function TimberCustomers() {
  const [customers, setCustomers] = useState<TimberCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState<TimberCustomer | null>(null);
  const [form, setForm] = useState<CreateTimberCustomer>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTimberCustomers();
      setCustomers(data);
    } catch (err) {
      console.error('Error fetching timber customers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCustomers();
     
  }, [fetchCustomers]);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.location?.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditCustomer(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (c: TimberCustomer) => {
    setEditCustomer(c);
    setForm({ 
      name: c.name, 
      phone: c.phone || '', 
      location: c.location || '', 
      notes: c.notes || '' 
    });
    setShowModal(true);
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      await deleteTimberCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting customer';
      alert(message);
    }
    setOpenMenuId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editCustomer) {
        await updateTimberCustomer(editCustomer.id, form);
      } else {
        await createTimberCustomer(form);
      }
      await fetchCustomers();
      setShowModal(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving customer';
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Timber Customers"
        subtitle={`${customers.length} registered customers`}
        action={
          <button onClick={openAdd} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Customer
          </button>
        }
      />

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by name, phone, location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin" size={30} />
          <span>Loading customers from Supabase...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((customer, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <div key={customer.id} className="premium-card p-5 group relative hover:border-[rgba(201,152,42,0.3)] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
                    >
                      {getInitials(customer.name)}
                    </div>
                    <div>
                      <div className="font-semibold text-white text-sm">{customer.name}</div>
                      <div className="text-xs text-[#65656b] flex items-center gap-1 mt-0.5">
                        <Phone size={10} /> {customer.phone || 'No phone'}
                      </div>
                    </div>
                  </div>

                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === customer.id ? null : customer.id)}
                      className="text-[#3d3d42] hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5"
                    >
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === customer.id && (
                      <div className="absolute right-0 top-8 z-20 bg-[#1c1c1f] border border-[rgba(201,152,42,0.15)] rounded-xl shadow-2xl overflow-hidden min-w-[140px]">
                        <button
                          onClick={() => openEdit(customer)}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#d1d1d6] hover:bg-[rgba(201,152,42,0.08)] hover:text-white transition-colors"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#65656b] mb-3 text-wrap break-words">
                  <MapPin size={11} className="text-[#c9982a]" />
                  {customer.location || 'No location set'}
                </div>

                {customer.notes && (
                  <p className="text-xs text-[#65656b] mb-4 leading-relaxed line-clamp-2 italic">
                    "{customer.notes}"
                  </p>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-[rgba(255,255,255,0.04)]">
                   <div className="text-xs text-[#65656b]">
                    Registered: {new Date(customer.created_at).toLocaleDateString()}
                  </div>
                  <button className="flex items-center gap-1.5 text-xs text-[#c9982a] hover:text-[#f0c84a] transition-colors">
                    <MessageSquare size={12} /> Contact
                  </button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-[#65656b] text-sm italic">
              No customers found.
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editCustomer ? 'Edit Customer' : 'Add New Customer'}
        subtitle="Timber business customer details"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormRow>
            <FormField label="Full Name / Company" required>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="input-field"
                placeholder="Customer name"
                required
              />
            </FormField>
            <FormField label="Phone Number">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="input-field"
                placeholder="+255 7XX XXX XXX"
              />
            </FormField>
          </FormRow>

          <FormField label="Location / Area">
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="input-field"
              placeholder="e.g. Kariakoo, Dar es Salaam"
            />
          </FormField>

          <FormField label="Notes (optional)">
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="input-field min-h-[80px] resize-none"
              placeholder="Any notes about this customer..."
            />
          </FormField>

          <FormActions
            onCancel={() => setShowModal(false)}
            submitLabel={editCustomer ? 'Update Customer' : 'Add Customer'}
            loading={saving}
          />
        </form>
      </Modal>

      {openMenuId && (
        <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
      )}
    </div>
  );
}

