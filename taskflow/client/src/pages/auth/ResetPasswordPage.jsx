import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useForm from '../../hooks/useForm';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import Field from '../../components/common/Field';
import Spinner from '../../components/common/Spinner';

const validate = ({ password, confirm }) => {
  const e = {};
  if (!password) e.password = 'Password is required';
  else if (password.length < 8) e.password = 'Use at least 8 characters';
  else if (!/\d/.test(password) || !/[a-zA-Z]/.test(password)) e.password = 'Include letters and numbers';
  if (confirm !== password) e.confirm = 'Passwords do not match';
  return e;
};

export default function ResetPasswordPage() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const { values, errors, setErrors, submitting, handleChange, handleSubmit } = useForm(
    { password: '', confirm: '' },
    validate
  );

  const onSubmit = async (v) => {
    try {
      await resetPassword(token, v.password);
      toast.success('Password updated. You are now signed in.');
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Set a new password</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Choose a password you haven't used before.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Field label="New password" name="password" type="password" autoComplete="new-password"
          placeholder="At least 8 characters" value={values.password} onChange={handleChange} error={errors.password} />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password"
          placeholder="Repeat password" value={values.confirm} onChange={handleChange} error={errors.confirm} />
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Spinner /> : <KeyRound size={16} />}
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Link expired?{' '}
        <Link to="/forgot-password" className="font-semibold text-primary-600 hover:underline dark:text-primary-300">
          Request a new one
        </Link>
      </p>
    </>
  );
}
