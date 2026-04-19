import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils';

interface TopbarProps {
  onMenuClick: () => void;
  pageTitle: string;
}

export default function Topbar({ onMenuClick, pageTitle }: TopbarProps) {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-[rgba(201,152,42,0.1)] bg-[#0a0a0b]/80 backdrop-blur-md flex items-center justify-between px-4 md:px-6 sticky top-0 z-20">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-[#65656b] hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-white font-semibold text-base tracking-tight">{pageTitle}</h1>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <button className="hidden sm:flex items-center gap-2 bg-[#1c1c1f] border border-[rgba(201,152,42,0.15)] rounded-xl px-3 py-2 text-[#65656b] hover:border-[rgba(201,152,42,0.3)] transition-colors text-sm">
          <Search size={14} />
          <span className="text-xs hidden md:block">Search...</span>
          <span className="hidden md:flex items-center gap-1 text-[10px] bg-[#2a2a2e] text-[#65656b] px-1.5 py-0.5 rounded-md ml-4">
            ⌘K
          </span>
        </button>

        {/* Notifications */}
        <button className="relative text-[#65656b] hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#c9982a] rounded-full" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-[rgba(201,152,42,0.1)]">
          <div className="text-right hidden sm:block">
            <div className="text-white text-xs font-semibold leading-none">{user?.full_name}</div>
            <div className="text-[#65656b] text-[10px] mt-0.5">{user?.role}</div>
          </div>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #c9982a, #f0c84a)' }}
          >
            {getInitials(user?.full_name || 'U')}
          </div>
        </div>
      </div>
    </header>
  );
}
