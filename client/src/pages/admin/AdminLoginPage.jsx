import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export function AdminLoginPage() {
  const { user, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  if (user) {
    return <Navigate to={location.state?.from || '/admin'} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      notify('Welcome to SMILE Lab Admin CMS', 'success');
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Invalid credentials'));
    }
  };

  return (
    <div className="min-h-screen bg-[#06122e] flex items-center justify-center p-4">
      <PageMeta title="Admin Login" />
      <div className="max-w-md w-full bg-white rounded-2xl p-7 sm:p-8 shadow-2xl border-t-[6px] border-[#5bb02a]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#0b2a5e] text-[#9be06a] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl text-[#0b2a5e]">
              SMILE Lab Admin CMS
            </h1>
            <p className="text-xs text-slate-500">Dhirubhai Ambani University, Gandhinagar</p>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-sm"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
              Administrator Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              placeholder="admin@smilelab.local"
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#5bb02a]"
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#5bb02a]"
            />
            {errors.password && (
              <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[46px] rounded-lg bg-[#0b2a5e] hover:bg-[#12397c] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {isSubmitting ? 'Signing in...' : 'Sign in securely'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Cookie + CSRF protected session</span>
          <Link to="/" className="text-[#2f7d12] font-semibold hover:underline">
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
