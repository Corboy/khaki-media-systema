import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Calendar, Clock, Users, Loader2, X, Pencil, Trash2, MoreVertical } from 'lucide-react';
import { PageHeader } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatDate, formatTime } from '../../utils';
import { getStudioBookings, createStudioBooking, getStudioClients } from '../../services/studioService';
import type { StudioBooking, StudioClient, CreateStudioBooking } from '../../types';

export default function StudioBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<StudioBooking[]>([]);
  const [clients, setClients] = useState<StudioClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editBooking, setEditBooking] = useState<StudioBooking | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<CreateStudioBooking, 'status'>>({
    client_id: '',
    booking_date: '',
    booking_time: '',
    booking_type: 'Recording Session',
    assigned_team: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsData, clientsData] = await Promise.all([
        getStudioBookings(),
        getStudioClients(),
      ]);

      setBookings(bookingsData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      // In a real app, we'd show a toast here
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id) return;
    
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        status: editBooking ? editBooking.status : 'CONFIRMED',
      } as CreateStudioBooking;

      if (editBooking) {
        await updateStudioBooking(editBooking.id, payload);
      } else {
        await createStudioBooking(payload);
      }

      setIsModalOpen(false);
      setEditBooking(null);
      setFormData({ 
        client_id: '', 
        booking_date: '', 
        booking_time: '', 
        booking_type: 'Recording Session', 
        assigned_team: '' 
      });
      fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save booking';
      console.error('Error saving booking:', err);
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEdit = (b: StudioBooking) => {
    setEditBooking(b);
    setFormData({
      client_id: b.client_id,
      booking_date: b.booking_date,
      booking_time: b.booking_time,
      booking_type: b.booking_type || 'Recording Session',
      assigned_team: b.assigned_team || '',
    });
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    try {
      await deleteStudioBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      alert('Failed to delete booking');
    }
    setOpenMenuId(null);
  };


  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Studio Bookings"
        subtitle="Manage session scheduling and team assignments"
        action={
          <button onClick={() => setIsModalOpen(true)} className="btn-gold flex items-center gap-2">
            <Plus size={15} /> New Booking
          </button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20 text-[#65656b]">
          <Loader2 className="animate-spin" size={30} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {bookings.length > 0 ? bookings.map((b) => (
            <div key={b.id} className="premium-card p-5 group transition-all hover:bg-[rgba(255,255,255,0.02)]">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-white">{b.client_name}</div>
                  <div className="text-xs text-[#c9982a] mt-0.5">{b.booking_type}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusVariant(b.status)}>{b.status}</Badge>
                  <div className="relative">
                    <button 
                      onClick={() => setOpenMenuId(openMenuId === b.id ? null : b.id)}
                      className="text-[#3d3d42] hover:text-white transition-colors"
                    >
                      <MoreVertical size={15} />
                    </button>
                    {openMenuId === b.id && (
                      <div className="absolute right-0 top-7 z-20 bg-[#1c1c1f] border border-[rgba(201,152,42,0.15)] rounded-xl shadow-2xl overflow-hidden min-w-[130px]">
                        {canEditRecord(b.created_at, user?.role) ? (
                          <>
                            <button
                              onClick={() => openEdit(b)}
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#d1d1d6] hover:bg-[rgba(201,152,42,0.08)] transition-colors"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(b.id)}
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
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="flex items-center gap-2 text-xs text-[#65656b]">
                  <Calendar size={13} className="text-[#c9982a]" />
                  {formatDate(b.booking_date)}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#65656b]">
                  <Clock size={13} className="text-[#c9982a]" />
                  {formatTime(b.booking_time)}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#65656b] truncate">
                  <Users size={13} className="text-[#c9982a]" />
                  {b.assigned_team || 'Unassigned'}
                </div>
              </div>
            </div>
          )) : (
            <div className="lg:col-span-2 text-center py-20 text-[#65656b] italic">
              No bookings scheduled. Click "New Booking" to get started.
            </div>
          )}
        </div>
      )}

      {/* New Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm shadow-2xl">
          <div className="w-full max-w-lg premium-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">{editBooking ? 'Edit Booking' : 'New session Booking'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-[#65656b] hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Client</label>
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
                <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Booking Type</label>
                <select
                  className="input-field appearance-none"
                  value={formData.booking_type}
                  onChange={(e) => setFormData({ ...formData, booking_type: e.target.value })}
                >
                  <option value="Recording Session">Recording Session</option>
                  <option value="Video Shoot">Video Shoot</option>
                  <option value="Photoshoot">Photoshoot</option>
                  <option value="Product Mixing">Product Mixing</option>
                  <option value="Rehearsal">Rehearsal</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Date</label>
                  <input
                    type="date"
                    required
                    className="input-field"
                    value={formData.booking_date}
                    onChange={(e) => setFormData({ ...formData, booking_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Time</label>
                  <input
                    type="time"
                    required
                    className="input-field"
                    value={formData.booking_time}
                    onChange={(e) => setFormData({ ...formData, booking_time: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8c8c91] uppercase mb-2">Assigned Team / Engineer</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Master Engineer Mike"
                  value={formData.assigned_team}
                  onChange={(e) => setFormData({ ...formData, assigned_team: e.target.value })}
                />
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
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Calendar size={16} />}
                  {editBooking ? 'Update Booking' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

