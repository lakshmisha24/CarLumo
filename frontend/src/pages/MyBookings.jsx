import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/bookings/')
      .then(({ data }) => setBookings(data.results || data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem' }}>
        <div className="skeleton" style={{ height: 40, width: 200, marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: 100, borderRadius: 'var(--radius)', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: 100, borderRadius: 'var(--radius)', marginBottom: '1rem' }} />
      </div>
    )
  }

  return (
    <div className="container animate-fade-in">
      <h1 className="section-title">My Bookings</h1>

      {bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📅</span>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No bookings yet</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
            Book a test drive or inspection for your dream car today.
          </p>
          <Link to="/search" className="btn btn-primary">
            Browse Cars
          </Link>
        </div>
      ) : (
        <div className="grid-cards" style={{ gridTemplateColumns: '1fr' }}>
          {bookings.map((booking) => (
            <div key={booking.id} className="card" style={{ display: 'flex', gap: '1rem', padding: '1rem', alignItems: 'center' }}>
              {/* Thumbnail */}
              <div
                style={{
                  width: 100,
                  height: 70,
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  background: 'var(--surface-2)',
                  flexShrink: 0
                }}
              >
                {booking.listing_image ? (
                  <img
                    src={booking.listing_image}
                    alt={booking.listing_title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '1.5rem' }}>🚗</div>
                )}
              </div>

              {/* Details */}
              <div style={{ flex: 1 }}>
                <Link
                  to={`/listing/${booking.listing}`}
                  style={{
                    fontWeight: 700,
                    fontSize: '1.125rem',
                    color: 'var(--text)',
                    textDecoration: 'none',
                    display: 'block',
                    marginBottom: '0.25rem'
                  }}
                >
                  {booking.listing_title || 'Unknown Car'}
                </Link>
                <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
                  📅 Booked on: {new Date(booking.created_at).toLocaleDateString()}
                </div>
                {booking.message && (
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                    "{booking.message}"
                  </div>
                )}
              </div>

              {/* Status */}
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.35rem 0.75rem',
                    borderRadius: 20,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    background:
                      booking.status === 'APPROVED' ? 'var(--success)' :
                        booking.status === 'REJECTED' ? 'var(--error)' :
                          booking.status === 'COMPLETED' ? 'var(--accent)' :
                            'var(--warning)',
                    color: '#000'
                  }}
                >
                  {booking.status}
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                  Seller: {booking.seller_name}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
