import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import useForm from '../../hooks/useForm';
import { validateLogin } from '../../utils/validators';
import Field from '../../components/common/Field';
import Spinner from '../../components/common/Spinner';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const { values, errors, setErrors, submitting, handleChange, handleSubmit } = useForm(
    { email: '', password: '' },
    validateLogin
  );

  const onSubmit = async (v) => {
    try {
      await login(v);
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to manage your tasks.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
          value={values.email} onChange={handleChange} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password"
          value={values.password} onChange={handleChange} error={errors.password} />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-300">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Spinner /> : <LogIn size={17} />}
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        New here?{' '}
        <Link to="/register" className="font-semibold text-primary-600 hover:underline dark:text-primary-300">
          Create an account
        </Link>
      </p>
    </>
  );
}
