import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { user, login, signUp, isConfigured, enterPreviewMode } = useAuth();
  const navigate = useNavigate();

  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [forgotPass, setForgotPass] = useState(false);
  const { resetPassword } = useAuth();

  if (user) return <Navigate to="/" replace />;

  const handleForgotPass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    const result = await resetPassword(email);
    setIsSubmitting(false);
    if (result.success) {
      setSuccessMsg('Paasword reset link sent! Check your email.');
    } else {
      setError(result.error || 'Failed to send reset link');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    
    try {
      if (isRegistering) {
        const result = await signUp(email, password, fullName);
        if (result.success) {
          if (result.message) {
            setSuccessMsg(result.message);
          } else {
            navigate('/');
          }
        } else {
          setError(result.error || 'Registration failed');
        }
      } else {
        const result = await login(email, password);
        if (result.success) {
          navigate('/');
        } else {
          setError(result.error || 'Login failed');
        }
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative orbs */}
      <div
        className="absolute top-1/4 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #c9982a, transparent)' }}
      />
      <div
        className="absolute bottom-1/4 -right-40 w-96 h-96 rounded-full opacity-8 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #c9982a, transparent)' }}
      />

      {/* Gold grid lines */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(201,152,42,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,152,42,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-lg">
          <div
            className="w-32 h-32 rounded-full overflow-hidden flex items-center justify-center mx-auto mb-6 border-2 border-white/10 relative"
            style={{
              background: '#0a0a0b',
              boxShadow: '0 0 50px rgba(255,191,0,0.05)',
            }}
          >
            <img src="/logo.png" alt="Khaki Media Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Khaki Media
          </h1>
          <p className="text-[#65656b] text-[10px] sm:text-xs mt-2 tracking-[0.3em] uppercase">
            Management Suite
          </p>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'linear-gradient(145deg, #1c1c1f 0%, #141416 100%)',
            border: '1px solid rgba(201,152,42,0.15)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }}
        >
          {!isConfigured && (
            <div className="mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-3 text-amber-400 font-semibold mb-2">
                <span className="text-xl">⚠️</span> Supabase Setup Required
              </div>
              <p className="text-[#8c8c91] text-xs leading-relaxed">
                Connect your business database by adding your credentials to the <code className="text-amber-200/70">.env</code> file. 
              </p>
              <div className="mt-4 flex gap-2">
                <button 
                  onClick={enterPreviewMode}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-wider transition-colors border border-amber-500/20"
                >
                  Enter Preview Mode
                </button>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
              {successMsg}
            </div>
          )}

          {forgotPass ? (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="text-white font-semibold text-lg">Reset Password</h2>
                <p className="text-[#65656b] text-sm mt-1">Enter your email to receive a reset link</p>
              </div>
              <form onSubmit={handleForgotPass} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-9"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-gold h-11 rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Sending...</> : 'Send Reset Link'}
                </button>
              </form>
              <button 
                onClick={() => { setForgotPass(false); setError(''); setSuccessMsg(''); }}
                className="w-full text-center text-[#8c8c91] text-xs hover:text-white transition-colors mt-4"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-white font-semibold text-lg">{isRegistering ? 'Create new account' : 'Welcome back'}</h2>
                <p className="text-[#65656b] text-sm mt-1">{isRegistering ? 'Register to access the dashboard' : 'Sign in to your business dashboard'}</p>
              </div>


          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <div>
                <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field pl-9"
                    placeholder="John Doe"
                    required={isRegistering}
                  />
                </div>
              </div>
            )}
            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-9"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-[#8c8c91] uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65656b]" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-9 pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#65656b] hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isConfigured}
              className={`w-full flex items-center justify-center gap-2 mt-2 h-11 transition-all rounded-xl font-bold ${
                isConfigured 
                  ? 'btn-gold' 
                  : 'bg-[#1c1c1f] text-[#3d3d42] border border-[#2a2a2d] cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <><Loader2 size={16} className="animate-spin" /> Authenticating...</>
              ) : (
                isRegistering ? 'Create Account' : 'Sign In to Dashboard'
              )}
            </button>
            {!isRegistering && (
              <div className="text-right">
                <button 
                  type="button"
                  onClick={() => { setForgotPass(true); setError(''); setSuccessMsg(''); }}
                  className="text-[10px] text-[#65656b] hover:text-[#c9982a] transition-colors uppercase tracking-widest"
                >
                  Forgot Password?
                </button>
              </div>
            )}
          </form>

          <div className="mt-4 text-center">
            <button 
              onClick={() => { setIsRegistering(!isRegistering); setError(''); setSuccessMsg(''); }}
              className="text-[#8c8c91] text-xs hover:text-[#c9982a] transition-colors"
            >
              {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>
          </>
          )}

          {/* Demo accounts hint */}
          <div className="mt-8 pt-6 border-t border-[rgba(201,152,42,0.1)] text-center">
            <p className="text-[10px] text-[#3d3d42] uppercase tracking-widest mb-3">Enterprise Business Suite</p>
            <div className="flex justify-center gap-4 text-[#65656b] text-[10px]">
              <span>Studio</span>
              <span>Timber</span>
              <span>Transport</span>
            </div>
          </div>
        </div>

        <p className="text-center text-[#3d3d42] text-xs mt-6">
          © {new Date().getFullYear()} Khaki Business Group. All rights reserved.
        </p>
      </div>
    </div>
  );
}
