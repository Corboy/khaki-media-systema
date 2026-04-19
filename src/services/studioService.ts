import { supabase } from '../config/supabase';
import type { 
  StudioClient, 
  StudioProject, 
  StudioBooking,
  CreateStudioClient,
  CreateStudioProject,
  CreateStudioBooking,
  StudioPayment,
  CreateStudioPayment
} from '../types';

// ------------- CLIENTS ------------- //
export const getStudioClients = async (): Promise<StudioClient[]> => {
  const { data, error } = await supabase
    .from('studio_clients')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getStudioClients:', error);
    throw new Error(error.message);
  }
  return data || [];
};

export const createStudioClient = async (client: CreateStudioClient): Promise<StudioClient> => {
  const { data, error } = await supabase
    .from('studio_clients')
    .insert([client])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createStudioClient:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateStudioClient = async (id: string, updates: Partial<StudioClient>): Promise<StudioClient> => {
  const { data, error } = await supabase
    .from('studio_clients')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateStudioClient:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteStudioClient = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('studio_clients')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteStudioClient:', error);
    throw new Error(error.message);
  }
};

// ------------- DASHBOARD STATS ------------- //
export const getStudioStats = async () => {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();

  const [
    { count: activeProjects },
    { count: totalClients },
    { data: weeklyBookings },
    { data: monthlyPayments }
  ] = await Promise.all([
    supabase.from('studio_projects').select('*', { count: 'exact', head: true }).neq('status', 'COMPLETED'),
    supabase.from('studio_clients').select('*', { count: 'exact', head: true }),
    supabase.from('studio_bookings').select('id').gte('start_time', startOfWeek),
    supabase.from('studio_payments').select('amount').gte('payment_date', firstDayOfMonth)
  ]);

  const monthlyRevenue = (monthlyPayments || []).reduce((sum, p) => sum + p.amount, 0);

  return {
    activeProjects: activeProjects || 0,
    totalClients: totalClients || 0,
    weeklyBookings: weeklyBookings?.length || 0,
    monthlyRevenue
  };
};


// ------------- PROJECTS ------------- //
export const getStudioProjects = async (): Promise<StudioProject[]> => {
  const { data, error } = await supabase
    .from('studio_projects')
    .select('*, studio_clients(name)')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getStudioProjects:', error);
    throw new Error(error.message);
  }

  // Transform to include client_name from joined table
  return (data || []).map(p => ({
    ...p,
    client_name: p.studio_clients?.name
  }));
};

export const createStudioProject = async (project: CreateStudioProject): Promise<StudioProject> => {
  const { data, error } = await supabase
    .from('studio_projects')
    .insert([project])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createStudioProject:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateStudioProject = async (id: string, updates: Partial<StudioProject>): Promise<StudioProject> => {
  const { data, error } = await supabase
    .from('studio_projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateStudioProject:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteStudioProject = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('studio_projects')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteStudioProject:', error);
    throw new Error(error.message);
  }
};

// ------------- BOOKINGS ------------- //
export const getStudioBookings = async (): Promise<StudioBooking[]> => {
  const { data, error } = await supabase
    .from('studio_bookings')
    .select('*, studio_clients(name)')
    .order('booking_date', { ascending: false });
  
  if (error) {
    console.error('Error in getStudioBookings:', error);
    throw new Error(error.message);
  }

  return (data || []).map(b => ({
    ...b,
    client_name: b.studio_clients?.name
  }));
};

export const createStudioBooking = async (booking: CreateStudioBooking): Promise<StudioBooking> => {
  const { data, error } = await supabase
    .from('studio_bookings')
    .insert([booking])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createStudioBooking:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateStudioBooking = async (id: string, updates: Partial<StudioBooking>): Promise<StudioBooking> => {
  const { data, error } = await supabase
    .from('studio_bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateStudioBooking:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteStudioBooking = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('studio_bookings')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteStudioBooking:', error);
    throw new Error(error.message);
  }
};

// ------------- PAYMENTS ------------- //
export const getStudioPayments = async (): Promise<StudioPayment[]> => {
  const { data, error } = await supabase
    .from('studio_payments')
    .select('*, studio_projects(title, studio_clients(name))')
    .order('payment_date', { ascending: false });
  
  if (error) {
    console.error('Error in getStudioPayments:', error);
    throw new Error(error.message);
  }

  return (data || []).map(p => ({
    ...p,
    project_title: p.studio_projects?.title,
    client_name: p.studio_projects?.studio_clients?.name
  }));
};

export const createStudioPayment = async (payment: CreateStudioPayment): Promise<StudioPayment> => {
  const { data, error } = await supabase
    .from('studio_payments')
    .insert([payment])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createStudioPayment:', error);
    throw new Error(error.message);
  }
  return data;
};


