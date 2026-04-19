import { supabase } from '../config/supabase';
import type { 
  TimberCustomer, 
  TimberProduct, 
  TimberOrder,
  CreateTimberCustomer,
  CreateTimberProduct,
  CreateTimberOrder,
  TimberPayment,
  CreateTimberPayment
} from '../types';

// ------------- CUSTOMERS ------------- //
export const getTimberCustomers = async (): Promise<TimberCustomer[]> => {
  const { data, error } = await supabase
    .from('timber_customers')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getTimberCustomers:', error);
    throw new Error(error.message);
  }
  return data || [];
};

export const createTimberCustomer = async (customer: CreateTimberCustomer): Promise<TimberCustomer> => {
  const { data, error } = await supabase
    .from('timber_customers')
    .insert([customer])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTimberCustomer:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTimberCustomer = async (id: string, updates: Partial<TimberCustomer>): Promise<TimberCustomer> => {
  const { data, error } = await supabase
    .from('timber_customers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTimberCustomer:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTimberCustomer = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('timber_customers')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTimberCustomer:', error);
    throw new Error(error.message);
  }
};

// ------------- PRODUCTS / INVENTORY ------------- //
export const getTimberProducts = async (): Promise<TimberProduct[]> => {
  const { data, error } = await supabase
    .from('timber_products')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getTimberProducts:', error);
    throw new Error(error.message);
  }
  return data || [];
};

export const createTimberProduct = async (product: CreateTimberProduct): Promise<TimberProduct> => {
  const { data, error } = await supabase
    .from('timber_products')
    .insert([product])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTimberProduct:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTimberProduct = async (id: string, updates: Partial<TimberProduct>): Promise<TimberProduct> => {
  const { data, error } = await supabase
    .from('timber_products')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTimberProduct:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTimberProduct = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('timber_products')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTimberProduct:', error);
    throw new Error(error.message);
  }
};

// ------------- ORDERS ------------- //
export const getTimberOrders = async (): Promise<TimberOrder[]> => {
  const { data, error } = await supabase
    .from('timber_orders')
    .select('*, timber_customers(name), timber_products(name, type_size)')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error in getTimberOrders:', error);
    throw new Error(error.message);
  }

  return (data || []).map(o => ({
    ...o,
    customer_name: o.timber_customers?.name,
    product_name: o.timber_products ? `${o.timber_products.name} (${o.timber_products.type_size || 'N/A'})` : undefined
  }));
};

export const createTimberOrder = async (order: CreateTimberOrder): Promise<TimberOrder> => {
  const { data, error } = await supabase
    .from('timber_orders')
    .insert([order])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTimberOrder:', error);
    throw new Error(error.message);
  }
  return data;
};

export const updateTimberOrder = async (id: string, updates: Partial<TimberOrder>): Promise<TimberOrder> => {
  const { data, error } = await supabase
    .from('timber_orders')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error in updateTimberOrder:', error);
    throw new Error(error.message);
  }
  return data;
};

export const deleteTimberOrder = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('timber_orders')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error in deleteTimberOrder:', error);
    throw new Error(error.message);
  }
};

// ------------- PAYMENTS ------------- //
export const getTimberPayments = async (): Promise<TimberPayment[]> => {
  const { data, error } = await supabase
    .from('timber_payments')
    .select('*, timber_orders(total_amount, timber_customers(name))')
    .order('payment_date', { ascending: false });
  
  if (error) {
    console.error('Error in getTimberPayments:', error);
    throw new Error(error.message);
  }

  return (data || []).map(p => ({
    ...p,
    customer_name: p.timber_orders?.timber_customers?.name,
    order_total: p.timber_orders?.total_amount
  }));
};

export const createTimberPayment = async (payment: CreateTimberPayment): Promise<TimberPayment> => {
  const { data, error } = await supabase
    .from('timber_payments')
    .insert([payment])
    .select()
    .single();
  
  if (error) {
    console.error('Error in createTimberPayment:', error);
    throw new Error(error.message);
  }
  return data;
};

// ------------- DASHBOARD STATS ------------- //
export const getTimberStats = async () => {
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    { count: monthlyOrders },
    { count: totalCustomers },
    { count: stockItems },
    { data: monthlyPayments }
  ] = await Promise.all([
    supabase.from('timber_orders').select('*', { count: 'exact', head: true }).gte('created_at', firstDayOfMonth),
    supabase.from('timber_customers').select('*', { count: 'exact', head: true }),
    supabase.from('timber_products').select('*', { count: 'exact', head: true }),
    supabase.from('timber_payments').select('amount').gte('payment_date', firstDayOfMonth)
  ]);

  const monthlyRevenue = (monthlyPayments || []).reduce((sum, p) => sum + p.amount, 0);

  return {
    monthlyOrders: monthlyOrders || 0,
    totalCustomers: totalCustomers || 0,
    stockItems: stockItems || 0,
    monthlyRevenue
  };
};



