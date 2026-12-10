import { Lock, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { ROLES } from '../../constants/roles.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

export const AdminLoginPage = () => {
  useDocumentMeta({
    title: 'Admin Login',
    description: 'Authorized sign in for the Academic Journal Admin Dashboard.',
  });

  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated && user?.role === ROLES.SUPER_ADMIN) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = async (values) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const signedInUser = await login(values);
      if (signedInUser?.role !== ROLES.SUPER_ADMIN) {
        setServerError(
          'This portal is restricted to Super Admin accounts. Demo portals are available without sign-in under Demo Mode.'
        );
        setSubmitting(false);
        return;
      }
      const redirectTo = location.state?.from || '/admin';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Sign in failed. Verify your credentials and backend connectivity.';
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-navy-50 text-navy-900">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-navy-900">Administrator Sign In</h1>
        <p className="mt-1 text-sm text-slate-600">
          Access the protected Document Management &amp; Publishing Dashboard.
        </p>
      </div>

      {serverError && (
        <Alert variant="error" title="Authentication Error" className="mb-4">
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="admin-email"
          type="email"
          label="Administrator Email"
          placeholder="admin@example.org"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email address is required.',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Please enter a valid email address.',
            },
          })}
        />

        <Input
          id="admin-password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required.',
          })}
        />

        <Button type="submit" disabled={submitting} className="w-full">
          <LogIn className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Signing in...' : 'Sign In to Admin Dashboard'}
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
        <p>
          Looking for Author, Reviewer, or Editor views?{' '}
          <Link to="/demo/author" className="font-semibold text-teal-700 hover:underline">
            Explore Demo Mode Portals
          </Link>
        </p>
        <p className="mt-2">
          <Link to="/" className="text-navy-800 hover:underline">
            &larr; Return to Public Journal Website
          </Link>
        </p>
      </div>
    </div>
  );
};
