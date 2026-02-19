import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import ListingCard from '../components/ListingCard'
import ListingCardSkeleton from '../components/common/ListingCardSkeleton'

const BRANDS = [
  { name: 'Maruti Suzuki', emoji: '🚗' },
  { name: 'Hyundai', emoji: '🚙' },
  { name: 'Tata', emoji: '🏎️' },
  { name: 'Honda', emoji: '🚘' },
  { name: 'Mahindra', emoji: '🛻' },
  { name: 'Kia', emoji: '🚕' },
  { name: 'Toyota', emoji: '🚐' },
  { name: 'BMW', emoji: '🏁' },
  { name: 'MG', emoji: '⚡' },
  { name: 'Skoda', emoji: '🏎️' },
  { name: 'Volkswagen', emoji: '🚗' },
  { name: 'Mercedes-Benz', emoji: '✨' },
]

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad']

const PRICE_RANGES = [
  { label: 'Under ₹3L', max: 300000 },
  { label: '₹3L – ₹5L', min: 300000, max: 500000 },
  { label: '₹5L – ₹10L', min: 500000, max: 1000000 },
  { label: '₹10L – ₹20L', min: 1000000, max: 2000000 },
  { label: '₹20L+', min: 2000000 },
]

const FEATURES = [
  { icon: '✅', title: 'Verified Cars', desc: 'Every car inspected on 200+ checkpoints' },
  { icon: '🛡️', title: 'Health Score', desc: 'AI-powered health grading for transparency' },
  { icon: '💰', title: 'Easy Finance', desc: 'Get instant loan offers from top banks' },
  { icon: '📊', title: 'Fair Pricing', desc: 'Market-benchmarked prices, no hidden charges' },
  { icon: '🔄', title: 'Easy Booking', desc: 'Book inspection in seconds, hassle-free' },
  { icon: '📱', title: 'Digital First', desc: 'Complete documentation & process online' },
]

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/listings/search/', { params: { page_size: 12 } })
      .then(({ data }) => setFeatured(data.results || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    navigate(`/search?${params.toString()}`)
  }

  return (
    <div>
      {/* Hero section */}
      <section
        className="hero-section"
        style={{
          padding: '4rem 0 3rem',
          textAlign: 'center',
          background: 'radial-gradient(ellipse at top, rgba(245, 158, 11, 0.08) 0%, transparent 60%), var(--bg)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative glow */}
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '600px',
            height: '300px',
            background: 'radial-gradient(ellipse, rgba(245, 158, 11, 0.1) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div className="container animate-fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-block', padding: '0.35rem 1rem', background: 'var(--accent-glow)', borderRadius: 20, marginBottom: '1rem', border: '1px solid rgba(245,158,11,0.2)' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--accent)', fontWeight: 600 }}>🚗 India's Smartest Used Car Marketplace</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 900, marginBottom: '0.75rem', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Find your{' '}
            <span style={{ background: 'var(--gradient-1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              perfect car
            </span>
          </h1>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem', maxWidth: 520, margin: '0 auto 2rem', fontSize: '1.0625rem', lineHeight: 1.6 }}>
            Search thousands of verified used cars across India. Book inspections, check health scores, and get instant finance — all in one place.
          </p>
          <form
            onSubmit={handleSearch}
            style={{
              maxWidth: 560,
              margin: '0 auto',
              display: 'flex',
              gap: '0.5rem',
              background: 'var(--surface)',
              padding: '0.5rem',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <input
              type="text"
              placeholder="Search by make, model, or city..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: '1rem',
                outline: 'none',
              }}
            />
            <button type="submit" className="btn btn-primary btn-lg">
              🔍 Search
            </button>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section
        style={{
          padding: '1.5rem 0',
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="container stats-section" style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
          {[
            { value: '500+', label: 'Verified Cars' },
            { value: '24+', label: 'Cities' },
            { value: '17+', label: 'Car Brands' },
            { value: '100%', label: 'Transparent' },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by Brand */}
      <section className="container" style={{ paddingTop: '3rem' }}>
        <h2 className="section-title animate-fade-in-up">Browse by Brand</h2>
        <div
          className="brand-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {BRANDS.map((brand, i) => (
            <Link
              key={brand.name}
              to={`/search?q=${encodeURIComponent(brand.name)}`}
              className="card card-interactive animate-fade-in-up"
              style={{
                padding: '1rem 0.5rem',
                textAlign: 'center',
                textDecoration: 'none',
                animationDelay: `${i * 0.05}s`
              }}
            >
              <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.375rem' }}>{brand.emoji}</span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text)' }}>{brand.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse by City */}
      <section className="container" style={{ paddingTop: '2.5rem' }}>
        <h2 className="section-title animate-fade-in-up">Browse by City</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {CITIES.map((city, i) => (
            <Link
              key={city}
              to={`/search?city=${encodeURIComponent(city)}`}
              className="btn btn-secondary animate-fade-in-up"
              style={{ fontSize: '0.875rem', animationDelay: `${0.3 + i * 0.05}s` }}
            >
              📍 {city}
            </Link>
          ))}
        </div>
      </section>

      {/* Price Ranges */}
      <section className="container" style={{ paddingTop: '2.5rem' }}>
        <h2 className="section-title animate-fade-in-up" style={{ animationDelay: '0.4s' }}>Shop by Budget</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {PRICE_RANGES.map((range, i) => {
            const params = new URLSearchParams()
            if (range.min) params.set('min_price', range.min)
            if (range.max) params.set('max_price', range.max)
            return (
              <Link
                key={range.label}
                to={`/search?${params.toString()}`}
                className="card card-interactive animate-fade-in-up"
                style={{
                  padding: '1rem 1.5rem',
                  textDecoration: 'none',
                  minWidth: 130,
                  textAlign: 'center',
                  animationDelay: `${0.5 + i * 0.1}s`
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>{range.label}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="container" style={{ paddingTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>Featured Cars</h2>
          <Link to="/search" className="btn btn-outline btn-sm">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="grid-cards">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🚗</span>
            <p style={{ color: 'var(--muted)' }}>No listings yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid-cards">
            {featured.map((listing, i) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                className="animate-fade-in-up"
                style={{ animationDelay: `${0.6 + i * 0.1}s` }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why CarLumo */}
      <section className="container" style={{ paddingTop: '3.5rem', paddingBottom: '2rem' }}>
        <h2 className="section-title" style={{ textAlign: 'center' }}>Why CarLumo?</h2>
        <p className="section-subtitle" style={{ textAlign: 'center' }}>Everything you need to buy a used car — in one place.</p>
        <div
          className="features-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
            marginTop: '1rem',
          }}
        >
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="card"
              style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
            >
              <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{f.icon}</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{f.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.875rem', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          padding: '3rem 0',
          background: 'radial-gradient(ellipse at bottom, rgba(245, 158, 11, 0.06) 0%, transparent 60%)',
        }}
      >
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Ready to sell your car?
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem', maxWidth: 400, margin: '0 auto 1.5rem' }}>
            List your car and reach thousands of verified buyers across India.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Start Selling →
          </Link>
        </div>
      </section>
    </div>
  )
}
