'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/lib/stores';
import { Permission } from '@/lib/types';
import { motion } from 'framer-motion';
import { ShieldOff } from 'lucide-react';

interface PermissionGuardProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({ permission, children, fallback }: PermissionGuardProps) {
  const hasPermission = useAuthStore(state => state.hasPermission);

  if (!hasPermission(permission)) {
    return fallback || null;
  }

  return <>{children}</>;
}

interface RoleGuardProps {
  roles: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ roles, children, fallback }: RoleGuardProps) {
  const user = useAuthStore(state => state.user);

  if (!user || !roles.includes(user.role)) {
    return fallback || null;
  }

  return <>{children}</>;
}

// Access denied page component
export function AccessDenied() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-[400px] text-center p-8"
    >
      <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
        <ShieldOff className="w-10 h-10 text-red-400" />
      </div>
      <h2 className="text-2xl font-bold font-heading text-foreground mb-2">
        Access Denied
      </h2>
      <p className="text-muted-foreground max-w-md">
        You don&apos;t have permission to access this resource. Please contact your administrator if you believe this is a mistake.
      </p>
    </motion.div>
  );
}
