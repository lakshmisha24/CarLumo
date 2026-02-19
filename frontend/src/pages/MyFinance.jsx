import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function MyFinance() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/finance/applications/')
      .then(({ data }) => setList(data.results || data || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="loading">Loading...</p>

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1rem' }}>My finance applications</h1>
      {list.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>
          No applications yet. <Link to="/search">Find a car</Link> and apply for finance on the listing page.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {list.map((a) => (
            <div key={a.id} className="card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Link to={`/listing/${a.listing_slug}`} style={{ fontWeight: 600 }}>
                    {a.listing_title}
                  </Link>
                  <div style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                    Loan: ₹ {Number(a.loan_amount).toLocaleString()} · Status: {a.status}
                  </div>
                </div>
                <span
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: 6,
                    background: a.status === 'APPROVED' ? 'var(--success)' : 'var(--border)',
                    color: a.status === 'APPROVED' ? '#000' : 'var(--text)',
                    fontSize: '0.875rem',
                  }}
                >
                  {a.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
