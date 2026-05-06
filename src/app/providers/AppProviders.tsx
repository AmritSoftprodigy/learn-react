import type { PropsWithChildren } from 'react';
import { AuthProvider } from './AuthProvider';

export const AppProviders = ({ children }: PropsWithChildren) => <AuthProvider>{children}</AuthProvider>;
