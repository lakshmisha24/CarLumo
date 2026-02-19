import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function SellerBookingRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/bookings/')
      .then(({ data }) => setRequests(data.results || data || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false))
  }, [])

  const handleStatusUpdate = (id, newStatus) => {
    if (!window.confirm(`Are you sure you want to mark this request as ${newStatus}?`)) return

    api.patch(`/api/bookings/${id}/status/`, { status: newStatus })
      .then(({ data }) => {
        setRequests((prev) => prev.map((r) => (r.id === id ? data : r)))
      })
      .catch((err) => {
        alert(err.response?.data?.detail || 'Failed to update status')
      })
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem' }}>
        <div className="skeleton" style={{ height: 40, width: 250, marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: 120, borderRadius: 'var(--radius)', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: 120, borderRadius: 'var(--radius)', marginBottom: '1rem' }} />
      </div>
    )
  }

  return (
    <div className="container animate-fade-in">
      <h1 className="section-title">Booking Requests</h1>

      {requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📥</span>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No requests received</h2>
          <p style={{ color: 'var(--muted)' }}>
            When buyers book inspections for your cars, they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid-cards" style={{ gridTemplateColumns: '1fr' }}>
          {requests.map((req) => (
            <div key={req.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>
                    Request for:
                  </div>
                  <Link
                    to={`/listing/${req.listing}`}
                    style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--text)', textDecoration: 'none', display: 'block', marginBottom: '0.5rem' }}
                  >
                    {req.listing_title}
                  </Link>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{req.buyer_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Potential Buyer</div>
                    </div>
                  </div>

                  {req.message && (
                    <div style={{ background: 'var(--surface-2)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontStyle: 'italic', marginTop: '0.75rem' }}>
                      "{req.message}"
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  <span
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: 20,
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      background:
                        req.status === 'APPROVED' ? 'var(--success)' :
                          req.status === 'REJECTED' ? 'var(--error)' :
                            req.status === 'COMPLETED' ? 'var(--accent)' :
                              'var(--warning)',
                      color: '#000'
                    }}
                  >
                    {req.status}
                  </span>

                  <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
                    {new Date(req.created_at).toLocaleDateString()}
                  </div>

                  {req.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button
                        className="btn btn-outline btn-sm shadow-none"
                        onClick={() => handleStatusUpdate(req.id, 'REJECTED')}
                        style={{ borderColor: 'var(--error)', color: 'var(--error)' }}
                      >
                        Reject
                      </button>
                      <button
                        className="btn btn-primary btn-sm shadow-none"
                        style={{ background: 'var(--success)', border: 'none', color: '#000' }}
                        onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                      >
                        Approve
                      </button>
                    </div>
                  )}

                  {req.status === 'APPROVED' && (
                    <div style={{ marginTop: '1rem' }}>
                      <button
                        className="btn btn-primary btn-sm shadow-none"
                        style={{ background: 'var(--accent)', border: 'none', color: '#000' }}
                        onClick={() => handleStatusUpdate(req.id, 'COMPLETED')}
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
