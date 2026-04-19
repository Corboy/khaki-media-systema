export type UserRole = 'SUPER_ADMIN' | 'BOSS' | 'MANAGER' | 'STAFF';
export type Module = 'STUDIO' | 'TIMBER' | 'TRANSPORT' | 'REPORTS' | 'SETTINGS';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  assigned_modules: Module[];
  avatar_url?: string;
}

// Auth
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Studio
export type StudioServiceCategory =
  | 'Audio Production'
  | 'Video Production'
  | 'Live Streaming'
  | 'Photography'
  | 'Combined Production'
  | 'Other (Custom)';

export type StudioService =
  | 'Recording'
  | 'Shooting'
  | 'Editing'
  | 'Mixing'
  | 'Mastering'
  | 'Streaming'
  | 'Photoshoot'
  | 'Custom Service';

export type ProjectStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';
export type BookingStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'PENDING';

export interface StudioClient {
  id: string;
  name: string;
  phone: string;
  notes?: string;
  created_at: string;
  project_count?: number;
}

export interface StudioProject {
  id: string;
  client_id: string;
  client_name?: string;
  title: string;
  service_category: StudioServiceCategory;
  selected_services: StudioService[];
  custom_service?: string;
  deadline?: string;
  status: ProjectStatus;
  payment_status: PaymentStatus;
  total_amount?: number;
  paid_amount?: number;
  created_at: string;
}

export interface StudioBooking {
  id: string;
  client_id: string;
  client_name?: string;
  booking_date: string;
  booking_time: string;
  booking_type?: string;
  assigned_team?: string;
  status: BookingStatus;
  created_at: string;
}

// Timber
export type TimberProductStatus = 'ACTIVE' | 'LOW_STOCK' | 'OUT_OF_STOCK';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'DELIVERED' | 'CANCELLED';

export interface TimberCustomer {
  id: string;
  name: string;
  phone?: string;
  location?: string;
  notes?: string;
  created_at: string;
}

export interface TimberProduct {
  id: string;
  name: string;
  type_size?: string;
  unit_price: number;
  stock_quantity: number;
  status: TimberProductStatus;
  created_at: string;
}

export interface TimberOrder {
  id: string;
  customer_id: string;
  customer_name?: string;
  product_id: string;
  product_name?: string;
  quantity: number;
  total_amount: number;
  paid_amount: number;
  balance_amount?: number;
  status: OrderStatus;
  created_at: string;
}

// Transport
export type VehicleStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
export type DriverStatus = 'ACTIVE' | 'OFF_DUTY' | 'INACTIVE';
export type ReportStatus = 'SUBMITTED' | 'VERIFIED' | 'PENDING';

export interface TransportVehicle {
  id: string;
  name: string;
  plate_number: string;
  type?: string;
  assigned_route?: string;
  assigned_driver?: string;
  status: VehicleStatus;
  created_at: string;
}

export interface TransportDriver {
  id: string;
  name: string;
  phone?: string;
  license_number?: string;
  vehicle_id?: string;
  vehicle_name?: string;
  status: DriverStatus;
  created_at: string;
}

export interface TransportRoute {
  id: string;
  route_name: string;
  start_point: string;
  end_point: string;
  notes?: string;
}

export interface DailyReport {
  id: string;
  report_date: string;
  vehicle_id: string;
  vehicle_name?: string;
  driver_id: string;
  driver_name?: string;
  route: string;
  income: number;
  notes?: string;
  status: ReportStatus;
  created_at: string;
}
export interface StudioPayment {
  id: string;
  project_id: string;
  amount: number;
  payment_method: string;
  reference_number?: string;
  payment_date: string;
  created_at: string;
  // Joins
  project_title?: string;
  client_name?: string;
}

export interface TimberPayment {
  id: string;
  order_id: string;
  amount: number;
  payment_method: string;
  reference_number?: string;
  payment_date: string;
  created_at: string;
  // Joins
  customer_name?: string;
  order_total?: number;
}

// Creation types (omitting auto-generated fields)
export type CreateStudioPayment = Omit<StudioPayment, 'id' | 'created_at' | 'project_title' | 'client_name'>;
export type CreateStudioClient = Omit<StudioClient, 'id' | 'created_at' | 'project_count'>;
export type CreateStudioProject = Omit<StudioProject, 'id' | 'created_at'>;
export type CreateStudioBooking = Omit<StudioBooking, 'id' | 'created_at'>;

export type CreateTimberPayment = Omit<TimberPayment, 'id' | 'created_at' | 'customer_name' | 'order_total'>;
export type CreateTimberCustomer = Omit<TimberCustomer, 'id' | 'created_at'>;
export type CreateTimberProduct = Omit<TimberProduct, 'id' | 'created_at'>;
export type CreateTimberOrder = Omit<TimberOrder, 'id' | 'created_at'>;

export type CreateTransportVehicle = Omit<TransportVehicle, 'id' | 'created_at'>;
export type CreateTransportDriver = Omit<TransportDriver, 'id' | 'created_at'>;
export type CreateDailyReport = Omit<DailyReport, 'id' | 'created_at'>;
