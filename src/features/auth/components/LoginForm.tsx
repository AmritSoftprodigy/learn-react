import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Button, FormField, Input } from '../../../shared/ui';
import { ApiError } from '../../../shared/api';
import type { UserRole } from '../../../shared/types/auth';

interface LoginFormState {
  email: string;
  password: string;
}

const INITIAL_STATE: LoginFormState = {
  email: '',
  password: '',
};

interface LoginFormProps {
  allowedRoles: UserRole[];
}

export const LoginForm = ({ allowedRoles }: LoginFormProps) => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const [form, setForm] = useState<LoginFormState>(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const loggedInUser = await login(form);
      const resolvedRole = loggedInUser.role;

      if (!allowedRoles.includes(resolvedRole)) {
        logout();
        setError('Use the correct login portal for your role.');
        return;
      }

      if (resolvedRole === 'owner') {
        navigate('/owner', { replace: true });
      } else if (resolvedRole === 'admin') {
        navigate('/client', { replace: true });
      } else {
        navigate('/workspace', { replace: true });
      }
    } catch (submissionError) {
      if (submissionError instanceof ApiError && submissionError.status === 401) {
        setError('Invalid credentials.');
      } else if (submissionError instanceof Error) {
        setError(submissionError.message);
      } else {
        setError('Unable to login. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <FormField label="Email" error={error ?? undefined}>
        <Input
          type="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
      </FormField>
      <FormField label="Password">
        <Input
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          required
        />
      </FormField>
      <Button className="w-full" type="submit" isLoading={isSubmitting}>
        Sign In
      </Button>
    </form>
  );
};
