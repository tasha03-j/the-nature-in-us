import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, Server, Info, ArrowRight, Eye, EyeOff, UserPlus, ShieldAlert } from 'lucide-react';
import { fetchAdminEmail, registerAdmin } from '../../lib/firebaseService';

interface AdminLoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  isFirebase: boolean;
  error: string | null;
}

export default function AdminLogin({ onLogin, isFirebase, error }: AdminLoginProps) {
  const [isFirstTimeSetup, setIsFirstTimeSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [configuredAdminEmail, setConfiguredAdminEmail] = useState<string | null>(null);

  // Check setup status on mount
  useEffect(() => {
    async function checkAdminSetup() {
      try {
        const adminEmail = await fetchAdminEmail();
        setConfiguredAdminEmail(adminEmail);
        setIsFirstTimeSetup(!adminEmail);
      } catch (err) {
        console.error('Failed to verify admin status:', err);
        setIsFirstTimeSetup(true); // default to setup if failed
      }
    }
    checkAdminSetup();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) return;

    if (isFirstTimeSetup) {
      if (password !== confirmPassword) {
        setActionError('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setActionError('Password must be at least 6 characters long.');
        return;
      }

      setIsLoading(true);
      try {
        await registerAdmin(trimmedEmail, password);
        // Successful registration, now auto-login or trigger parent onLogin
        await onLogin(trimmedEmail, password);
      } catch (err: any) {
        setActionError(err.message || 'Registration failed.');
      } finally {
        setIsLoading(false);
      }
    } else {
      // Normal Login
      setIsLoading(true);
      try {
        await onLogin(trimmedEmail, password);
      } catch (err: any) {
        setActionError(err.message || 'Login failed.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (isFirstTimeSetup === null) {
    return (
      <div className="max-w-md mx-auto py-24 text-center">
        <span className="w-8 h-8 rounded-full border-2 border-sage-dark/30 border-t-sage-dark animate-spin inline-block" />
        <p className="font-sans text-xs text-sage-dark/60 mt-3">Verifying portal authorization state...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="bg-white border border-earth-beige/80 rounded-3xl p-8 shadow-sm space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sage-light flex items-center justify-center mx-auto text-sage-dark mb-2">
            {isFirstTimeSetup ? <UserPlus size={20} /> : <Lock size={20} />}
          </div>
          <h2 className="font-serif text-2xl font-bold text-earth-dark">
            {isFirstTimeSetup ? 'First-Time Setup' : 'CMS Admin Portal'}
          </h2>
          <p className="font-sans text-xs text-sage-dark/70 font-light max-w-[280px] mx-auto leading-relaxed">
            {isFirstTimeSetup 
              ? 'Create your master administrator account. This personal email and password will be your unique key.' 
              : 'Sign in to access your dashboard. Unauthorized accounts are strictly locked out.'}
          </p>
        </div>

        {(error || actionError) && (
          <div className="p-4 rounded-xl bg-terracotta-light/40 border border-terracotta-medium/20 text-terracotta-dark font-sans text-xs flex items-start gap-2.5">
            <ShieldAlert size={14} className="mt-0.5 shrink-0" />
            <span className="leading-normal">{error || actionError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-semibold">
              Master Admin Email
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
                <Mail size={15} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@domain.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-earth-beige/15 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none text-earth-dark placeholder:text-sage-dark/30 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-semibold">
              Master Password
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
                <Lock size={15} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isFirstTimeSetup ? "Create secure password" : "Enter master password"}
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-earth-beige/15 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none text-earth-dark placeholder:text-sage-dark/30 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sage-dark/40 hover:text-sage-dark transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {isFirstTimeSetup && (
              <p className="font-sans text-[9px] text-sage-dark/50 leading-relaxed mt-1">
                Must be at least 6 characters. This is encrypted securely.
              </p>
            )}
          </div>

          {isFirstTimeSetup && (
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-sage-dark font-semibold">
                Confirm Master Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage-dark/40">
                  <Lock size={15} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat master password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-earth-beige/15 border border-earth-beige focus:border-sage-medium focus:ring-1 focus:ring-sage-medium/20 text-sm font-sans focus:outline-none text-earth-dark placeholder:text-sage-dark/30 transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-sage-dark hover:bg-sage-deep text-earth-sand rounded-xl font-sans text-sm font-semibold tracking-wide transition-all duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-5 h-5 rounded-full border-2 border-earth-sand/30 border-t-earth-sand animate-spin" />
            ) : (
              <>
                <span>{isFirstTimeSetup ? 'Register & Setup Portal' : 'Enter Dashboard'}</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        <div className="border-t border-earth-beige/50 pt-5 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-earth-beige/10 border border-earth-beige/40 font-sans text-[10px] text-sage-dark/70">
            <Server size={10} className={isFirebase ? 'text-emerald-600' : 'text-amber-600'} />
            <span>Database Mode: <strong>{isFirebase ? 'Cloud (Firebase)' : 'Local Offline'}</strong></span>
          </div>
          {isFirstTimeSetup && (
            <p className="font-sans text-[10px] text-sage-dark/50 font-light mt-3 leading-relaxed max-w-[280px] mx-auto">
              You are initializing the site settings. Your credentials will be saved directly to the connected database layer.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
