import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import EMICalculator from '../components/EMICalculator'
import Skeleton from '../components/common/Skeleton'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import MockPaymentModal from '../components/MockPaymentModal'

export default function ListingDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [listing, setListing] = useState(null)
  const [health, setHealth] = useState(null)
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [financeLoading, setFinanceLoading] = useState(false)

  // Payment state
  const [showPayment, setShowPayment] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(5000) // Token amount
  const [transactionId, setTransactionId] = useState(null)
  const [bookingMsg, setBookingMsg] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [financeTenure, setFinanceTenure] = useState(36)
  const [financeIncome, setFinanceIncome] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [activeImage, setActiveImage] = useState(0)
  const [copied, setCopied] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const thumbsRef = useRef(null)
  const touchStartX = useRef(null)

  useEffect(() => {
    api
      .get(`/api/listings/public/${slug}/`)
      .then(({ data }) => setListing(data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (!slug) return
    api.get(`/api/listings/${slug}/health/`).then(({ data }) => setHealth(data)).catch(() => setHealth(null))
  }, [slug])

  useEffect(() => {
    if (!slug) return
    api.get(`/api/listings/${slug}/slots/`).then(({ data }) => setSlots(data)).catch(() => setSlots([]))
  }, [slug])

  const images = listing?.images?.length ? listing.images : [{ image: listing?.first_image || null }]

  const getImageUrl = (img) => {
    if (!img) return null
    if (typeof img === 'string') return img
    // Check external_url first for better performance
    if (img.external_url) return img.external_url
    if (img.image) {
      if (typeof img.image === 'string') return img.image
      if (img.image?.url) return img.image.url
    }
    return null
  }

  const goToImage = useCallback((idx) => {
    const total = images.length
    const next = ((idx % total) + total) % total
    setActiveImage(next)
    // Auto-scroll thumbnail into view
    if (thumbsRef.current) {
      const thumb = thumbsRef.current.children[next]
      if (thumb) thumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }, [images.length])

  const prevImage = useCallback((e) => { e?.stopPropagation(); goToImage(activeImage - 1) }, [activeImage, goToImage])
  const nextImage = useCallback((e) => { e?.stopPropagation(); goToImage(activeImage + 1) }, [activeImage, goToImage])

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') prevImage()
      else if (e.key === 'ArrowRight') nextImage()
      else if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [prevImage, nextImage])

  // Touch swipe for gallery
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextImage()
      else prevImage()
    }
    touchStartX.current = null
  }

  const handleBook = (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    setBookingLoading(true)
    setError('')
    setSuccessMsg('')
    const payload = { listing: listing.id, preferred_date: bookingDate || null, message: bookingMsg }
    if (slots.length > 0) payload.slot = slots[0].id
    api
      .post('/api/bookings/', payload)
      .then(() => {
        setBookingMsg('')
        setBookingDate('')
        showToast('✅ Inspection booked successfully! Redirecting...', 'success')
        setTimeout(() => navigate('/my-bookings'), 1500)
      })
      .catch((err) => {
        const msg = err.response?.data?.detail || err.response?.data?.message || JSON.stringify(err.response?.data) || 'Failed to book'
        showToast(msg, 'error')
      })
      .finally(() => setBookingLoading(false))
  }

  const handleFinance = (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    setFinanceLoading(true)
    setError('')
    setSuccessMsg('')
    const loanAmount = listing?.price ? Number(listing.price) * 0.8 : 0
    api
      .post('/api/finance/applications/', {
        listing: listing.id,
        loan_amount: loanAmount,
        tenure_months: financeTenure,
        annual_income: financeIncome ? Number(financeIncome) : null,
      })
      .then(() => {
        showToast('✅ Finance application submitted! Redirecting...', 'success')
        setTimeout(() => navigate('/my-finance'), 1500)
      })
      .catch((err) => {
        const msg = err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed to apply'
        showToast(msg, 'error')
      })
      .finally(() => setFinanceLoading(false))
  }

  const handleShare = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => { })
  }

  const handleStartChat = () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (listing.seller.id === user.id) {
      showToast('You cannot chat with yourself', 'error')
      return
    }

    api.post('/api/chat/start/', { listing_slug: listing.slug })
      .then(() => navigate('/chat'))
      .catch((err) => showToast('Failed to start chat', 'error'))
  }

  const handleBookToken = () => {
    if (!user) {
      navigate('/login')
      return
    }
    setShowPayment(true)
  }

  const handlePaymentSuccess = (paymentId) => {
    api.post('/api/finance/create-payment/', { listing_slug: listing.slug, amount: paymentAmount })
      .then(({ data }) => {
        return api.post('/api/finance/verify-payment/', {
          transaction_id: data.transaction_id,
          payment_id: paymentId
        })
      })
      .then(() => {
        showToast(`✅ Payment Successful! Token booked for ${listing.title}`, 'success')
        setShowPayment(false)
      })
      .catch(() => showToast('Payment failed', 'error'))
  }

  if (loading) {
    return (
      <div className="container">
        <div className="listing-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
          <div>
            <Skeleton className="w-full aspect-[16/10]" style={{ borderRadius: 'var(--radius)' }} />
            <Skeleton className="mt-4 h-7 w-3/5" />
            <Skeleton className="mt-2 h-4 w-2/5" />

            <div className="flex gap-2 mt-6">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </div>
          <div>
            <Skeleton className="h-[400px] w-full" style={{ borderRadius: 'var(--radius)' }} />
          </div>
        </div>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>
        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🚫</span>
        <h2>Listing not found</h2>
        <p style={{ color: 'var(--muted)' }}>This car may have been removed or the link is incorrect.</p>
        <button className="btn btn-primary" onClick={() => navigate('/search')} style={{ marginTop: '1rem' }}>
          Browse Cars
        </button>
      </div>
    )
  }

  const gradeColors = { 'A': '#22c55e', 'B': '#84cc16', 'C': '#f59e0b', 'D': '#ef4444' }

  return (
    <div className="container animate-fade-in">
      <div className="listing-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
        {/* Left column */}
        <div>
          {/* ===== IMAGE GALLERY ===== */}
          <div
            className="gallery-main"
            onClick={() => getImageUrl(images[activeImage]) && setLightboxOpen(true)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {getImageUrl(images[activeImage]) ? (
              <img src={getImageUrl(images[activeImage])} alt={listing.title} fetchpriority="high" />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '3rem', display: 'block' }}>🚗</span>
                  No image available
                </div>
              </div>
            )}

            {/* Navigation arrows */}
            {images.length > 1 && (
              <>
                <button className="gallery-nav-btn prev" onClick={prevImage} aria-label="Previous image">‹</button>
                <button className="gallery-nav-btn next" onClick={nextImage} aria-label="Next image">›</button>
              </>
            )}

            {/* Image counter */}
            {images.length > 1 && (
              <div className="gallery-counter">📷 {activeImage + 1} / {images.length}</div>
            )}

            {/* Share button */}
            <button
              onClick={(e) => { e.stopPropagation(); handleShare() }}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff',
                padding: '0.5rem 0.75rem', borderRadius: 8, fontSize: '0.875rem',
                cursor: 'pointer', backdropFilter: 'blur(4px)', zIndex: 2,
              }}
            >
              {copied ? '✅ Copied!' : '🔗 Share'}
            </button>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="gallery-thumbs" ref={thumbsRef}>
              {images.map((img, i) => (
                <div
                  key={i}
                  className={`gallery-thumb${i === activeImage ? ' active' : ''}`}
                  onClick={() => goToImage(i)}
                >
                  {getImageUrl(img) ? (
                    <img src={getImageUrl(img)} alt="" loading="lazy" />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '0.625rem' }}>
                      —
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <h1 style={{ marginBottom: '0.5rem', fontSize: '1.5rem', fontWeight: 800 }}>{listing.title}</h1>

          {/* Details row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {[
              { label: listing.year, icon: '📅' },
              { label: `${listing.mileage_km?.toLocaleString()} km`, icon: '🛣️' },
              { label: listing.fuel_type, icon: '⛽' },
              { label: listing.transmission, icon: '⚙️' },
              { label: listing.city, icon: '📍' },
            ].map((d) => (
              <span
                key={d.label}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '0.35rem 0.75rem', background: 'var(--surface-2)',
                  border: '1px solid var(--border)', borderRadius: 8,
                  fontSize: '0.8125rem', color: 'var(--text-secondary)',
                }}
              >
                {d.icon} {d.label}
              </span>
            ))}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button
              className="btn btn-primary"
              style={{ flex: 1, padding: '1rem', fontSize: '1.125rem' }}
              onClick={() => document.getElementById('booking-form').scrollIntoView({ behavior: 'smooth' })}
            >
              Book Test Drive
            </button>
            <button
              className="btn btn-secondary"
              style={{ flex: 1, fontSize: '1.125rem' }}
              onClick={handleStartChat}
            >
              💬 Chat with Seller
            </button>
          </div>

          <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Interested? Reserve it now!</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Pay a fully refundable token amount to reserve this car for 48 hours.</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>₹ 5,000</div>
              <button className="btn btn-primary" onClick={handleBookToken}>Pay Token Amount</button>
            </div>
          </div>

          {/* Health score */}
          {health && (
            <div
              className="card"
              style={{ padding: '1.25rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div>
                <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>🛡️ Health Score</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                  {health.factors && Object.entries(health.factors).map(([k, v]) => (
                    <span key={k} style={{ marginRight: '0.75rem' }}>{k}: {String(v)}</span>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 56, height: 56, borderRadius: '50%',
                    border: `3px solid ${gradeColors[health.grade] || 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                  }}
                >
                  <span style={{ fontSize: '1.125rem', fontWeight: 800, color: gradeColors[health.grade] || 'var(--text)' }}>
                    {health.score}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: gradeColors[health.grade], fontWeight: 600 }}>
                  Grade {health.grade}
                </span>
              </div>
            </div>
          )}

          {/* Car Details Cards */}
          <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>📋 Car Details</h3>
            <div className="detail-car-specs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                ['Owners', listing.number_of_owners],
                ['Accident History', listing.accident_history ? '⚠️ Yes' : '✅ No'],
                ['Service History', listing.service_history ? '✅ Available' : '❌ Not available'],
                ['Document Verified', listing.document_verified ? '✅ Yes' : '❌ No'],
                ['Odometer Verified', listing.odometer_verified ? '✅ Yes' : '❌ No'],
                ['Structural Damage', listing.structural_damage ? '⚠️ Yes' : '✅ No'],
              ].map(([label, value]) => (
                <div key={label} style={{ fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--muted)' }}>{label}</span>
                  <div style={{ fontWeight: 600 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {listing.description && (
            <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>📝 Description</h3>
              <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', margin: 0, lineHeight: 1.7 }}>
                {listing.description}
              </p>
            </div>
          )}

          {/* EMI Calculator */}
          <EMICalculator carPrice={listing.price} />
        </div>

        {/* Right column - Actions */}
        <div>
          <div className="card listing-detail-sidebar" style={{ padding: '1.5rem', position: 'sticky', top: '5rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, marginBottom: '0.25rem', color: 'var(--accent)' }}>
              ₹ {Number(listing.price).toLocaleString()}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
              EMI from ₹ {Math.round((Number(listing.price) * 0.8 * (9.5 / 1200) * Math.pow(1 + (9.5 / 1200), 48)) / (Math.pow(1 + (9.5 / 1200), 48) - 1)).toLocaleString()}/mo
            </div>

            {error && <div className="error-msg">{error}</div>}
            {successMsg && <div className="success-msg">{successMsg}</div>}

            {user ? (
              <>
                {/* Booking form */}
                <form onSubmit={handleBook} style={{ marginBottom: '1.5rem', background: 'var(--surface-2)', padding: '1rem', borderRadius: 'var(--radius)' }}>
                  <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>📋 Book Test Drive</h3>

                  {user.role === 'SELLER' && (
                    <div style={{ color: 'var(--accent)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      ⚠️ You are logged in as a Seller. Only Buyers can book.
                    </div>
                  )}

                  <div className="form-group">
                    <label>Preferred Date</label>
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Message (Optional)</label>
                    <textarea
                      value={bookingMsg}
                      onChange={(e) => setBookingMsg(e.target.value)}
                      rows={3}
                      placeholder="e.g. I'm available after 5 PM..."
                      style={{ width: '100%' }}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={bookingLoading || user.role === 'SELLER'}
                    style={{ width: '100%' }}
                  >
                    {bookingLoading ? '⏳ Requesting...' : '📅 Request Booking'}
                  </button>
                </form>

                <hr className="divider" style={{ margin: '1.25rem 0' }} />

                {/* Finance form */}
                <form onSubmit={handleFinance}>
                  <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>💰 Apply for Finance</h3>
                  <div className="form-group">
                    <label>Tenure (months)</label>
                    <select value={financeTenure} onChange={(e) => setFinanceTenure(Number(e.target.value))}>
                      <option value={24}>24 months</option>
                      <option value={36}>36 months</option>
                      <option value={48}>48 months</option>
                      <option value={60}>60 months</option>
                      <option value={72}>72 months</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Annual income (₹, optional)</label>
                    <input type="number" value={financeIncome} onChange={(e) => setFinanceIncome(e.target.value)} placeholder="For eligibility check" />
                  </div>
                  <button type="submit" className="btn btn-secondary" disabled={financeLoading} style={{ width: '100%' }}>
                    {financeLoading ? '⏳ Submitting...' : '💰 Apply for Finance'}
                  </button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
                  Log in to book an inspection or apply for finance.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/login')} style={{ width: '100%', marginBottom: '0.5rem' }}>
                  Login to Continue
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => navigate('/register')} style={{ width: '100%' }}>
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== FULLSCREEN LIGHTBOX ===== */}
      {lightboxOpen && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button className="lightbox-close" onClick={() => setLightboxOpen(false)} aria-label="Close">✕</button>

          {images.length > 1 && (
            <>
              <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); prevImage(e) }} aria-label="Previous">‹</button>
              <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); nextImage(e) }} aria-label="Next">›</button>
            </>
          )}

          <img
            key={activeImage}
            className="lightbox-img"
            src={getImageUrl(images[activeImage])}
            alt={`${listing.title} - Image ${activeImage + 1}`}
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <div className="lightbox-counter">{activeImage + 1} / {images.length}</div>
          )}
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <MockPaymentModal
          amount={paymentAmount}
          onClose={() => setShowPayment(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}
