import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, Mic2, Layers, Truck, Loader2 } from 'lucide-react';
import { Card, PageHeader, StatCard } from '../../components/ui/Cards';
import { formatCurrency } from '../../utils';
import { getConsolidatedRevenueReports } from '../../services/dashboardService';

interface PendingCollection {
  name: string;
  amount: number;
  due: string;
  unit: string;
}

interface ReportStats {
  studioRev: number;
  timberRev: number;
  transportRev: number;
  totalRev: number;
  pendingCollections: PendingCollection[];
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ReportStats | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConsolidatedRevenueReports();
      setStats(data);
    } catch (err) {
      console.error('Error fetching combined reports:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const cards = stats ? [
    { title: 'Studio Revenue (MTD)', value: formatCurrency(stats.studioRev), icon: Mic2, accent: '#c9982a' },
    { title: 'Timber Revenue (MTD)', value: formatCurrency(stats.timberRev), icon: Layers, accent: '#3b82f6' },
    { title: 'Transport Income (MTD)', value: formatCurrency(stats.transportRev), icon: Truck, accent: '#10b981' },
    { title: 'Total Business Revenue', value: formatCurrency(stats.totalRev), icon: TrendingUp, accent: '#f59e0b' },
  ] : [];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Business Reports"
        subtitle="Consolidated performance across all Khaki business units"
      />

      {loading || !stats ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#c9982a]" size={30} />
          <span>Generating business intelligence reports...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map((s) => <StatCard key={s.title} {...s} />)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { name: 'Khaki Studio', color: '#c9982a', revenue: stats.studioRev, target: 12_000_000 },
              { name: 'Khaki Timber', color: '#3b82f6', revenue: stats.timberRev, target: 80_000_000 },
              { name: 'Transport', color: '#10b981', revenue: stats.transportRev, target: 20_000_000 },
            ].map((unit) => {
              const pct = Math.min(100, Math.round((unit.revenue / unit.target) * 100));
              return (
                <Card key={unit.name} className="relative overflow-hidden group hover:border-[rgba(255,255,255,0.08)] transition-all">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-3 h-8 rounded-full" style={{ background: unit.color }} />
                    <div>
                      <div className="font-bold text-white text-sm">{unit.name}</div>
                      <div className="text-[10px] text-[#65656b] uppercase tracking-wider">Target Performance</div>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1 tracking-tight">{formatCurrency(unit.revenue)}</div>
                  <div className="text-xs text-[#65656b] mb-4">Target: {formatCurrency(unit.target)}</div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-3">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: unit.color }} />
                  </div>
                  <div className="flex justify-between text-xs text-[#65656b]">
                    <span className="font-medium text-[10px] uppercase tracking-tighter">{pct}% of monthly target reached</span>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card title="Pending Collections">
            <div className="mt-4 space-y-3">
              {stats.pendingCollections.length > 0 ? stats.pendingCollections.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                  <div>
                    <div className="text-sm text-white font-medium group-hover:text-[#c9982a] transition-colors">{item.name}</div>
                    <div className="text-xs text-[#65656b] mt-1 font-mono uppercase tracking-tighter">Due: {item.due}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#c9982a] font-bold text-lg">{formatCurrency(item.amount)}</div>
                    <div className="text-[10px] text-[#65656b] uppercase tracking-[0.2em] font-bold">{item.unit} Unit</div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 text-[#65656b] italic text-sm">No pending collections found for this month. All records up to date.</div>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

