import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Mic2,
  Layers,
  Truck,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  LogOut,
  Shield,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn, getInitials } from '../../utils';
import type { Module } from '../../types';

interface NavItem {
  label: string;
  icon: React.ElementType;
  to?: string;
  module?: Module;
  children?: { label: string; to: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: '/',
  },
  {
    label: 'Khaki Studio',
    icon: Mic2,
    module: 'STUDIO',
    children: [
      { label: 'Overview', to: '/studio' },
      { label: 'Clients', to: '/studio/clients' },
      { label: 'Projects', to: '/studio/projects' },
      { label: 'Bookings', to: '/studio/bookings' },
      { label: 'Payments', to: '/studio/payments' },
    ],
  },
  {
    label: 'Khaki Timber',
    icon: Layers,
    module: 'TIMBER',
    children: [
      { label: 'Overview', to: '/timber' },
      { label: 'Customers', to: '/timber/customers' },
      { label: 'Inventory', to: '/timber/inventory' },
      { label: 'Orders', to: '/timber/orders' },
      { label: 'Payments', to: '/timber/payments' },
    ],
  },
  {
    label: 'Transport',
    icon: Truck,
    module: 'TRANSPORT',
    children: [
      { label: 'Overview', to: '/transport' },
      { label: 'Vehicles', to: '/transport/vehicles' },
      { label: 'Drivers', to: '/transport/drivers' },
      { label: 'Daily Reports', to: '/transport/reports' },
      { label: 'Income', to: '/transport/income' },
    ],
  },
  {
    label: 'Reports',
    icon: BarChart3,
    to: '/reports',
    module: 'REPORTS',
  },
  {
    label: 'Settings',
    icon: Settings,
    to: '/settings',
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout, canAccess } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<string | null>('Khaki Studio');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleExpand = (label: string) => {
    setExpanded((prev) => (prev === label ? null : label));
  };

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.module) return true;
    return canAccess(item.module);
  });

  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full z-40 flex flex-col',
          'bg-[#0d0d0f] border-r border-[rgba(201,152,42,0.1)]',
          'w-64 transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-6 border-b border-[rgba(255,255,255,0.03)]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-white/10 relative flex-shrink-0"
              style={{ background: '#0d0d0f' }}
            >
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-white font-bold text-sm tracking-tight leading-none">
                KHAKI MEDIA
              </div>
              <div className="text-[9px] text-[#65656b] tracking-[0.2em] mt-1 uppercase font-medium">
                Business Group
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-[#65656b] hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {visibleItems.map((item) => {
            if (item.children) {
              const isOpen = expanded === item.label;
              return (
                <div key={item.label}>
                  <button
                    onClick={() => toggleExpand(item.label)}
                    className={cn(
                      'sidebar-item w-full justify-between',
                      isOpen && 'text-[#d4a843] bg-[rgba(201,152,42,0.05)]'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={17} />
                      <span>{item.label}</span>
                    </div>
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>

                  {isOpen && (
                    <div className="ml-4 mt-0.5 pl-3 border-l border-[rgba(201,152,42,0.1)] space-y-0.5">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          end={child.to === `/${item.label.toLowerCase().replace(' ', '')}`}
                          onClick={onClose}
                          className={({ isActive }) =>
                            cn(
                              'sidebar-item text-xs',
                              isActive && 'active'
                            )
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to!}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn('sidebar-item', isActive && 'active')
                }
              >
                <item.icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* Super Admin Hidden Link */}
          {user?.role === 'SUPER_ADMIN' && (
            <div className="mt-4 pt-4 border-t border-[rgba(201,152,42,0.1)]">
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  cn('sidebar-item text-purple-400 hover:text-purple-300', isActive && 'bg-purple-500/10')
                }
              >
                <Shield size={17} />
                <span>Super Admin</span>
              </NavLink>
            </div>
          )}
        </nav>

        {/* User Profile / Logout */}
        <div className="px-3 py-4 border-t border-[rgba(201,152,42,0.1)]">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #c9982a, #f0c84a)' }}
            >
              {getInitials(user?.full_name || 'U')}
            </div>
            <div className="overflow-hidden">
              <div className="text-white text-xs font-semibold truncate">
                {user?.full_name}
              </div>
              <div className="text-[#65656b] text-[10px] truncate">{user?.role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
