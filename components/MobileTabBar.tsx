'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

function TabIcon({ name }: { name: 'home' | 'practice' | 'mock' | 'saved' }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, className: 'h-4 w-4', 'aria-hidden': true as const };
  if (name === 'home') {
    return <svg {...common}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" /></svg>;
  }
  if (name === 'practice') {
    return <svg {...common}><path d="M7 4h7l5 5v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" /><path d="M14 4v5h5M8 13h8M8 17h5" /></svg>;
  }
  if (name === 'mock') {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>;
  }
  return <svg {...common}><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3-6 3V5a1 1 0 0 1 1-1Z" /></svg>;
}

const items = [
  { href: '/', label: 'Home', icon: 'home' as const, match: (path: string) => path === '/' },
  { href: '/practice', label: 'Practice', icon: 'practice' as const, match: (path: string) => path.startsWith('/practice') },
  { href: '/mock-test', label: 'Mock', icon: 'mock' as const, match: (path: string) => path.startsWith('/mock-test') },
  { href: '/saved-cards', label: 'Saved', icon: 'saved' as const, match: (path: string) => path.startsWith('/saved-cards'), needsUser: true },
] as const;

export default function MobileTabBar() {
  const pathname = usePathname() || '/';
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => setSignedIn(!!user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (pathname.startsWith('/choose-language') || pathname === '/download' || pathname.startsWith('/admin')) {
    return null;
  }

  const visible = items.filter((item) => !('needsUser' in item && item.needsUser) || signedIn);

  return (
    <nav className="lt-tabbar md:hidden" aria-label="Primary">
      {visible.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-active={active}
            className={cn('lt-tabbar-link flex-col gap-0.5 text-[11px]', active && 'is-active')}
          >
            <TabIcon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
