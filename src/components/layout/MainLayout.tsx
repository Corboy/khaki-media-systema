import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import TourGuide from '../ui/TourGuide';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Executive Dashboard',
  '/studio': 'Khaki Studio',
  '/studio/clients': 'Studio — Clients',
  '/studio/projects': 'Studio — Projects',
  '/studio/bookings': 'Studio — Bookings',
  '/studio/payments': 'Studio — Payments',
  '/timber': 'Khaki Timber',
  '/timber/customers': 'Timber — Customers',
  '/timber/inventory': 'Timber — Inventory',
  '/timber/orders': 'Timber — Orders',
  '/timber/payments': 'Timber — Payments',
  '/transport': 'Transport Division',
  '/transport/vehicles': 'Transport — Vehicles',
  '/transport/drivers': 'Transport — Drivers',
  '/transport/reports': 'Transport — Daily Reports',
  '/transport/income': 'Transport — Income',
  '/reports': 'Business Reports',
  '/settings': 'System Settings',
  '/admin': 'Super Admin Panel',
};

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'KBMS';

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0b]">
      <TourGuide />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Topbar onMenuClick={() => setSidebarOpen(true)} pageTitle={pageTitle} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
