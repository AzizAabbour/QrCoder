import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

interface AuthFormValues {
  name?: string;
  email: string;
  password: string;
}

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(
    searchParams.get('mode') === 'register'
  );
  const [error, setError] = useState<string | null>(null);
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>();

  const onSubmit = async (data: AuthFormValues) => {
    setError(null);
    try {
      if (isRegister) {
        await registerUser(data.name || 'User', data.email, data.password);
      } else {
        await login(data.email, data.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FFF1F4]/40 px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-neutral-100 bg-white p-8 shadow-card">
        <div className="text-center">
          <Logo className="text-3xl" />
          <h1 className="mt-4 text-xl font-bold text-[#111111]">
            {isRegister ? 'Create your QRCoder account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isRegister
              ? 'Start turning files into scannable QR codes.'
              : 'Sign in to manage your files and QR codes.'}
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Alex Morgan"
                {...register('name', { required: isRegister })}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FE2C55] focus:ring-2 focus:ring-[#FE2C55]/15"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">Name is required</p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              {...register('email', { required: true })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FE2C55] focus:ring-2 focus:ring-[#FE2C55]/15"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">Email is required</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password', { required: true, minLength: 6 })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FE2C55] focus:ring-2 focus:ring-[#FE2C55]/15"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">
                Password must be at least 6 characters
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FE2C55] py-3 text-sm font-bold text-white shadow-pink hover:bg-[#E02449] disabled:opacity-60 transition"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {isRegister ? 'Create Account' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-neutral-600">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError(null);
            }}
            className="font-bold text-[#FE2C55] hover:underline"
          >
            {isRegister ? 'Sign In' : 'Create one'}
          </button>
        </div>
      </div>
    </div>
  );
}
