import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Phone, MessageSquare, MoreVertical, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/ui/Cards';
import { getInitials } from '../../utils';
import { getStudioClients, createStudioClient } from '../../services/studioService';
import type { StudioClient, CreateStudioClient } from '../../types';
import Modal, { FormField, FormActions } from '../../components/ui/Modal';

const COLORS = ['#c9982a', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

export default function StudioClients() {
  const [clients, setClients] = useState<StudioClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateStudioClient>({ name: '', phone: '', notes: '' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudioClients();
      setClients(data);
    } catch (err) {
      console.error('Error fetching studio clients:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const filtered = clients.filter((c: StudioClient) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createStudioClient(form);
      await fetchData();
      setShowModal(false);
      setForm({ name: '', phone: '', notes: '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving client';
      console.error('Error saving client:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Studio Clients"
        subtitle={`${clients.length} clients registered`}
        action={
          <button onClick={() => setShowModal(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Add Client
          </button>
        }
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
        <input
          type="text"
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin" size={30} />
          <span>Loading clients...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((client: StudioClient, i: number) => {
            const color = COLORS[i % COLORS.length];
            return (
              <div key={client.id} className="premium-card p-5 group cursor-pointer hover:border-[rgba(201,152,42,0.3)] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
                    >
                      {getInitials(client.name)}
                    </div>
                    <div>
                      <div className="font-semibold text-white text-sm">{client.name}</div>
                      <div className="text-xs text-[#65656b] flex items-center gap-1 mt-0.5">
                        <Phone size={10} /> {client.phone}
                      </div>
                    </div>
                  </div>
                  <button className="text-[#3d3d42] hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                    <MoreVertical size={16} />
                  </button>
                </div>

                {client.notes && (
                  <p className="text-xs text-[#65656b] mb-4 leading-relaxed line-clamp-2">
                    {client.notes}
                  </p>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-[rgba(255,255,255,0.04)]">
                  <div className="text-xs text-[#65656b]">
                    <span className="font-semibold text-white">{client.project_count || 0}</span>{' '}
                    projects
                  </div>
                  <button className="flex items-center gap-1.5 text-xs text-[#c9982a] hover:text-[#f0c84a] transition-colors">
                    <MessageSquare size={12} /> Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Client Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add New Studio Client"
        subtitle="Register a new client in the database"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Full Name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="e.g. Jua Kali Productions"
              required
            />
          </FormField>
          <FormField label="Phone Number" required>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="+255..."
              required
            />
          </FormField>
          <FormField label="Notes">
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field min-h-[100px] resize-none"
              placeholder="Add any specific preferences or info here..."
            />
          </FormField>

          <FormActions
            onCancel={() => setShowModal(false)}
            submitLabel="Register Client"
            loading={saving}
          />
        </form>
      </Modal>
    </div>
  );
}

