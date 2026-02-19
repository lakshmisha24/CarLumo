import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function SellerDashboard() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/listings/')
      .then(({ data }) => setListings(Array.isArray(data) ? data : data.results || []))
      .catch(() => setListings([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="loading">Loading...</p>

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1>My listings</h1>
        <Link to="/seller/listings/new" className="btn btn-primary">
          Add listing
        </Link>
      </div>
      {listings.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>
          You have no listings. <Link to="/seller/listings/new">Add your first car</Link>.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {listings.map((l) => (
            <div
              key={l.id}
              className="card"
              style={{
                padding: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: 80,
                    height: 60,
                    background: 'var(--border)',
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  {l.first_image ? (
                    <img src={l.first_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : null}
                </div>
                <div>
                  <Link to={`/listing/${l.slug}`} style={{ fontWeight: 600 }}>
                    {l.title}
                  </Link>
                  <div style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                    ₹ {Number(l.price).toLocaleString()} · {l.status}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: 6,
                    background:
                      l.status === 'APPROVED'
                        ? 'var(--success)'
                        : l.status === 'REJECTED'
                        ? 'var(--error)'
                        : 'var(--accent)',
                    color: l.status === 'APPROVED' ? '#000' : l.status === 'REJECTED' ? '#fff' : '#000',
                    fontSize: '0.875rem',
                  }}
                >
                  {l.status}
                </span>
                <Link to={`/seller/listings/${l.slug}/edit`} className="btn btn-secondary">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
