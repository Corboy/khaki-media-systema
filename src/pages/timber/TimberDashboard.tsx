import React, { useState, useEffect, useCallback } from 'react';
import { Layers, Users, Package, ShoppingCart, DollarSign, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard, Card } from '../../components/ui/Cards';
import { Badge, getStatusVariant } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils';
import { getTimberStats, getTimberOrders } from '../../services/timberService';
import type { TimberOrder } from '../../types';

export default function TimberDashboard() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<TimberOrder[]>([]);
  const [stats, setStats] = useState({
    monthlyOrders: 0,
    totalCustomers: 0,
    stockItems: 0,
    monthlyRevenue: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        getTimberStats(),
        getTimberOrders()
      ]);
      setStats(statsData);
      setOrders(ordersData.slice(0, 5));
    } catch (err) {
      console.error('Error fetching timber dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
     
  }, [fetchData]);

  const STAT_CARDS = [
    { title: 'Monthly Orders', value: stats.monthlyOrders, icon: ShoppingCart, accent: '#3b82f6', subtitle: 'New sales this month' },
    { title: 'Total Customers', value: stats.totalCustomers, icon: Users, accent: '#c9982a', subtitle: 'Verified buyers' },
    { title: 'Products in Stock', value: stats.stockItems, icon: Package, accent: '#10b981', subtitle: 'Inventory variety' },
    { title: 'MTD Revenue', value: formatCurrency(stats.monthlyRevenue), icon: DollarSign, accent: '#f59e0b', subtitle: 'Monthly payments' },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-black/20" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
            <Layers size={20} style={{ color: '#3b82f6' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Khaki Timber</h2>
            <p className="text-[10px] text-[#65656b] uppercase tracking-[0.2em] font-bold">Lumber & Forestry Solutions</p>
          </div>
        </div>
        <Link to="/timber/orders" className="btn-ghost text-xs flex items-center gap-2 group">
          All Orders <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-[#65656b]">
          <Loader2 className="animate-spin text-[#3b82f6]" size={30} />
          <span>Syncing inventory & sales...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {STAT_CARDS.map((s) => <StatCard key={s.title} {...s} />)}
          </div>

          <Card title="Latest Business Orders" headerAction={
            <Link to="/timber/orders" className="text-xs text-[#c9982a] hover:underline font-bold uppercase tracking-widest">View all</Link>
          }>
            <div className="overflow-x-auto mt-2">
              <table className="w-full table-premium">
                <thead>
                  <tr>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Customer</th>
                    <th className="text-left hidden sm:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Product</th>
                    <th className="text-left hidden md:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Qty</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Total</th>
                    <th className="text-left hidden lg:table-cell font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Payment</th>
                    <th className="text-left font-semibold text-[#8c8c91] text-[10px] uppercase py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/5 transition-colors group">
                      <td className="font-medium text-white py-4">{o.customer_name}</td>
                      <td className="hidden sm:table-cell text-[#8c8c91] text-xs py-4">{o.product_name}</td>
                      <td className="hidden md:table-cell text-[#8c8c91] text-xs py-4">{o.quantity}</td>
                      <td className="text-white font-semibold py-4">{formatCurrency(o.total_amount)}</td>
                      <td className="hidden lg:table-cell py-4">
                        <Badge variant={o.paid_amount >= o.total_amount ? 'success' : o.paid_amount > 0 ? 'warning' : 'danger'}>
                          {o.paid_amount >= o.total_amount ? 'FULLY PAID' : o.paid_amount > 0 ? 'PARTIAL' : 'UNPAID'}
                        </Badge>
                      </td>
                      <td className="py-4"><Badge variant={getStatusVariant(o.status)}>{o.status}</Badge></td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-20 text-[#65656b] italic text-sm">No recent orders found.</td>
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

