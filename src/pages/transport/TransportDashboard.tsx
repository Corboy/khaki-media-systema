import React, { useState, useEffect, useCallback } from 'react';
import { Truck, Car, Users, FileText, DollarSign, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils';
import { getTransportStats, getTransportDailyReports } from '../../services/transportService';
import type { DailyReport } from '../../types';

export default function TransportDashboard() {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [stats, setStats] = useState({
    activeVehicles: 0,
    driversOnDuty: 0,
    todayIncome: 0,
    pendingReports: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, reportsData] = await Promise.all([
        getTransportStats(),
        getTransportDailyReports()
      ]);
      setStats(statsData);
      setReports(reportsData.slice(0, 5));
    } catch (err) {
      console.error('Error fetching transport dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const STAT_CARDS = [
    { title: 'Active Vehicles', value: stats.activeVehicles, icon: Car, accent: '#10b981', subtitle: 'Operational units' },
    { title: 'Drivers On Duty', value: stats.driversOnDuty, icon: Users, accent: '#3b82f6', subtitle: 'Assigned today' },
    { title: "Today's Income", value: formatCurrency(stats.todayIncome), icon: DollarSign, accent: '#c9982a', subtitle: 'Daily gross revenue' },
    { title: 'Pending Reports', value: stats.pendingReports, icon: FileText, accent: '#f59e0b', subtitle: 'Awaiting verification' },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-black/20" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
            <Truck size={20} style={{ color: '#10b981' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Transport Division</h2>
            <p className="text-[10px] text-[#65656b] uppercase tracking-[0.2em] font-bold">Logistics & Fleet Management</p>
          </div>
        </div>
        <Link to="/transport/reports" className="btn-ghost text-xs flex items-center gap-2 group">
          Daily Reports <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#10b981]" size={30} />
          <span>Syncing fleet operations...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {STAT_CARDS.map((s) => <StatCard key={s.title} {...s} />)}
          </div>

          <Card title="Latest Fleet Activity" headerAction={
            <Link to="/transport/reports" className="text-xs text-[#c9982a] hover:underline font-bold uppercase tracking-widest">View all</Link>
          }>
            <div className="overflow-x-auto mt-2">
              <table className="w-full table-premium">
                <thead>
                  <tr>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Vehicle</th>
                    <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Driver</th>
                    <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Route</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Income</th>
                    <th className="text-left hidden lg:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors">
                      <td className="font-medium text-white text-xs py-4">{r.vehicle_name}</td>
                      <td className="hidden sm:table-cell text-[#8c8c91] text-xs py-4">{r.driver_name}</td>
                      <td className="hidden md:table-cell text-[#8c8c91] text-xs py-4">{r.route}</td>
                      <td className="text-white font-semibold py-4">{formatCurrency(r.income)}</td>
                      <td className="py-4"><Badge variant={getStatusVariant(r.status)}>{r.status}</Badge></td>
                    </tr>
                  ))}
                  {reports.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-20 text-[#65656b] italic text-sm">No recent fleet activity recorded.</td>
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

