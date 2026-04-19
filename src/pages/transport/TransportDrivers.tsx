import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, User, Phone, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/ui/Cards';
import Modal, { FormField, FormActions } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { getTransportDrivers, createTransportDriver, updateTransportDriver, deleteTransportDriver } from '../../services/transportService';
import type { TransportDriver, CreateTransportDriver, DriverStatus } from '../../types';

const EMPTY_FORM: CreateTransportDriver = { 
  name: '', 
  phone: '', 
  license_number: '', 
  status: 'ACTIVE' 
};

export default function TransportDrivers() {
  const [drivers, setDrivers] = useState<TransportDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editDriver, setEditDriver] = useState<TransportDriver | null>(null);
  const [form, setForm] = useState<CreateTransportDriver>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTransportDrivers();
      setDrivers(data);
    } catch (err) {
      console.error('Error fetching drivers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDrivers();
     
  }, [fetchDrivers]);

  const filtered = drivers.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.phone || '').includes(search)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editDriver) {
        await updateTransportDriver(editDriver.id, form);
      } else {
        await createTransportDriver(form);
      }
      await fetchDrivers();
      setShowModal(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving driver';
      console.error('Error saving driver:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this driver?')) return;
    try {
      await deleteTransportDriver(id);
      setDrivers(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting driver';
      alert(message);
    }
  };

  const openAdd = () => {
    setEditDriver(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (d: TransportDriver) => {
    setEditDriver(d);
    setForm({ 
      name: d.name, 
      phone: d.phone, 
      license_number: d.license_number || '', 
      status: d.status 
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Drivers"
        subtitle={`${drivers.length} drivers registered`}
        action={
          <button onClick={openAdd} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Driver
          </button>
        }
      />

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          <span>Loading drivers...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="premium-card p-5 group hover:border-[rgba(201,152,42,0.3)] transition-all">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[rgba(201,152,42,0.1)] flex items-center justify-center text-[#c9982a] border border-[rgba(201,152,42,0.15)] shadow-lg shadow-black/20">
                  <User size={24} />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">{d.name}</div>
                  <Badge variant={getStatusVariant(d.status)} className="mt-1">{d.status}</Badge>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-[#8c8c91]">
                  <Phone size={12} className="text-[#c9982a]" />
                  {d.phone}
                </div>
                <div className="text-[10px] text-[#65656b] uppercase tracking-wider font-mono">License: {d.license_number || 'N/A'}</div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[rgba(255,255,255,0.04)]">
                <button 
                  onClick={() => openEdit(d)}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-[#d1d1d6] hover:text-white transition-colors"
                  title="Edit driver"
                >
                  <Pencil size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(d.id)}
                  className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                  title="Delete driver"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-[#65656b] text-sm italic">
              No drivers found.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editDriver ? 'Edit Driver' : 'Register Driver'}
        subtitle="Manage fleet driver information"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Full Name" required>
            <input 
              type="text" 
              value={form.name} 
              onChange={e => setForm({...form, name: e.target.value})} 
              className="input-field" 
              placeholder="Driver name" 
              required 
            />
          </FormField>
          <FormField label="Phone Number" required>
            <input 
              type="tel" 
              value={form.phone} 
              onChange={e => setForm({...form, phone: e.target.value})} 
              className="input-field" 
              placeholder="+255..." 
              required 
            />
          </FormField>
          <FormField label="Driving License Number">
            <input 
              type="text" 
              value={form.license_number || ''} 
              onChange={e => setForm({...form, license_number: e.target.value})} 
              className="input-field uppercase font-mono" 
              placeholder="ABC123XYZ" 
            />
          </FormField>
          <FormField label="Status">
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value as DriverStatus})} className="input-field appearance-none">
              <option value="ACTIVE">ACTIVE</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </FormField>
          <FormActions onCancel={() => setShowModal(false)} submitLabel={editDriver ? 'Update Driver' : 'Register Driver'} loading={saving} />
        </form>
      </Modal>
    </div>
  );
}

