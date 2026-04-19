import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Truck, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/ui/Cards';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { getTransportVehicles, createTransportVehicle, updateTransportVehicle, deleteTransportVehicle } from '../../services/transportService';
import type { TransportVehicle, CreateTransportVehicle, VehicleStatus } from '../../types';

const EMPTY_FORM: CreateTransportVehicle = { name: '', plate_number: '', type: 'Lorry', status: 'ACTIVE' };

export default function TransportVehicles() {
  const [vehicles, setVehicles] = useState<TransportVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState<TransportVehicle | null>(null);
  const [form, setForm] = useState<CreateTransportVehicle>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTransportVehicles();
      setVehicles(data);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchVehicles();
     
  }, [fetchVehicles]);

  const filtered = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.plate_number.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editVehicle) {
        await updateTransportVehicle(editVehicle.id, form);
      } else {
        await createTransportVehicle(form);
      }
      await fetchVehicles();
      setShowModal(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving vehicle';
      console.error('Error saving vehicle:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This may affect daily reports for this vehicle.')) return;
    try {
      await deleteTransportVehicle(id);
      setVehicles(prev => prev.filter(v => v.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error deleting vehicle';
      alert(message);
    }
  };

  const openAdd = () => {
    setEditVehicle(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (v: TransportVehicle) => {
    setEditVehicle(v);
    setForm({ 
      name: v.name, 
      plate_number: v.plate_number, 
      type: v.type, 
      status: v.status 
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Vehicles & Fleet"
        subtitle={`${vehicles.length} vehicles registered`}
        action={
          <button onClick={openAdd} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Vehicle
          </button>
        }
      />

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by name or plate..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          <span>Loading vehicles...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((v) => (
            <div key={v.id} className="premium-card p-5 group hover:border-[rgba(201,152,42,0.3)] transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[rgba(201,152,42,0.1)] flex items-center justify-center text-[#c9982a] border border-[rgba(201,152,42,0.15)]">
                    <Truck size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-white">{v.name}</div>
                    <div className="text-xs text-[#c9982a] font-mono tracking-wider mt-0.5 uppercase">{v.plate_number}</div>
                  </div>
                </div>
                <Badge variant={getStatusVariant(v.status)}>{v.status}</Badge>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-[rgba(255,255,255,0.04)]">
                <div className="text-xs text-[#65656b] capitalize font-medium">{v.type}</div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => openEdit(v)}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-[#d1d1d6] hover:text-white transition-colors"
                    title="Edit vehicle"
                  >
                    <Pencil size={14} />
                  </button>
                  <button 
                    onClick={() => handleDelete(v.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                    title="Delete vehicle"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-[#65656b] text-sm italic">
              No vehicles found.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
        subtitle="Manage transport fleet details"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Vehicle Name" required>
            <input 
              type="text" 
              value={form.name} 
              onChange={e => setForm({...form, name: e.target.value})} 
              className="input-field" 
              placeholder="e.g. Scania Lorry" 
              required 
            />
          </FormField>
          <FormField label="Plate Number" required>
            <input 
              type="text" 
              value={form.plate_number} 
              onChange={e => setForm({...form, plate_number: e.target.value})} 
              className="input-field font-mono uppercase" 
              placeholder="T 123 ABC" 
              required 
            />
          </FormField>
          <FormRow>
            <FormField label="Vehicle Type">
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="input-field appearance-none">
                <option value="Lorry">Lorry</option>
                <option value="Pickup">Pickup</option>
                <option value="Canter">Canter</option>
                <option value="Tractor">Tractor</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value as VehicleStatus})} className="input-field appearance-none">
                <option value="ACTIVE">ACTIVE</option>
                <option value="IN_SERVICE">In Service</option>
                <option value="REPAIR">Repair</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </FormField>
          </FormRow>
          <FormActions onCancel={() => setShowModal(false)} submitLabel={editVehicle ? 'Update Vehicle' : 'Register Vehicle'} loading={saving} />
        </form>
      </Modal>
    </div>
  );
}

