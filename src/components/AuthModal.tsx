import React, { useState } from 'react';
import {
  X,
  User,
  Store,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Phone,
  Building2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';
import { FitszLogo } from './FitszLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    loginWithGoogle,
    signUpWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    authModalMode,
    setAuthModalMode,
    authModalPrompt,
  } = useStore();

  // Step 1: Role selection ('shopper' vs 'vendor')
  // Step 2: Auth method selection (Google vs Email)
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const isSignIn = authModalMode === 'signin';

  const resetForm = () => {
    setStep(1);
    setEmail('');
    setPassword('');
    setFullName('');
    setBrandName('');
    setPhone('');
    setErrorMessage(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleRoleSelected = (role: UserRole) => {
    setSelectedRole(role);
    setStep(2);
    setErrorMessage(null);
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      if (isSignIn) {
        await loginWithGoogle(selectedRole);
      } else {
        await signUpWithGoogle(selectedRole);
      }
      handleClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsLoading(true);

    try {
      if (isSignIn) {
        if (!email || !password) {
          throw new Error('Please enter both your email address and password.');
        }
        const result = await loginWithEmail(email, password);
        if (!result.success) {
          throw new Error(result.message || 'Invalid email or password.');
        }
        handleClose();
      } else {
        if (!email || !password || !fullName) {
          throw new Error('Please provide your full name, email address, and a secure password.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        if (selectedRole === 'vendor' && !brandName) {
          throw new Error('Please provide your fashion brand name to set up your studio.');
        }
        const result = await signUpWithEmail({
          email,
          password,
          fullName,
          role: selectedRole,
          brandName: selectedRole === 'vendor' ? brandName : undefined,
          phone,
        });
        if (!result.success) {
          throw new Error(result.message || 'Failed to create account.');
        }
        if (result.needsConfirmation) {
          setInfoMessage(result.message || 'Check your email to confirm your account, then sign in.');
          return;
        }
        handleClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0A0506]/85 backdrop-blur-md transition-opacity"
        onClick={handleClose}
      />

      {/* Centred Glass Card */}
      <div className="relative z-10 w-full max-w-md glass-surface rounded-[32px] p-6 sm:p-8 border border-[#D4AF37]/35 shadow-2xl space-y-6 my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header Strip with Close */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <FitszLogo size="sm" />
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-[#F4EBDD] hover:text-[#D4AF37]"
            aria-label="Close authentication modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Prompt Alert if triggered from checkout */}
        {authModalPrompt && (
          <div className="p-3.5 rounded-2xl bg-[#5E1226]/40 border border-[#D4AF37]/35 text-xs text-[#F4EBDD] flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <p className="leading-relaxed">{authModalPrompt}</p>
          </div>
        )}

        {/* Sign In vs Sign Up Tabs */}
        <div className="flex items-center p-1 rounded-2xl glass-card border-[#D4AF37]/30">
          <button
            onClick={() => {
              setAuthModalMode('signin');
              setStep(1);
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
              isSignIn
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm'
                : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setAuthModalMode('signup');
              setStep(1);
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
              !isSignIn
                ? 'bg-gradient-to-r from-[#EFD78A] via-[#D4AF37] to-[#B08A25] text-[#1A0A0F] shadow-sm'
                : 'text-[#CDBBA8] hover:text-[#F4EBDD]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-xs text-[#E7A3A3] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {infoMessage && (
          <div className="p-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-xs text-[#F4EBDD] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D4AF37]" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* STEP 1: ROLE SELECTION (Shopper vs Brand Owner) */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-serif font-bold text-[#F4EBDD]">
                {isSignIn ? 'Choose how you want to sign in' : 'Create your account'}
              </h2>
              <p className="text-xs text-[#CDBBA8]">
                Select your role to access personalized shopping or brand studio tools.
              </p>
            </div>

            {/* Shopper / Brand owner role toggle cards */}
            <div className="space-y-3 pt-2">
              {/* Option A: Shopper / User */}
              <button
                onClick={() => handleRoleSelected('buyer')}
                className="w-full p-4 rounded-2xl glass-card border-[#D4AF37]/30 hover:border-[#D4AF37] transition-all text-left flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] group-hover:scale-105 transition-transform">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-[#F4EBDD] group-hover:text-[#E8CB7A]">
                      Continue as Shopper
                    </h3>
                    <p className="text-[11px] text-[#CDBBA8]">
                      Discover streetwear, direct order drops, and track nationwide dispatch.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>

              {/* Option B: Brand Owner / Vendor */}
              <button
                onClick={() => handleRoleSelected('vendor')}
                className="w-full p-4 rounded-2xl glass-card border-[#D4AF37]/30 hover:border-[#D4AF37] transition-all text-left flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full glass-pill border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] group-hover:scale-105 transition-transform">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-[#F4EBDD] group-hover:text-[#E8CB7A]">
                      Continue as Brand Owner
                    </h3>
                    <p className="text-[11px] text-[#CDBBA8]">
                      Set up your brand page, list your pieces, and receive buyer orders.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: AUTH METHOD SELECTION (Google or Email) */}
        {step === 2 && (
          <div className="space-y-4">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:text-[#E8CB7A] font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change role ({selectedRole === 'vendor' ? 'Brand Owner' : 'Shopper'})</span>
            </button>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-serif font-bold text-[#F4EBDD]">
                {isSignIn
                  ? `Sign in as ${selectedRole === 'vendor' ? 'Brand Owner' : 'Shopper'}`
                  : `Sign up as ${selectedRole === 'vendor' ? 'Brand Owner' : 'Shopper'}`}
              </h2>
            </div>

            {/* Google Authentication Button */}
            <button
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-full glass-card border-[#D4AF37]/40 hover:border-[#D4AF37] text-xs font-bold text-[#F4EBDD] flex items-center justify-center gap-3 transition-all min-h-[44px]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-[10px] uppercase font-bold text-[#CDBBA8]">
                Or with email
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5 text-xs">
              {!isSignIn && (
                <>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[#F4EBDD] block">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Alapini"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>

                  {selectedRole === 'vendor' && (
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-[#F4EBDD] block">
                        Nigerian Fashion Brand Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Severe Nature, Vivendii, WAF"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[#F4EBDD] block">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="+234 800 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#F4EBDD] block">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full glass-card px-3.5 py-2.5 rounded-xl border-[#D4AF37]/30 text-[#F4EBDD] placeholder-[#CDBBA8]/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-gold w-full py-3 text-xs font-bold uppercase tracking-wider min-h-[44px]"
              >
                {isLoading
                  ? 'Verifying...'
                  : isSignIn
                  ? `Sign In as ${selectedRole === 'vendor' ? 'Brand' : 'Shopper'}`
                  : `Create ${selectedRole === 'vendor' ? 'Brand Studio' : 'Shopper Account'}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
