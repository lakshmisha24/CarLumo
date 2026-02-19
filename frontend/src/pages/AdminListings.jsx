import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function AdminListings() {
  const [list, setList] = useState([])
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)

  const fetchList = () => {
    setLoading(true)
    api
      .get('/api/admin/listings/', { params: statusFilter ? { status: statusFilter } : {} })
      .then(({ data }) => setList(Array.isArray(data) ? data : data.results || []))
      .catch(() => setList([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchList()
  }, [statusFilter])

  const handleApprove = (slug, status) => {
    setActionLoading(slug)
    api
      .patch(`/api/admin/listings/${slug}/approve/`, { status })
      .then(() => fetchList())
      .finally(() => setActionLoading(null))
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '1rem' }}>Listings (admin)</h1>
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <label>Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
        >
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>
      {loading ? (
        <p className="loading">Loading...</p>
      ) : list.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>No listings.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {list.map((l) => (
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
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: 6,
                    background:
                      l.status === 'APPROVED' ? 'var(--success)' : l.status === 'REJECTED' ? 'var(--error)' : 'var(--accent)',
                    color: l.status === 'APPROVED' ? '#000' : l.status === 'REJECTED' ? '#fff' : '#000',
                    fontSize: '0.875rem',
                  }}
                >
                  {l.status}
                </span>
                {l.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={actionLoading === l.slug}
                      onClick={() => handleApprove(l.slug, 'APPROVED')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={actionLoading === l.slug}
                      onClick={() => handleApprove(l.slug, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
