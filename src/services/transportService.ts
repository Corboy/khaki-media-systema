import { supabase } from '../config/supabase';
import type { 
  TransportVehicle, 
  TransportDriver, 
  DailyReport,
  CreateTransportVehicle,
  CreateTransportDriver,
  CreateDailyReport
} from '../types';

// ------------- VEHICLES ------------- //
export const getTransportVehicles = async (): Promise<TransportVehicle[]> => {
  const { data, error } = await supabase
    .from('transport_vehicles')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getTransportVehicles:', error);
    throw new Error(error.message);
  }
  return data || [];
};

export const createTransportVehicle = async (vehicle: CreateTransportVehicle): Promise<TransportVehicle> => {
  const { data, error } = await supabase
    .from('transport_vehicles')
    .insert([vehicle])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTransportVehicle:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTransportVehicle = async (id: string, updates: Partial<TransportVehicle>): Promise<TransportVehicle> => {
  const { data, error } = await supabase
    .from('transport_vehicles')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTransportVehicle:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTransportVehicle = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('transport_vehicles')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTransportVehicle:', error);
    throw new Error(error.message);
  }
};

// ------------- DRIVERS ------------- //
export const getTransportDrivers = async (): Promise<TransportDriver[]> => {
  const { data, error } = await supabase
    .from('transport_drivers')
    .select('*, transport_vehicles(name, plate_number)')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getTransportDrivers:', error);
    throw new Error(error.message);
  }

  return (data || []).map(d => ({
    ...d,
    vehicle_name: d.transport_vehicles ? `${d.transport_vehicles.name} (${d.transport_vehicles.plate_number})` : undefined
  }));
};

export const createTransportDriver = async (driver: CreateTransportDriver): Promise<TransportDriver> => {
  const { data, error } = await supabase
    .from('transport_drivers')
    .insert([driver])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTransportDriver:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTransportDriver = async (id: string, updates: Partial<TransportDriver>): Promise<TransportDriver> => {
  const { data, error } = await supabase
    .from('transport_drivers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTransportDriver:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTransportDriver = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('transport_drivers')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTransportDriver:', error);
    throw new Error(error.message);
  }
};

// ------------- DASHBOARD STATS ------------- //
export const getTransportStats = async () => {
  const today = new Date().toISOString().split('T')[0];

  const [
    { count: activeVehicles },
    { count: driversOnDuty },
    { data: dailyReports }
  ] = await Promise.all([
    supabase.from('transport_vehicles').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
    supabase.from('transport_drivers').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
    supabase.from('transport_daily_reports').select('income, status').eq('report_date', today)
  ]);

  const todayIncome = (dailyReports || []).reduce((sum, r) => sum + r.income, 0);
  const pendingReports = (dailyReports || []).filter(r => r.status === 'PENDING').length;

  return {
    activeVehicles: activeVehicles || 0,
    driversOnDuty: driversOnDuty || 0,
    todayIncome,
    pendingReports
  };
};


// ------------- DAILY REPORTS (INCOME) ------------- //
export const getTransportDailyReports = async (): Promise<DailyReport[]> => {
  const { data, error } = await supabase
    .from('transport_daily_reports')
    .select('*, transport_vehicles(name), transport_drivers(name)')
    .order('report_date', { ascending: false });
  
  if (error) {
    console.error('Error in getTransportDailyReports:', error);
    throw new Error(error.message);
  }

  return (data || []).map(r => ({
    ...r,
    vehicle_name: r.transport_vehicles?.name,
    driver_name: r.transport_drivers?.name
  }));
};

export const createTransportDailyReport = async (report: CreateDailyReport): Promise<DailyReport> => {
  const { data, error } = await supabase
    .from('transport_daily_reports')
    .insert([report])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTransportDailyReport:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTransportDailyReport = async (id: string, updates: Partial<DailyReport>): Promise<DailyReport> => {
  const { data, error } = await supabase
    .from('transport_daily_reports')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTransportDailyReport:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTransportDailyReport = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('transport_daily_reports')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTransportDailyReport:', error);
    throw new Error(error.message);
  }
};

