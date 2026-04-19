import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative w-full rounded-2xl overflow-hidden',
          'border border-[rgba(201,152,42,0.2)]',
          maxWidth
        )}
        style={{
          background: 'linear-gradient(145deg, #1c1c1f 0%, #141416 100%)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(201,152,42,0.05)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-[rgba(201,152,42,0.1)]">
          <div>
            <h3
              className="text-lg font-bold text-white"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm text-[#65656b] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-[#65656b] hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/5 -mt-1 -mr-1 ml-4 flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Form Field Helpers ────────────────────────────────────────────────────────
interface FormFieldProps {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function FormField({ label, required, className, children }: FormFieldProps) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold text-[#8c8c91] uppercase tracking-widest mb-2">
        {label} {required && <span className="text-[#c9982a]">*</span>}
      </label>
      {children}
    </div>
  );
}

interface FormRowProps {
  cols?: 1 | 2 | 3;
  children: React.ReactNode;
}

export function FormRow({ cols = 2, children }: FormRowProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        cols === 1 ? 'grid-cols-1' : cols === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
      )}
    >
      {children}
    </div>
  );
}

interface FormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  loading?: boolean;
}

export function FormActions({ onCancel, submitLabel = 'Save Record', loading }: FormActionsProps) {
  return (
    <div className="flex items-center justify-end gap-3 pt-5 mt-5 border-t border-[rgba(201,152,42,0.1)]">
      <button type="button" onClick={onCancel} className="btn-ghost">
        Cancel
      </button>
      <button type="submit" disabled={loading} className="btn-gold flex items-center gap-2">
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            Saving...
          </>
        ) : (
          submitLabel
        )}
      </button>
    </div>
  );
}
