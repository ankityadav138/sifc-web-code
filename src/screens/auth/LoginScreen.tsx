import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

import { images } from '../../assets';
import { loginApi } from '../../api/auth.api';
import useAuthStore from '../../store/auth.store';

type LoginForm = {
  phone: string;
  password: string;
};

const LoginScreen = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    defaultValues: { phone: '', password: '' },
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
  });

  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data: LoginForm) => {
    try {
      const response = await loginApi(data);
      setAuth(response.data);
      navigate('/dashboard', { replace: true });
    } catch (error: any) {
      console.error('Login error:', error);
      window.alert(error?.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="flex min-h-full flex-col bg-slate-100">
      {/* Header */}
      <div className="relative overflow-hidden rounded-b-[28px] bg-blue-900 px-6 pt-10 pb-12 text-center">
        <div className="absolute -right-16 -top-20 h-[220px] w-[200px] rounded-full bg-white/5" />
        <div className="absolute -left-8 -bottom-10 h-[140px] w-[140px] rounded-full bg-white/5" />

        <div className="mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-white shadow-lg">
          <img src={images.sifclogo} alt="Logo" className="h-[52px] w-[52px] rounded-[10px] object-contain" />
        </div>
        <h1 className="text-2xl font-bold tracking-wide text-white">SIFC</h1>
        <p className="mt-1 text-[13px] text-white/75">Sign in to continue</p>
      </div>

      {/* Card */}
      <div className="mx-auto -mt-6 w-full max-w-md flex-1 px-5 pb-8">
        <div className="rounded-[20px] bg-white p-6 shadow-xl">
          <h2 className="mb-1.5 text-[22px] font-bold text-slate-900">Welcome back</h2>
          <p className="mb-6 text-sm text-slate-500">
            Enter your credentials to access your account
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Phone */}
            <label className="mb-2 block text-[13px] font-semibold text-slate-900">
              Phone Number
            </label>
            <Controller
              control={control}
              name="phone"
              rules={{
                required: 'Phone number is required',
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: 'Enter a valid 10-digit phone number',
                },
              }}
              render={({ field }) => (
                <div
                  className={`flex h-[52px] items-center rounded-xl border bg-slate-50 ${
                    errors.phone ? 'border-red-500 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <span className="pl-4 pr-2.5 text-[15px] font-semibold text-slate-900">+91</span>
                  <span className="h-6 w-px bg-slate-200" />
                  <input
                    {...field}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    className="h-full w-full bg-transparent px-3 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              )}
            />
            {errors.phone && (
              <p className="ml-1 mt-1.5 text-xs text-red-600">{errors.phone.message}</p>
            )}

            {/* Password */}
            <label className="mb-2 mt-4 block text-[13px] font-semibold text-slate-900">
              Password
            </label>
            <Controller
              control={control}
              name="password"
              rules={{
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              }}
              render={({ field }) => (
                <div
                  className={`flex h-[52px] items-center rounded-xl border bg-slate-50 ${
                    errors.password ? 'border-red-500 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <input
                    {...field}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="h-full w-full bg-transparent pl-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="px-4 text-blue-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}
            />
            {errors.password && (
              <p className="ml-1 mt-1.5 text-xs text-red-600">{errors.password.message}</p>
            )}

            <div className="mb-5 mt-3.5 text-right">
              <button type="button" className="text-[13px] font-semibold text-blue-600">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-[52px] w-full items-center justify-center rounded-xl bg-blue-600 text-base font-bold tracking-wide text-white shadow-md transition hover:bg-blue-700 disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="mt-7 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} SIFC. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
