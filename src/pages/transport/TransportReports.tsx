import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Loader2 } from 'lucide-react';
import { PageHeader, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils';
import { getTransportDailyReports, createTransportDailyReport, getTransportVehicles, getTransportDrivers } from '../../services/transportService';
import type { DailyReport, TransportVehicle, TransportDriver, CreateDailyReport } from '../../types';
import Modal, { FormField, FormRow, FormActions } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { canEditRecord } from '../../utils/permissions';
import { Pencil, Trash2, MoreVertical } from 'lucide-react';
import { deleteTransportDailyReport, updateTransportDailyReport } from '../../services/transportService';

const EMPTY_FORM: Omit<CreateDailyReport, 'income'> & { income: string } = {
  vehicle_id: '',
  driver_id: '',
  route: '',
  income: '',
  notes: '',
  status: 'PENDING',
  report_date: ''
};

export default function TransportReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [vehicles, setVehicles] = useState<TransportVehicle[]>([]);
  const [drivers, setDrivers] = useState<TransportDriver[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [editReport, setEditReport] = useState<DailyReport | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [reportsData, vehiclesData, driversData] = await Promise.all([
        getTransportDailyReports(),
        getTransportVehicles(),
        getTransportDrivers()
      ]);

      setReports(reportsData);
      setVehicles(vehiclesData);
      setDrivers(driversData);
    } catch (err) {
      console.error('Error fetching transport reports data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const filtered = reports.filter(
    (r: DailyReport) =>
      r.vehicle_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.driver_name?.toLowerCase().includes(search.toLowerCase())
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTotal = reports
    .filter((r: DailyReport) => r.report_date === todayStr)
    .reduce((sum: number, r: DailyReport) => sum + r.income, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (!form.vehicle_id || !form.driver_id) throw new Error('Vehicle and Driver are required');

      const payload = {
        ...form,
        income: parseFloat(form.income) || 0,
        report_date: editReport ? editReport.report_date : (form.report_date || todayStr)
      } as CreateDailyReport;

      if (editReport) {
        await updateTransportDailyReport(editReport.id, payload);
      } else {
        await createTransportDailyReport(payload);
      }
      
      await fetchData();
      setShowModal(false);
      setEditReport(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error saving report';
      console.error('Error saving report:', err);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (r: DailyReport) => {
    setEditReport(r);
    setForm({
      vehicle_id: r.vehicle_id,
      driver_id: r.driver_id,
      route: r.route,
      income: r.income.toString(),
      notes: r.notes || '',
      status: r.status,
      report_date: r.report_date
    });
    setShowModal(true);
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await deleteTransportDailyReport(id);
      setReports(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert('Failed to delete report');
    }
    setOpenMenuId(null);
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Daily Reports & Income"
        subtitle="Vehicle-by-vehicle daily income tracking"
        action={
          <button onClick={() => setShowModal(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> Submit Report
          </button>
        }
      />

      {/* Today summary */}
      <div className="p-5 rounded-2xl shadow-xl shadow-black/40" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(201,152,42,0.08))', border: '1px solid rgba(16,185,129,0.2)' }}>
        <div className="text-[10px] text-[#8c8c91] uppercase tracking-[0.2em] font-bold mb-1">Today's Total Income</div>
        <div className="text-3xl font-bold text-white tracking-tight">{formatCurrency(todayTotal)}</div>
        <div className="text-xs text-[#65656b] mt-1 font-medium flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          From {reports.filter((r) => r.report_date === todayStr).length} operational vehicles
        </div>
      </div>

      <div className="relative max-w-sm">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b] pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="text"
          placeholder="Search by vehicle or driver..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
              <Loader2 className="animate-spin text-[#c9982a]" size={30} />
              <span>Loading daily reports...</span>
            </div>
          ) : (
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Date</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Vehicle</th>
                  <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Driver</th>
                  <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Route</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Income</th>
                  <th className="text-left hidden lg:table-cell font-semibold text-[#8c8c91] text-xs uppercase py-4">Notes</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase py-4">Status</th>
                  <th className="py-4"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5 transition-colors group">
                    <td className="text-[#8c8c91] text-[11px] whitespace-nowrap">{formatDate(r.report_date)}</td>
                    <td className="font-medium text-white text-xs">{r.vehicle_name}</td>
                    <td className="hidden sm:table-cell text-[#8c8c91] text-xs">{r.driver_name}</td>
                    <td className="hidden md:table-cell text-[#8c8c91] text-xs">{r.route}</td>
                    <td className="text-white font-bold">{formatCurrency(r.income)}</td>
                    <td className="hidden lg:table-cell text-[11px]">
                      {r.notes ? (
                        <span className="text-amber-400 group-hover:text-amber-300 transition-colors uppercase tracking-tight">{r.notes}</span>
                      ) : <span className="text-[#3d3d42]">No incidents</span>}
                    </td>
                    <td><Badge variant={getStatusVariant(r.status)}>{r.status}</Badge></td>
                    <td className="relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === r.id ? null : r.id)}
                        className="text-[#3d3d42] hover:text-white transition-colors"
                      >
                        <MoreVertical size={15} />
                      </button>
                      {openMenuId === r.id && (
                        <div className="absolute right-0 top-7 z-20 bg-[#1c1c1f] border border-[rgba(201,152,42,0.15)] rounded-xl shadow-2xl overflow-hidden min-w-[130px]">
                          {canEditRecord(r.created_at, user?.role) ? (
                            <>
                              <button
                                onClick={() => openEdit(r)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#d1d1d6] hover:bg-[rgba(201,152,42,0.08)] transition-colors"
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button
                                onClick={() => handleDelete(r.id)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                              >
                                <Trash2 size={13} /> Delete
                              </button>
                            </>
                          ) : (
                            <div className="px-4 py-3 text-[10px] text-[#65656b] italic whitespace-normal leading-tight">
                              Locked (5h limit).
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-[#65656b] text-sm italic">
                      No reports found found for the current search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* New Report Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Submit Daily Report"
        subtitle="Record daily income and route activity"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormRow>
            <FormField label="Assign Vehicle" required>
              <select
                value={form.vehicle_id}
                onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                className="input-field appearance-none"
                required
              >
                <option value="">Select vehicle</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.plate_number})</option>)}
              </select>
            </FormField>
            <FormField label="Assigned Driver" required>
              <select
                value={form.driver_id}
                onChange={(e) => setForm({ ...form, driver_id: e.target.value })}
                className="input-field appearance-none"
                required
              >
                <option value="">Select driver</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </FormField>
          </FormRow>
          
          <FormRow>
            <FormField label="Route Name / Area" required>
              <input
                type="text"
                value={form.route}
                onChange={(e) => setForm({ ...form, route: e.target.value })}
                className="input-field"
                placeholder="e.g. Kariakoo - Temeke"
                required
              />
            </FormField>
            <FormField label="Daily Income (TZS)" required>
              <input
                type="number"
                value={form.income}
                onChange={(e) => setForm({ ...form, income: e.target.value })}
                className="input-field"
                placeholder="0"
                required
              />
            </FormField>
          </FormRow>

          <FormField label="Operational Notes / Incidents">
            <textarea
              value={form.notes || ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field min-h-[100px] resize-none"
              placeholder="Record breakdowns, police checks, fuel stops, or other incidents..."
            />
          </FormField>

          <FormActions
            onCancel={() => { setShowModal(false); setEditReport(null); setForm(EMPTY_FORM); }}
            submitLabel={editReport ? 'Update Report' : 'Submit Daily Report'}
            loading={saving}
          />
        </form>
      </Modal>
    </div>
  );
}

