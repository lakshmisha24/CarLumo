import React, { useState } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Footer from './Footer'
import NotificationBell from './NotificationBell'

export default function Layout() {
  const { user, logout, isBuyer, isSeller, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      style={{
        color: location.pathname === to ? 'var(--accent)' : 'var(--muted)',
        fontWeight: location.pathname === to ? 600 : 400,
        fontSize: '0.875rem',
        transition: 'color 0.2s',
      }}
    >
      {label}
    </Link>
  )

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          padding: '0.75rem 0',
          background: 'rgba(19, 19, 26, 0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link
            to="/"
            style={{
              fontSize: '1.375rem',
              fontWeight: 900,
              color: 'var(--text)',
              textDecoration: 'none',
              letterSpacing: '-0.02em',
            }}
          >
            <span style={{ color: 'var(--accent)' }}>Car</span>Lumo
          </Link>

          {/* Desktop nav */}
          <nav className="hide-mobile" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
            <Link to="/search" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>🔍 Search</Link>
            {user && <Link to="/chat" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>💬 Chat</Link>}

            {user && <NotificationBell />}

            {user ? (
              <>
                {user.role === 'BUYER' && (
                  <>
                    <Link to="/my-bookings" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>📋 Bookings</Link>
                    <Link to="/my-finance" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>💳 Finance</Link>
                  </>
                )}
                {user.role === 'SELLER' && (
                  <>
                    <Link to="/seller" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>📊 Dashboard</Link>
                    <Link to="/seller/listings/new" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>➕ Add Listing</Link>
                    <Link to="/seller/bookings" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>📋 Requests</Link>
                  </>
                )}
                {(user.role === 'ADMIN' || user.is_staff) && (
                  <>
                    <Link to="/admin" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>⚙️ Admin</Link>
                  </>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', background: 'var(--surface-2)', padding: '0.25rem 0.6rem', borderRadius: 20 }}>
                    {user.username || user.email.split('@')[0]} ({user.role})
                  </span>
                  <button onClick={logout} className="btn btn-outline btn-sm" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </>
            )}
          </nav>

          {/* Mobile hamburger */}
          <button
            className="show-mobile"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text)',
              fontSize: '1.5rem',
              padding: '0.25rem',
            }}
            aria-label="Menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            className="show-mobile"
            style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              background: 'var(--surface)',
            }}
          >
            {navLink('/search', '🔍 Search Cars')}
            {user ? (
              <>
                {isBuyer && navLink('/my-bookings', '📋 My Bookings')}
                {isBuyer && navLink('/my-finance', '💳 My Finance')}
                {isSeller && navLink('/seller', '📊 Dashboard')}
                {isSeller && navLink('/seller/listings/new', '➕ Add Listing')}
                {isSeller && navLink('/seller/bookings', '📋 Booking Requests')}
                {isAdmin && navLink('/admin', '⚙️ Admin')}
                <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>{user.email}</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ alignSelf: 'flex-start' }}>
                  Logout
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Register</Link>
              </div>
            )}
          </div>
        )}
      </header>
      <main key={location.pathname} className="animate-fade-in" style={{ flex: 1, padding: '1.5rem 0' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
