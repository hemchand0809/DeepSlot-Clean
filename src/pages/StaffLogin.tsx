import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2,
  Shield,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';

export default function StaffLogin() {
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { staffSignIn } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!staffId.trim()) {
      toast.error('Please enter your Staff ID');
      return;
    }

    if (!password) {
      toast.error('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      const result = await staffSignIn(
        staffId.trim(),
        password
      );

      if (result.error) {
        toast.error(
          result.error.message ||
            'Invalid Staff ID or password'
        );
        return;
      }

      if (!result.profile) {
        toast.error('Unable to load staff profile');
        return;
      }

      if (result.profile.role !== 'officer') {
        toast.error(
          'This account is not authorized for staff access.'
        );
        return;
      }

      toast.success('Staff login successful!');

      navigate('/dashboard');
    } catch (error: any) {
      console.error('Staff login error:', error);

      toast.error(
        error?.message ||
          'Unable to login. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen gradient-bg-subtle flex items-center justify-center p-4">

      {/* Background */}
      <div className="absolute inset-0 pattern-dots opacity-10" />

      <motion.div
        initial={{
          opacity: 0,
          y: 20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.5,
        }}
        className="w-full max-w-md relative"
      >

        <div className="card p-8">

          {/* Logo */}
          <div className="text-center mb-8">

            <Link
              to="/"
              className="inline-flex items-center gap-3 mb-6"
            >
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">

                <Building2 className="w-7 h-7 text-white" />

              </div>

              <span className="text-2xl font-display font-bold gradient-text">
                DeepSlot
              </span>
            </Link>

            {/* Staff icon */}
            <div className="flex justify-center mb-4">

              <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">

                <Shield className="w-8 h-8 text-primary-600 dark:text-primary-400" />

              </div>

            </div>

            <h1 className="text-2xl font-display font-bold text-secondary-900 dark:text-white">
              Staff Login
            </h1>

            <p className="text-secondary-600 dark:text-secondary-400 mt-2">
              Sign in to manage property registration services
            </p>

          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Staff ID */}
            <div>

              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Staff ID
              </label>

              <div className="relative">

                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />

                <input
                  type="text"
                  value={staffId}
                  onChange={(e) =>
                    setStaffId(e.target.value)
                  }
                  className="input-field pl-12"
                  placeholder="Enter your Staff ID"
                  autoComplete="username"
                  required
                />

              </div>

            </div>

            {/* Password */}
            <div>

              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Password
              </label>

              <div className="relative">

                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />

                <input
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  className="input-field pl-12 pr-12"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >

                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-secondary-400" />
                  ) : (
                    <Eye className="w-5 h-5 text-secondary-400" />
                  )}

                </button>

              </div>

            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between text-sm">

              <label className="flex items-center gap-2 cursor-pointer">

                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />

                <span className="text-secondary-600 dark:text-secondary-400">
                  Remember me
                </span>

              </label>

              <a
                href="#"
                className="text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                Forgot password?
              </a>

            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >

              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Staff Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}

            </button>

          </form>

          {/* Citizen login */}
          <div className="mt-8 pt-6 border-t border-secondary-200 dark:border-secondary-700 text-center">

            <p className="text-sm text-secondary-600 dark:text-secondary-400">
              Are you a citizen?
            </p>

            <Link
              to="/login"
              className="inline-block mt-2 text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
            >
              Citizen Login
            </Link>

          </div>

        </div>

        {/* Footer */}
        <div className="mt-6 text-center">

          <p className="text-sm text-secondary-500 dark:text-secondary-400">
            Government of Andhra Pradesh - Property Registration Portal
          </p>

        </div>

      </motion.div>
    </div>
  );
}