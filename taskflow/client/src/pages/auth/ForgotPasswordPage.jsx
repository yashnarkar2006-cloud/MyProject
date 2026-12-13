import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, MailCheck, Send } from 'lucide-react';
import useForm from '../../hooks/useForm';
import { validateEmailOnly } from '../../utils/validators';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../api/axios';
import Field from '../../components/common/Field';
import Spinner from '../../components/common/Spinner';

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState(null);
  const { values, errors, submitting, handleChange, handleSubmit } = useForm({ email: '' }, validateEmailOnly);

  const onSubmit = async (v) => {
    try {
      await authService.forgotPassword(v.email);
      setSentTo(v.email);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <Link to="/login" className="mb-8 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary-600">
        <ArrowLeft size={15} /> Back to sign in
      </Link>

      {sentTo ? (
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-500/10">
            <MailCheck size={26} />
          </span>
          <h1 className="mt-5 text-2xl font-bold">Check your email</h1>
          <p className="mt-2 text-sm text-slate-500">
            If an account exists for <strong>{sentTo}</strong>, a reset link has been generated.
          </p>
          <p className="mt-4 rounded-xl bg-primary-50 p-3 text-left text-xs text-primary-700 dark:bg-primary-500/10 dark:text-primary-200">
            Email sending is not configured yet. For now the reset link is printed in the <strong>server terminal</strong>.
            Copy it into your browser.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-bold tracking-tight">Forgot password?</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter your email and we'll create a reset link.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <Field label="Email" name="email" type="email" placeholder="you@company.com"
              value={values.email} onChange={handleChange} error={errors.email} />
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? <Spinner /> : <Send size={16} />}
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        </>
      )}
    </>
  );
}
