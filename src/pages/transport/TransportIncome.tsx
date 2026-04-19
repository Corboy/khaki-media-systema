import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, DollarSign, Loader2 } from 'lucide-react';
import { PageHeader, Card, StatCard } from '../../components/ui/Cards';
import { formatCurrency, formatDate } from '../../utils';
import { getTransportDailyReports } from '../../services/transportService';
import type { DailyReport } from '../../types';

export default function TransportIncome() {
  const [entries, setEntries] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    today: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTransportDailyReports();
      setEntries(data);

      // Calculations
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const monthStr = now.toISOString().slice(0, 7);

      const total = data.reduce((sum, r) => sum + r.income, 0);
      const today = data.filter(r => r.report_date === todayStr).reduce((sum, r) => sum + r.income, 0);
      const thisMonth = data.filter(r => r.report_date.startsWith(monthStr)).reduce((sum, r) => sum + r.income, 0);

      setStats({ total, today, thisMonth });
    } catch (err) {
      console.error('Error fetching income data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        title="Transport Income Ledger"
        subtitle="Financial overview of all transport operations"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Income" value={formatCurrency(stats.total)} icon={DollarSign} accent="#c9982a" />
        <StatCard title="This Month" value={formatCurrency(stats.thisMonth)} icon={TrendingUp} accent="#10b981" />
        <StatCard title="Today's Income" value={formatCurrency(stats.today)} icon={TrendingUp} accent="#3b82f6" />
      </div>

      <Card title="Detailed Income Log">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
            <Loader2 className="animate-spin text-[#c9982a]" size={30} />
            <span>Loading ledger...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-premium">
              <thead>
                <tr>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Date</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Vehicle</th>
                  <th className="text-left font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Driver</th>
                  <th className="text-right font-semibold text-[#8c8c91] text-xs uppercase tracking-wider py-4">Amount (TZS)</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 text-xs text-[#8c8c91]">{formatDate(entry.report_date)}</td>
                    <td className="py-4 font-medium text-white">{entry.vehicle_name}</td>
                    <td className="py-4 text-[#8c8c91] text-xs">{entry.driver_name}</td>
                    <td className="py-4 text-right font-bold text-emerald-400">{formatCurrency(entry.income)}</td>
                  </tr>
                ))}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-20 text-[#65656b] text-sm italic">
                      No income records found. Submit daily reports to populate this ledger.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

