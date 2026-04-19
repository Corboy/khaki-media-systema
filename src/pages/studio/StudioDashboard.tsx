import React, { useState, useEffect, useCallback } from 'react';
import { Mic2, Users, FolderOpen, Calendar, DollarSign, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils';
import { getStudioStats, getStudioProjects } from '../../services/studioService';
import type { StudioProject } from '../../types';

export default function StudioDashboard() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [stats, setStats] = useState({
    activeProjects: 0,
    totalClients: 0,
    weeklyBookings: 0,
    monthlyRevenue: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, projectsData] = await Promise.all([
        getStudioStats(),
        getStudioProjects()
      ]);
      setStats(statsData);
      setProjects(projectsData.slice(0, 5));
    } catch (err) {
      console.error('Error fetching studio dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const STAT_CARDS = [
    { title: 'Active Projects', value: stats.activeProjects, icon: FolderOpen, accent: '#c9982a', subtitle: 'Work in progress' },
    { title: 'Total Clients', value: stats.totalClients, icon: Users, accent: '#8b5cf6', subtitle: 'Onboarded entities' },
    { title: 'Bookings (Week)', value: stats.weeklyBookings, icon: Calendar, accent: '#3b82f6', subtitle: 'Scheduled sessions' },
    { title: 'Revenue (Month)', value: formatCurrency(stats.monthlyRevenue), icon: DollarSign, accent: '#10b981', subtitle: 'MTD Earnings' },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-black/20" style={{ background: 'rgba(201,152,42,0.15)', border: '1px solid rgba(201,152,42,0.3)' }}>
            <Mic2 size={20} style={{ color: '#c9982a' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Khaki Studio</h2>
            <p className="text-[10px] text-[#65656b] uppercase tracking-[0.2em] font-bold">Premier Media Production</p>
          </div>
        </div>
        <Link to="/studio/projects" className="btn-ghost text-xs flex items-center gap-2 group">
          Manage Projects <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          <span>Syncing studio operations...</span>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {STAT_CARDS.map((s) => <StatCard key={s.title} {...s} />)}
          </div>

          {/* Recent Projects Table */}
          <Card title="Recent Active Projects" headerAction={
            <Link to="/studio/projects" className="text-xs text-[#c9982a] hover:underline font-bold uppercase tracking-widest">View all</Link>
          }>
            <div className="overflow-x-auto mt-2">
              <table className="w-full table-premium">
                <thead>
                  <tr>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Project Title</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Client</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4 hidden md:table-cell">Category</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4 hidden lg:table-cell">Deadline</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="font-medium text-white py-4">{p.title}</td>
                      <td className="text-[#8c8c91] text-xs py-4">{p.client_name}</td>
                      <td className="hidden md:table-cell py-4">
                        <span className="badge badge-neutral text-[10px] uppercase tracking-tighter">{p.service_category}</span>
                      </td>
                      <td className="hidden lg:table-cell text-[#8c8c91] text-xs py-4">{p.deadline ? formatDate(p.deadline) : 'No date'}</td>
                      <td className="py-4"><Badge variant={getStatusVariant(p.status)}>{p.status.replace('_', ' ')}</Badge></td>
                    </tr>
                  ))}
                  {projects.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-20 text-[#65656b] italic text-sm">No recent projects found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

