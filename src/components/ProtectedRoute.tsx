'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPage?: string;
}

export default function ProtectedRoute({ children, requiredPage }: ProtectedRouteProps) {
  const { user, loading, hasAccessTo } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return; // Esperar a que cargue la autenticación

    // Si no hay usuario, redirigir al login
    if (!user) {
      router.push('/');
      return;
    }

    // Si se especifica una página requerida, verificar acceso
    if (requiredPage && !hasAccessTo(requiredPage)) {
      // Redirigir a tasks si no tiene acceso a la página solicitada
      router.push('/dashboard/tasks');
      return;
    }

    // Si está en el dashboard principal y no es admin, redirigir a tasks
    if (pathname === '/dashboard' && !hasAccessTo('dashboard')) {
      router.push('/dashboard/tasks');
      return;
    }

  }, [user, loading, hasAccessTo, requiredPage, router, pathname]);

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, no mostrar nada (se redirigirá)
  if (!user) {
    return null;
  }

  // Si se especifica una página requerida y no tiene acceso, no mostrar nada (se redirigirá)
  if (requiredPage && !hasAccessTo(requiredPage)) {
    return null;
  }

  // Si está en dashboard principal y no es admin, no mostrar nada (se redirigirá)
  if (pathname === '/dashboard' && !hasAccessTo('dashboard')) {
    return null;
  }

  return <>{children}</>;
}