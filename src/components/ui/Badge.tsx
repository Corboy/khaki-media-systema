import React from 'react';
import { cn } from '../../utils';

type BadgeVariant = 'gold' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span className={cn('badge', `badge-${variant}`, className)}>
      {children}
    </span>
  );
}

// Helper to get status badge variant
export function getStatusVariant(status: string): BadgeVariant {
  const s = status.toUpperCase();
  if (['PAID', 'COMPLETED', 'DELIVERED', 'ACTIVE', 'CONFIRMED', 'VERIFIED'].includes(s)) return 'success';
  if (['PARTIAL', 'IN_PROGRESS', 'PROCESSING', 'PENDING'].includes(s)) return 'warning';
  if (['UNPAID', 'CANCELLED', 'OUT_OF_STOCK', 'INACTIVE'].includes(s)) return 'danger';
  if (['LOW_STOCK', 'OFF_DUTY', 'MAINTENANCE', 'SUBMITTED'].includes(s)) return 'gold';
  return 'neutral';
}
