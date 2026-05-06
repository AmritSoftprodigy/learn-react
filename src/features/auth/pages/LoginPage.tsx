import { Card } from '../../../shared/ui';
import { LoginForm } from '../components/LoginForm';

interface LoginPageProps {
  title: string;
  description: string;
  allowedRoles: Array<'owner' | 'admin' | 'member'>;
}

export const LoginPage = ({ title, description, allowedRoles }: LoginPageProps) => (
  <Card title={title} description={description}>
    <LoginForm allowedRoles={allowedRoles} />
  </Card>
);
