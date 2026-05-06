import { Outlet } from 'react-router-dom';

export const AuthLayout = () => (
  <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
    <div className="w-full max-w-md">
      <Outlet />
    </div>
  </main>
);
