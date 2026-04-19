import { supabase } from '../config/supabase';
import { formatCurrency } from '../utils';

export interface ExecutiveStats {
  studioProjectsCount: number;
  timberSalesToday: number;
  transportIncomeToday: number;
  pendingPaymentsTotal: number;
}

export interface ActivityItem {
  id: string;
  type: 'STUDIO' | 'TIMBER' | 'TRANSPORT';
  text: string;
  time: string;
  status: string;
}

export const getExecutiveStats = async (modules: string[] = []): Promise<ExecutiveStats> => {
  const today = new Date().toISOString().split('T')[0];
  const isSuper = modules.includes('SUPER_ADMIN') || modules.includes('BOSS');

  const showStudio = isSuper || modules.includes('STUDIO');
  const showTimber = isSuper || modules.includes('TIMBER');
  const showTransport = isSuper || modules.includes('TRANSPORT');

  const promises = [];
  
  // Studio
  if (showStudio) {
    promises.push(supabase.from('studio_projects').select('*', { count: 'exact', head: true }));
    promises.push(supabase.from('studio_projects').select('total_amount, paid_amount'));
  } else {
    promises.push(Promise.resolve({ count: 0 }));
    promises.push(Promise.resolve({ data: [] }));
  }

  // Timber
  if (showTimber) {
    promises.push(supabase.from('timber_orders').select('total_amount').gte('created_at', today));
    promises.push(supabase.from('timber_orders').select('total_amount, paid_amount'));
  } else {
    promises.push(Promise.resolve({ data: [] }));
    promises.push(Promise.resolve({ data: [] }));
  }

  // Transport
  if (showTransport) {
    promises.push(supabase.from('transport_daily_reports').select('income').eq('report_date', today));
  } else {
    promises.push(Promise.resolve({ data: [] }));
  }

  const results = await Promise.all(promises);
  
  let studioCount = 0;
  let studioAll: any[] = [];
  let timberToday: any[] = [];
  let timberAll: any[] = [];
  let transportToday: any[] = [];

  if (showStudio) {
    studioCount = (results[0] as any).count || 0;
    studioAll = (results[1] as any).data || [];
  }
  
  if (showTimber) {
    const offset = showStudio ? 2 : 2; // Always 2 for studio slots
    timberToday = (results[offset] as any).data || [];
    timberAll = (results[offset+1] as any).data || [];
  }

  if (showTransport) {
    const offset = 4; // ALWAYS 4 slots before transport
    transportToday = (results[offset] as any).data || [];
  }

  const timberSalesToday = timberToday.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const transportIncomeToday = transportToday.reduce((sum, r) => sum + Number(r.income), 0);
  
  const timberPending = timberAll.reduce((sum, o) => sum + (Number(o.total_amount) - Number(o.paid_amount)), 0);
  const studioPending = studioAll.reduce((sum, p) => sum + (Number(p.total_amount) - Number(p.paid_amount)), 0);

  return {
    studioProjectsCount: studioCount,
    timberSalesToday,
    transportIncomeToday,
    pendingPaymentsTotal: timberPending + studioPending
  };
};

export const getRecentActivities = async (modules: string[] = [], limit: number = 5): Promise<ActivityItem[]> => {
  const isSuper = modules.includes('SUPER_ADMIN') || modules.includes('BOSS');
  const showTimber = isSuper || modules.includes('TIMBER');
  const showTransport = isSuper || modules.includes('TRANSPORT');
  const showStudio = isSuper || modules.includes('STUDIO');

  const promises = [];
  if (showTimber) promises.push(supabase.from('timber_orders').select('id, created_at, status, total_amount').order('created_at', { ascending: false }).limit(limit));
  if (showTransport) promises.push(supabase.from('transport_daily_reports').select('id, created_at, status, route').order('created_at', { ascending: false }).limit(limit));
  if (showStudio) promises.push(supabase.from('studio_projects').select('id, created_at, status, title').order('created_at', { ascending: false }).limit(limit));

  const results = await Promise.all(promises);
  let index = 0;
  
  const combined: ActivityItem[] = [];

  if (showTimber) {
    const data = results[index++].data || [];
    combined.push(...data.map((o: any) => ({
      id: o.id,
      type: 'TIMBER' as const,
      text: `New Timber Order - ${formatCurrency(o.total_amount)}`,
      time: o.created_at,
      status: o.status
    })));
  }

  if (showTransport) {
    const data = results[index++].data || [];
    combined.push(...data.map((r: any) => ({
      id: r.id,
      type: 'TRANSPORT' as const,
      text: `Transport Report: ${r.route}`,
      time: r.created_at,
      status: r.status
    })));
  }

  if (showStudio) {
    const data = results[index++].data || [];
    combined.push(...data.map((p: any) => ({
      id: p.id,
      type: 'STUDIO' as const,
      text: `New Project: ${p.title}`,
      time: p.created_at,
      status: p.status
    })));
  }

  return combined
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, limit);
};

export const getConsolidatedRevenueReports = async () => {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [studioRes, timberRes, transportRes] = await Promise.all([
    supabase.from('studio_projects').select('total_amount, paid_amount, title, studio_clients(name), deadline').gte('created_at', firstDayOfMonth),
    supabase.from('timber_orders').select('total_amount, paid_amount, customer_id, timber_customers(name), created_at').gte('created_at', firstDayOfMonth),
    supabase.from('transport_daily_reports').select('income').gte('report_date', firstDayOfMonth)
  ]);

  const studioRev = (studioRes.data || []).reduce((sum, p) => sum + p.total_amount, 0);
  const timberRev = (timberRes.data || []).reduce((sum, o) => sum + o.total_amount, 0);
  const transportRev = (transportRes.data || []).reduce((sum, r) => sum + r.income, 0);
  
  const pendingCollections = [
    ...(studioRes.data || [])
      .filter(p => p.total_amount > p.paid_amount)
      .map(p => ({
        name: `${p.title} (${((p.studio_clients as Record<string, string>) ?? {})?.name ?? 'Unknown'})`,
        amount: p.total_amount - p.paid_amount,
        due: p.deadline || 'No date',
        unit: 'Studio'
      })),
    ...(timberRes.data || [])
      .filter(o => o.total_amount > o.paid_amount)
      .map(o => ({
        name: ((o.timber_customers as Record<string, string>) ?? {})?.name ?? 'Unknown Customer',
        amount: o.total_amount - o.paid_amount,
        due: o.created_at.split('T')[0],
        unit: 'Timber'
      }))
  ].sort((a, b) => b.amount - a.amount);

  return {
    studioRev,
    timberRev,
    transportRev,
    totalRev: studioRev + timberRev + transportRev,
    pendingCollections
  };
};
