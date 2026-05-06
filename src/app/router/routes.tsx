import { Navigate, createBrowserRouter } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { OwnerDashboardPage } from '../../features/owner/pages/OwnerDashboardPage';
import { OwnerClientManagementPage } from '../../features/owner/pages/OwnerClientManagementPage';
import { ClientDashboardPage } from '../../features/client/pages/ClientDashboardPage';
import { MemberWorkspacePage } from '../../features/member/pages/MemberWorkspacePage';
import { DocumentsPage } from '../../features/documents/pages/DocumentsPage';
import { ChatPage } from '../../features/chat/pages/ChatPage';
import { SettingsPage } from '../../features/settings/pages/SettingsPage';
import { AppHomeRedirect } from './AppHomeRedirect';
import { ProtectedRoute } from './ProtectedRoute';

export const appRouter = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/owner/login',
        element: (
          <LoginPage
            title="Owner Portal Login"
            description="Login as SaaS owner to manage tenants and platform-level controls."
            allowedRoles={['owner']}
          />
        ),
      },
      {
        path: '/app/login',
        element: (
          <LoginPage
            title="Workspace Login"
            description="Login as client admin or member to access your workspace."
            allowedRoles={['admin', 'member']}
          />
        ),
      },
      { path: '/login', element: <Navigate to="/app/login" replace /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['owner', 'admin', 'member']} />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/owner', element: <ProtectedRoute allowedRoles={['owner']} />, children: [{ index: true, element: <OwnerDashboardPage /> }] },
          {
            path: '/owner/clients',
            element: <ProtectedRoute allowedRoles={['owner']} />,
            children: [{ index: true, element: <OwnerClientManagementPage /> }],
          },
          {
            path: '/owner/clients/:clientId',
            element: <ProtectedRoute allowedRoles={['owner']} />,
            children: [{ index: true, element: <OwnerClientManagementPage /> }],
          },
          { path: '/client', element: <ProtectedRoute allowedRoles={['admin']} />, children: [{ index: true, element: <ClientDashboardPage /> }] },
          { path: '/workspace', element: <ProtectedRoute allowedRoles={['member']} />, children: [{ index: true, element: <MemberWorkspacePage /> }] },
          { path: '/documents', element: <ProtectedRoute allowedRoles={['admin', 'member']} />, children: [{ index: true, element: <DocumentsPage /> }] },
          { path: '/chat', element: <ProtectedRoute allowedRoles={['admin', 'member']} />, children: [{ index: true, element: <ChatPage /> }] },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '/', element: <AppHomeRedirect /> },
  { path: '*', element: <Navigate to="/app/login" replace /> },
]);
