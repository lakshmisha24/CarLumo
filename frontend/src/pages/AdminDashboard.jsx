import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/analytics/dashboard/')
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="loading">Loading...</p>
  if (!stats) return <p className="error-msg">Failed to load analytics.</p>

  const cards = [
    { title: 'Listings', items: stats.listings, link: '/admin/listings' },
    { title: 'Bookings', items: stats.bookings },
    { title: 'Finance', items: stats.finance },
    { title: 'Users', items: stats.users },
  ]

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1rem' }}>Admin dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
        {cards.map((c) => (
          <div key={c.title} className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{c.title}</h3>
            {c.items && typeof c.items === 'object' && !Array.isArray(c.items) ? (
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
                {Object.entries(c.items).map(([k, v]) => (
                  <li key={k}>
                    {k}: {String(v)}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--muted)' }}>{String(c.items)}</p>
            )}
            {c.link && (
              <Link to={c.link} className="btn btn-secondary" style={{ marginTop: '0.75rem' }}>
                Manage
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
