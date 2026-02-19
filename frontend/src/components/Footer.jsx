import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '3rem 0 1.5rem',
        marginTop: '3rem',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              <span style={{ color: 'var(--accent)' }}>Car</span>Lumo
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>
              India's smartest used car marketplace. Verified listings, transparent pricing, and easy
              financing — all in one place.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Explore
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/search" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Search Cars</Link>
              <Link to="/search?fuel_type=ELECTRIC" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Electric Cars</Link>
              <Link to="/search?max_price=500000" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Budget Cars</Link>
              <Link to="/search?sort=-health_score" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Top Rated</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Sell
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/register" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Become a Seller</Link>
              <Link to="/seller" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Seller Dashboard</Link>
              <Link to="/seller/listings/new" style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>List Your Car</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Support
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>help@carlumo.in</span>
              <span style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>+91 98765 43210</span>
              <span style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Mon–Sat, 9AM–7PM</span>
            </div>
          </div>
        </div>
        <hr className="divider" style={{ margin: '0 0 1rem' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>
            © 2026 CarLumo. All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>Privacy</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>Terms</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
