import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'citizen' | 'officer'>('citizen');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, profile } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn(email, password);

      if (!result) {
        throw new Error('Login failed. Please try again.');
      }

      const { error, profile: signedInProfile } = result;

      if (error) {
        toast.error(error.message || 'Failed to sign in');
        return;
      }

      const actualRole = signedInProfile?.role || profile?.role;
      if (actualRole && actualRole !== role) {
        toast.error(`You are registered as ${actualRole}. Please select the correct role or use the right account.`);
        return;
      }

      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (submitError: any) {
      console.error('Login submit error:', submitError);
      toast.error(submitError?.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg-subtle flex items-center justify-center p-4">
      <div className="absolute inset-0 pattern-dots opacity-10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative"
      >
        <div className="card p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-display font-bold gradient-text">DeepSlot</span>
            </Link>
            <h1 className="text-2xl font-display font-bold text-secondary-900 dark:text-white">
              Welcome Back
            </h1>
            <p className="text-secondary-600 dark:text-secondary-400 mt-2">
              Sign in to continue your property registration
            </p>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setRole('citizen')}
                className={`p-3 rounded-xl text-left border-2 transition ${
                  role === 'citizen'
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                <span className="font-semibold">Citizen</span>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                  Book appointments and view your registration status
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole('officer')}
                className={`p-3 rounded-xl text-left border-2 transition ${
                  role === 'officer'
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                <span className="font-semibold">Officer</span>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                  Manage appointments and verify citizen submissions
                </p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-12"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-12 pr-12"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-secondary-600 dark:text-secondary-400">Remember me</span>
              </label>
              <a href="#" className="text-primary-600 hover:text-primary-700 dark:text-primary-400">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-secondary-600 dark:text-secondary-400">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-secondary-500 dark:text-secondary-400">
            Government of Andhra Pradesh - Property Registration Portal
          </p>
        </div>
      </motion.div>
    </div>
  );
}
