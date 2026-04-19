import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils';
import { Camera, Lock, CheckCircle2, Loader2 } from 'lucide-react';

const STAFF = [
  { id: '1', name: 'Studio Manager', email: 'studio@khaki.com', role: 'MANAGER', modules: ['STUDIO'], status: 'ACTIVE' },
  { id: '2', name: 'Timber Staff', email: 'timber@khaki.com', role: 'STAFF', modules: ['TIMBER'], status: 'ACTIVE' },
  { id: '3', name: 'Transport Staff', email: 'driver@khaki.com', role: 'STAFF', modules: ['TRANSPORT'], status: 'ACTIVE' },
];

const ROLE_COLORS: Record<string, string> = {
  BOSS: '#c9982a',
  MANAGER: '#3b82f6',
  SUPER_ADMIN: '#8b5cf6',
};

const isAdmin = (role?: string) => role === 'BOSS' || role === 'SUPER_ADMIN';

export default function SettingsPage() {
  const { user, updateProfile, uploadAvatar, updatePassword } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');
  const [passStatus, setPassStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');
  
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  const handleProfileSave = async () => {
    setSaveStatus('SAVING');
    const result = await updateProfile({ full_name: fullName });
    if (result.success) {
      setSaveStatus('SUCCESS');
      setTimeout(() => setSaveStatus('IDLE'), 3000);
    } else {
      setSaveStatus('IDLE');
      setError(result.error || 'Failed to update profile');
    }
  };

  const handlePasswordUpdate = async () => {
    if (!newPassword || newPassword.length < 6) return;
    setPassStatus('SAVING');
    const result = await updatePassword(newPassword);
    if (result.success) {
      setPassStatus('SUCCESS');
      setNewPassword('');
      setTimeout(() => setPassStatus('IDLE'), 3000);
    } else {
      setPassStatus('IDLE');
      setError(result.error || 'Failed to update password');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    const result = await uploadAvatar(file);
    if (result.success && result.url) {
      await updateProfile({ avatar_url: result.url });
    } else {
      setError(result.error || 'Upload failed');
    }
    setIsUploading(false);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-20">
      <PageHeader title="Settings" subtitle="Manage your account, team, and system preferences" />

      {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">{error}</div>}

      {/* Profile */}
      <Card title="My Profile">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 mt-3">
          <div className="relative group mx-auto sm:mx-0">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Profile" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-gold/20" />
            ) : (
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-2xl text-black flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #c9982a, #f0c84a)' }}
              >
                {getInitials(user?.full_name || 'U')}
              </div>
            )}
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              {isUploading ? <Loader2 size={18} className="text-white animate-spin" /> : <Camera size={18} className="text-white" />}
              <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={isUploading} />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <div className="font-bold text-white text-lg">{user?.full_name}</div>
            <div className="text-sm text-[#65656b]">{user?.email}</div>
            <div
              className="mt-2 inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold"
              style={{
                color: ROLE_COLORS[user?.role || 'STAFF'],
                background: `${ROLE_COLORS[user?.role || 'STAFF']}15`,
                border: `1px solid ${ROLE_COLORS[user?.role || 'STAFF']}30`,
              }}
            >
              {user?.role}
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-[rgba(201,152,42,0.1)] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">Full Name</label>
              <input 
                type="text" 
                value={fullName} 
                onChange={e => setFullName(e.target.value)}
                className="input-field" 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">Email (Static)</label>
              <input type="email" value={user?.email} className="input-field opacity-60 pointer-events-none" readOnly />
            </div>
          </div>
          <button 
            onClick={handleProfileSave}
            disabled={saveStatus !== 'IDLE'}
            className="btn-gold flex items-center gap-2"
          >
            {saveStatus === 'SAVING' && <Loader2 size={14} className="animate-spin" />}
            {saveStatus === 'SUCCESS' && <CheckCircle2 size={14} />}
            {saveStatus === 'SUCCESS' ? 'Saved!' : 'Update Profile'}
          </button>
        </div>
      </Card>

      {/* Security */}
      <Card title="Security">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">Change Password</label>
            <div className="flex gap-2">
              <input 
                type="password" 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="New secure password" 
                className="input-field" 
              />
              <button 
                onClick={handlePasswordUpdate}
                disabled={passStatus !== 'IDLE' || !newPassword}
                className="btn-ghost flex items-center gap-2 px-4 border border-[rgba(201,152,42,0.2)]"
              >
                {passStatus === 'SAVING' && <Loader2 size={14} className="animate-spin" />}
                {passStatus === 'SUCCESS' ? 'Updated!' : 'Change'}
              </button>
            </div>
            <p className="text-[10px] text-[#65656b] mt-2 italic flex items-center gap-1">
              <Lock size={10} /> Min 6 characters required
            </p>
          </div>
        </div>
      </Card>

      {/* Team Management - Only for Admins */}
      {isAdmin(user?.role) && (
        <Card title="Team Members">
          <div className="space-y-3 mt-3">
            {STAFF.map((staff) => (
              <div key={staff.id} className="flex items-center justify-between p-3 rounded-xl border border-[rgba(201,152,42,0.08)] hover:border-[rgba(201,152,42,0.2)] transition-all">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold"
                    style={{
                      background: `${ROLE_COLORS[staff.role]}15`,
                      color: ROLE_COLORS[staff.role],
                      border: `1px solid ${ROLE_COLORS[staff.role]}30`,
                    }}
                  >
                    {getInitials(staff.name)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{staff.name}</div>
                    <div className="text-xs text-[#65656b]">{staff.email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className="text-[10px] px-2 py-0.5 rounded-full font-semibold inline-block"
                    style={{
                      color: ROLE_COLORS[staff.role],
                      background: `${ROLE_COLORS[staff.role]}15`,
                      border: `1px solid ${ROLE_COLORS[staff.role]}30`,
                    }}
                  >
                    {staff.role}
                  </div>
                  <div className="text-[10px] text-[#65656b] mt-0.5">{staff.modules.join(', ')}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="btn-ghost mt-4 flex items-center gap-2 text-sm">
            <Users size={14} /> Invite Team Member
          </button>
        </Card>
      )}

      {/* Business Info - Only for Admins */}
      {isAdmin(user?.role) && (
        <Card title="Business Preferences">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">Business Name</label>
              <input type="text" defaultValue="Khaki Business Group" className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">Currency</label>
              <input type="text" defaultValue="TZS" className="input-field" />
            </div>
          </div>
          <button className="btn-gold mt-4">Save Preferences</button>
        </Card>
      )}
    </div>
  );
}
