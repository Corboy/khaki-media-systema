import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, Loader2, X } from 'lucide-react';
import { Card, PageHeader } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatDate, formatCurrency } from '../../utils';
import { getStudioProjects, createStudioProject, getStudioClients } from '../../services/studioService';
import type { StudioProject, StudioClient, StudioServiceCategory } from '../../types';

export default function StudioProjects() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [clients, setClients] = useState<StudioClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    client_id: '',
    service_category: 'Audio Production' as StudioServiceCategory,
    deadline: '',
    total_amount: '',
    paid_amount: '0',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsData, clientsData] = await Promise.all([
        getStudioProjects(),
        getStudioClients(),
      ]);

      setProjects(projectsData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error fetching studio data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id) return;
    
    setIsSubmitting(true);
    try {
      const total = parseFloat(formData.total_amount);
      const paid = parseFloat(formData.paid_amount);

      await createStudioProject({
        title: formData.title,
        client_id: formData.client_id,
        service_category: formData.service_category,
        deadline: formData.deadline || undefined,
        total_amount: total,
        paid_amount: paid,
        status: 'PENDING',
        payment_status: paid === 0 ? 'UNPAID' : (paid >= total ? 'PAID' : 'PARTIAL'),
        selected_services: [] // Default empty
      });

      setIsModalOpen(false);
      setFormData({ 
        title: '', 
        client_id: '', 
        service_category: 'Audio Production', 
        deadline: '', 
        total_amount: '', 
        paid_amount: '0' 
      });
      fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create project';
      console.error('Error creating project:', err);
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.client_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Studio Projects"
        subtitle={`${projects.length} total projects`}
        action={
          <button onClick={() => setIsModalOpen(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> New Project
          </button>
        }
      />

      <div className="flex gap-3 flex-col sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
          <input
            type="text"
            placeholder="Search projects or clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <button className="btn-ghost flex items-center gap-2 text-sm">
          <Filter size={14} /> Filter
        </button>
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Project</th>
                  <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Client</th>
                  <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Category</th>
                  <th className="text-left hidden xl:table-cell font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Deadline</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Status</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Payment</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map((p) => (
                  <tr key={p.id} className="cursor-pointer group hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                    <td>
                      <div className="font-semibold text-white">{p.title}</div>
                      <div className="text-[10px] text-[#65656b] mt-1">{formatCurrency(p.total_amount || 0)}</div>
                    </td>
                    <td className="hidden sm:table-cell text-[#8c8c91]">{p.client_name}</td>
                    <td className="hidden md:table-cell">
                      <span className="badge badge-neutral">{p.service_category}</span>
                    </td>
                    <td className="hidden xl:table-cell text-[#8c8c91] text-sm">
                      {p.deadline ? formatDate(p.deadline) : 'No deadline'}
                    </td>
                    <td><Badge variant={getStatusVariant(p.status)}>{p.status.replace('_', ' ')}</Badge></td>
                    <td>
                      <Badge variant={getStatusVariant(p.payment_status)}>
                        {p.payment_status}
                      </Badge>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="text-center py-20 text-[#65656b] italic">
                      No studio projects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* New Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm shadow-2xl">
          <div className="w-full max-w-xl premium-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">New Studio Project</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#65656b] hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Project Title</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    placeholder="e.g. Master Mix - DJ Z"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Assign Client</label>
                  <select
                    required
                    className="input-field appearance-none"
                    value={formData.client_id}
                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                  >
                    <option value="">Select a client</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Category</label>
                  <select
                    className="input-field appearance-none"
                    value={formData.service_category}
                    onChange={(e) => setFormData({ ...formData, service_category: e.target.value as StudioServiceCategory })}
                  >
                    <option value="Audio Production">Audio Production</option>
                    <option value="Video Production">Video Production</option>
                    <option value="Photography">Photography</option>
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Livestreaming">Livestreaming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Total Amount (TSH)</label>
                  <input
                    type="number"
                    required
                    className="input-field"
                    placeholder="250,000"
                    value={formData.total_amount}
                    onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Paid Amount (TSH)</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="0"
                    value={formData.paid_amount}
                    onChange={(e) => setFormData({ ...formData, paid_amount: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Project Deadline</label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-ghost flex-1 h-11">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gold flex-1 h-11 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

