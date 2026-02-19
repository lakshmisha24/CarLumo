import React from 'react'
import { useNavigate } from 'react-router-dom'

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000

export default function ListingCard({ listing, style, className }) {
  const navigate = useNavigate()
  const isNew = listing.created_at && Date.now() - new Date(listing.created_at).getTime() < SEVEN_DAYS

  return (
    <div
      className={`card card-interactive ${className || ''}`}
      style={style}
      onClick={() => navigate(`/listing/${listing.slug}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/listing/${listing.slug}`)}
      role="button"
      tabIndex={0}
    >
      <div
        style={{
          aspectRatio: '16/10',
          background: 'linear-gradient(135deg, var(--surface-2), var(--border))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {listing.first_image ? (
          <img
            src={listing.first_image}
            alt={listing.title}
            loading="lazy"
            className="card-img-zoom"
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2rem' }}>🚗</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>No image</span>
          </div>
        )}

        {/* Overlay on hover */}
        <div
          className="hover-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(2px)'
          }}
        >
          <span className="btn btn-primary btn-sm" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
            View Details
          </span>
        </div>

        {/* Badges */}
        <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', gap: 4, zIndex: 2 }}>
          {isNew && <span className="badge badge-new" style={{ fontSize: '0.6875rem' }}>NEW</span>}
        </div>
        <div style={{ position: 'absolute', bottom: 8, right: 8, display: 'flex', gap: 4, zIndex: 2 }}>
          <span className="badge" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff', backdropFilter: 'blur(4px)' }}>
            {listing.fuel_type}
          </span>
          <span className="badge" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff', backdropFilter: 'blur(4px)' }}>
            {listing.transmission}
          </span>
        </div>
      </div>
      <div style={{ padding: '1rem' }}>
        <div style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '0.25rem', lineHeight: 1.3 }}>
          {listing.title}
        </div>
        <div style={{ color: 'var(--muted)', fontSize: '0.8125rem', marginBottom: '0.5rem' }}>
          {listing.year} · {listing.mileage_km?.toLocaleString()} km · {listing.city || '—'}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: '1.0625rem', color: 'var(--accent)' }}>
            ₹ {Number(listing.price).toLocaleString()}
          </div>
          {listing.image_count > 1 && (
            <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>📷 {listing.image_count}</span>
          )}
        </div>
      </div>
    </div>
  )
}
