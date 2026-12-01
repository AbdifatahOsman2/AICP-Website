'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';

const NAV_SECTIONS = [
  { href: '/admin',         icon: 'fas fa-bullhorn', label: 'Announcements' },
  { href: '/admin/preview', icon: 'fas fa-eye',   label: 'Visual Editor' },
];

export function AdminTopBar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth).catch(() => {});
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Accept: 'application/json' },
      });
    } finally {
      window.location.assign('/');
    }
  }

  const userInitial = userEmail ? userEmail[0].toUpperCase() : 'A';
  const isVisualEditor = pathname.startsWith('/admin/preview');

  return (
    <header className="admin-topbar">
      {/* Left: logo + nav */}
      <div className="admin-topbar-left">
        <Link href="/admin" className="admin-topbar-logo">
          <i className="fas fa-mosque" />
          <span>AICP <span className="admin-topbar-logo-cms">CMS</span></span>
        </Link>

        <nav className="admin-topbar-nav">
          {NAV_SECTIONS.map(item => {
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-topbar-nav-link${isActive ? ' active' : ''}`}
                title={item.label}
              >
                <i className={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {isVisualEditor && (
        <p className="admin-topbar-mobile-note">
          Visual editor is better on PC than mobile
        </p>
      )}

      {/* Right: user + actions */}
      <div className="admin-topbar-right">
        <Link href="/" target="_blank" className="admin-topbar-action" title="View public site">
          <i className="fas fa-arrow-up-right-from-square" />
          <span>Live Site</span>
        </Link>

        <div className="admin-topbar-user" onClick={() => setMenuOpen(o => !o)}>
          <div className="admin-topbar-avatar">{userInitial}</div>
          <span className="admin-topbar-email">{userEmail}</span>
          <i className={`fas fa-chevron-down admin-topbar-chevron${menuOpen ? ' open' : ''}`} />

          {menuOpen && (
            <div className="admin-topbar-dropdown">
              <div className="admin-topbar-dropdown-email">{userEmail}</div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="admin-topbar-dropdown-item danger"
              >
                <i className="fas fa-right-from-bracket" />
                {loggingOut ? 'Logging out…' : 'Log Out'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
