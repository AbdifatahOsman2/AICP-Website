'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';

const NAV_ITEMS = [
  { href: '/admin',         icon: 'fas fa-bullhorn', label: 'Announcements' },
  { href: '/admin/preview', icon: 'fas fa-eye',   label: 'Visual Editor' },
];

export function AdminSidebar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth).catch(() => {});
      await fetch('/api/auth/logout', {
        method:  'POST',
        headers: { Accept: 'application/json' },
      });
    } finally {
      window.location.assign('/');
    }
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        <i className="fas fa-mosque" />
        <span>AICP CMS</span>
      </div>

      {userEmail && (
        <div className="admin-user-pill" title={userEmail}>
          {userEmail}
        </div>
      )}

      <nav className="admin-nav">
        {NAV_ITEMS.map(item => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <i className={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <Link href="/" className="admin-nav-link">
          <i className="fas fa-arrow-up-right-from-square" />
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="admin-logout-btn"
        >
          <i className="fas fa-right-from-bracket" />
          <span>{loggingOut ? 'Logging out…' : 'Log Out'}</span>
        </button>
      </div>
    </aside>
  );
}
