'use client';

import { useUser } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { onIdTokenChanged } from 'firebase/auth';
import { useAuth } from '@/firebase';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { MainSidebar } from "@/components/main-sidebar";
import { Header } from "@/components/header";


function setCookie(name: string, value: string, days: number) {
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = '; expires=' + date.toUTCString();
  }
  document.cookie = name + '=' + (value || '') + expires + '; path=/';
}

function eraseCookie(name: string) {
  document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (user) {
        const token = await user.getIdToken();
        setCookie('firebaseAuthToken', token, 1);
      } else {
        eraseCookie('firebaseAuthToken');
      }
    });

    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!user && !isAuthPage) {
      router.replace('/login');
    } else if (user && isAuthPage) {
      router.replace('/');
    }
  }, [user, loading, router, pathname]);
  
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // When the back button is pressed, always navigate to the dashboard.
      // We use replace to not add a new entry to the history stack.
      router.replace('/');
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [router]);
  
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        جاري التحميل...
      </div>
    );
  }

  if (isAuthPage) {
    return <>{children}</>;
  }
  
  if (user) {
     return (
      <SidebarProvider>
        <div className="flex min-h-screen">
          <Sidebar>
            <MainSidebar />
          </Sidebar>
          <SidebarInset className="flex-1">
            <Header />
            <main className="p-4 sm:p-6 lg:p-8">{children}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <div className="flex h-screen items-center justify-center">
      جاري التحميل...
    </div>
  );
}
