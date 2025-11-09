
'use client';

import React, { useMemo, type ReactNode, useEffect } from 'react';
import { FirebaseProvider, useUser } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';

const AUTH_ROUTES = ['/login', '/signup', '/forgot-password'];
const isAuthRoute = (pathname: string) => AUTH_ROUTES.includes(pathname);

function AuthGate({ children }: { children: ReactNode }) {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // If user data is still loading, do nothing.
        if (isUserLoading) {
            return;
        }
        
        const userIsAuthenticated = user && !user.isAnonymous;
        const onAuthRoute = isAuthRoute(pathname);

        // If user is authenticated...
        if (userIsAuthenticated) {
            // ...and they are on an auth route (login/signup), redirect to home.
            if (onAuthRoute) {
                router.replace('/');
            }
        // If user is not authenticated...
        } else {
            // ...and they are not on an auth route, redirect to login.
            if (!onAuthRoute) {
                router.replace('/login');
            }
        }
    }, [user, isUserLoading, router, pathname]);

    // Show a loading screen while checking auth state, except on auth routes
    if (isUserLoading && !isAuthRoute(pathname)) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }
    
    return <>{children}</>;
}


interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      <AuthGate>
        {children}
      </AuthGate>
    </FirebaseProvider>
  );
}
