import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import useForm from '../../hooks/useForm';
import { validateRegister } from '../../utils/validators';
import Field from '../../components/common/Field';
import Spinner from '../../components/common/Spinner';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const { values, errors, setErrors, submitting, handleChange, handleSubmit } = useForm(
    { name: '', email: '', password: '', confirm: '' },
    validateRegister
  );

  const onSubmit = async (v) => {
    try {
      await register({ name: v.name, email: v.email, password: v.password });
      toast.success('Account created');
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Start organising your team's work.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Field label="Full name" name="name" autoComplete="name" placeholder="Jane Doe"
          value={values.name} onChange={handleChange} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
          value={values.email} onChange={handleChange} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters"
          value={values.password} onChange={handleChange} error={errors.password} />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" placeholder="Repeat password"
          value={values.confirm} onChange={handleChange} error={errors.confirm} />

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Spinner /> : <UserPlus size={17} />}
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:underline dark:text-primary-300">
          Sign in
        </Link>
      </p>
    </>
  );
}
