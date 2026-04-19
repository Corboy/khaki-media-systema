import React, { useState, useEffect, useCallback } from 'react';
import {
  Mic2,
  Layers,
  Truck,
  ArrowRight,
  DollarSign,
  Users,
  Activity,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency, timeAgo } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import { getExecutiveStats, getRecentActivities, type ExecutiveStats, type ActivityItem } from '../../services/dashboardService';

const MODULE_TYPE_ICONS: Record<string, React.ElementType> = {
  STUDIO: Mic2,
  TIMBER: Layers,
  TRANSPORT: Truck,
};

const MODULE_TYPE_COLORS: Record<string, string> = {
  STUDIO: '#c9982a',
  TIMBER: '#3b82f6',
  TRANSPORT: '#10b981',
};

function BarChart3({ size = 18, ...props }: React.SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  );
}

const QUICK_ACTIONS = [
  { label: 'New Studio Client', to: '/studio/clients', icon: Users, color: '#c9982a' },
  { label: 'New Timber Order', to: '/timber/orders', icon: Layers, color: '#3b82f6' },
  { label: 'Daily Transport Report', to: '/transport/reports', icon: Truck, color: '#10b981' },
  { label: 'View Reports', to: '/reports', icon: BarChart3, color: '#8b5cf6' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ExecutiveStats | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const assignedModules = user.role === 'SUPER_ADMIN' || user.role === 'BOSS' 
        ? ['STUDIO', 'TIMBER', 'TRANSPORT'] 
        : user.assigned_modules;

      const [statsData, activitiesData] = await Promise.all([
        getExecutiveStats(assignedModules),
        getRecentActivities(assignedModules)
      ]);

      setStats(statsData);
      setActivities(activitiesData);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchDashboardData();
     
  }, [fetchDashboardData]);

  const todayDisplay = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const isSuper = user?.role === 'SUPER_ADMIN' || user?.role === 'BOSS';
  const showStudio = isSuper || user?.assigned_modules.includes('STUDIO');
  const showTimber = isSuper || user?.assigned_modules.includes('TIMBER');
  const showTransport = isSuper || user?.assigned_modules.includes('TRANSPORT');

  const STAT_CARDS = stats ? [
    ...(showStudio ? [{ title: 'Studio Projects', value: stats.studioProjectsCount, icon: Mic2, subtitle: 'Active across all units', accent: '#c9982a' }] : []),
    ...(showTimber ? [{ title: 'Timber Sales Today', value: formatCurrency(stats.timberSalesToday), icon: Layers, subtitle: 'Total revenue today', accent: '#3b82f6' }] : []),
    ...(showTransport ? [{ title: 'Transport Income', value: formatCurrency(stats.transportIncomeToday), icon: Truck, subtitle: 'Daily vehicle reports', accent: '#10b981' }] : []),
    { title: 'Pending Payments', value: formatCurrency(stats.pendingPaymentsTotal), icon: DollarSign, subtitle: 'Total outstanding balance', accent: '#f59e0b' },
  ] : [];

  const visibleQuickActions = QUICK_ACTIONS.filter(a => {
    if (a.to.includes('studio')) return showStudio;
    if (a.to.includes('timber')) return showTimber;
    if (a.to.includes('transport')) return showTransport;
    return true; // Reports
  });

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Habari, <span className="gold-text">{user?.full_name?.split(' ')[0]}</span>
          </h2>
          <p className="text-[#65656b] text-sm mt-1">{todayDisplay}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#65656b] bg-[#1c1c1f] border border-[rgba(255,255,255,0.05)] px-3 py-2 rounded-xl">
          <Activity size={13} className="text-emerald-400" />
          <span>Khaki Media Systems Operational</span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          <span>Aggregating business intelligence...</span>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" data-tour="stat-cards">
            {STAT_CARDS.map((s) => (
              <StatCard key={s.title} {...s} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Quick Actions */}
            <Card title="Quick Actions" data-tour="quick-actions">
              <div className="space-y-2 mt-2">
                {visibleQuickActions.map((a) => (
                  <Link
                    key={a.to}
                    to={a.to}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgba(255,255,255,0.02)] border border-transparent hover:border-[rgba(255,255,255,0.05)] transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${a.color}18`, border: `1px solid ${a.color}30` }}>
                      <a.icon size={15} style={{ color: a.color }} />
                    </div>
                    <span className="text-sm text-[#d1d1d6] group-hover:text-white transition-colors flex-1">{a.label}</span>
                    <ArrowRight size={14} className="text-[#3d3d42] group-hover:text-[#c9982a] transition-colors" />
                  </Link>
                ))}
              </div>
            </Card>

            {/* Recent Activity */}
            <Card title="Recent Activity" className="lg:col-span-2" data-tour="recent-activity">
              <div className="space-y-1 mt-2">
                {activities.length > 0 ? activities.map((item) => {
                  const Icon = MODULE_TYPE_ICONS[item.type];
                  const color = MODULE_TYPE_COLORS[item.type];
                  return (
                    <div key={`${item.type}-${item.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgba(255,255,255,0.02)] transition-all">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
                        <Icon size={14} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#d1d1d6] truncate">{item.text}</p>
                        <p className="text-xs text-[#65656b] mt-0.5">{timeAgo(item.time)}</p>
                      </div>
                      <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                    </div>
                  );
                }) : (
                  <div className="text-center py-10 text-[#65656b] text-sm italic">No recent business activity recorded yet.</div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

