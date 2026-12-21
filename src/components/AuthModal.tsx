import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Compass, CheckCircle2, ShieldAlert } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function AuthModal({ open, initialMode, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [accountType, setAccountType] = useState<'student' | 'provider'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setDone(false);
  }, [initialMode, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setDone(true);
    const label =
      mode === 'signup'
        ? `Account preview created as ${accountType === 'student' ? 'Student' : 'Provider'}.`
        : 'Signed in (frontend preview mode).';
    window.setTimeout(() => {
      onSuccess(label);
      onClose();
    }, 850);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-blue-900 font-bold tracking-tight">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-900 text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>StudMate</span>
            </div>

            <h2 id="auth-modal-title" className="mt-4 text-xl font-semibold text-slate-900">
              {mode === 'signup' ? 'Create your relocation account' : 'Welcome back'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {mode === 'signup'
                ? 'Ready to connect to your Django authentication API.'
                : 'Sign in to access saved corridors and verified inquiries.'}
            </p>

            {/* Segmented Mode Switch */}
            <div className="mt-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Sign In
              </button>
            </div>

            {done ? (
              <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Verified in preview mode. Redirecting…</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
                {mode === 'signup' && (
                  <>
                    <div>
                      <span className="block text-xs font-medium text-slate-700 mb-1.5">
                        I am joining as a
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['student', 'provider'] as const).map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setAccountType(role)}
                            className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                              accountType === role
                                ? 'border-blue-900 bg-blue-50 text-blue-900'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {role === 'student' ? 'Student' : 'Service Provider'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 mb-1">
                        Full name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Priya Nair"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>

                <div>
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>

                {error && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  {mode === 'signup' ? 'Create Account' : 'Sign In'}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
