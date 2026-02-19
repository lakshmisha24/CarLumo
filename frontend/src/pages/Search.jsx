import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import ListingCard from '../components/ListingCard'
import ListingCardSkeleton from '../components/common/ListingCardSkeleton'

const FUEL_OPTIONS = [
  { value: '', label: 'Any fuel' },
  { value: 'PETROL', label: 'Petrol' },
  { value: 'DIESEL', label: 'Diesel' },
  { value: 'CNG', label: 'CNG' },
  { value: 'ELECTRIC', label: 'Electric' },
  { value: 'HYBRID', label: 'Hybrid' },
]
const TRANS_OPTIONS = [
  { value: '', label: 'Any' },
  { value: 'MANUAL', label: 'Manual' },
  { value: 'AUTOMATIC', label: 'Automatic' },
]

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [results, setResults] = useState([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const getFilters = () => ({
    q: searchParams.get('q') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_year: searchParams.get('min_year') || '',
    max_year: searchParams.get('max_year') || '',
    fuel_type: searchParams.get('fuel_type') || '',
    transmission: searchParams.get('transmission') || '',
    city: searchParams.get('city') || '',
    min_health: searchParams.get('min_health') || '',
    sort: searchParams.get('sort') || '-created_at',
  })
  const [filters, setFilters] = useState(getFilters)

  const applySearch = (nextPage = 1, filterOverrides = null) => {
    setLoading(true)
    const f = filterOverrides || filters
    const params = { page: nextPage, page_size: 12 }
    Object.entries(f).forEach(([k, v]) => {
      if (v) params[k] = v
    })
    setSearchParams(params)
    api
      .get('/api/listings/search/', { params })
      .then(({ data }) => {
        setResults(data.results || [])
        setCount(data.count ?? 0)
      })
      .catch(() => {
        setResults([])
        setCount(0)
      })
      .finally(() => setLoading(false))
    setPage(nextPage)
  }

  useEffect(() => {
    const f = getFilters()
    setFilters(f)
    const params = { page: 1, page_size: 12 }
    Object.entries(f).forEach(([k, v]) => { if (v) params[k] = v })
    setLoading(true)
    api.get('/api/listings/search/', { params })
      .then(({ data }) => {
        setResults(data.results || [])
        setCount(data.count ?? 0)
      })
      .catch(() => { setResults([]); setCount(0) })
      .finally(() => setLoading(false))
    setPage(1)
  }, [])

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    const cleared = { q: '', min_price: '', max_price: '', min_year: '', max_year: '', fuel_type: '', transmission: '', city: '', min_health: '', sort: '-created_at' }
    setFilters(cleared)
    applySearch(1, cleared)
  }

  const totalPages = Math.ceil(count / 12) || 1

  const filterSidebar = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <div style={{ fontWeight: 700, fontSize: '1rem' }}>🔍 Filters</div>
        <button type="button" onClick={clearFilters} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.8125rem', cursor: 'pointer' }}>
          Clear all
        </button>
      </div>
      <div className="form-group">
        <label>Keyword</label>
        <input
          value={filters.q}
          onChange={(e) => handleFilterChange('q', e.target.value)}
          placeholder="Make, model, city"
        />
      </div>
      <div className="form-group">
        <label>Min price (₹)</label>
        <input
          type="number"
          value={filters.min_price}
          onChange={(e) => handleFilterChange('min_price', e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="form-group">
        <label>Max price (₹)</label>
        <input
          type="number"
          value={filters.max_price}
          onChange={(e) => handleFilterChange('max_price', e.target.value)}
          placeholder="Any"
        />
      </div>
      <div className="form-group">
        <label>Min year</label>
        <input
          type="number"
          value={filters.min_year}
          onChange={(e) => handleFilterChange('min_year', e.target.value)}
          placeholder="e.g. 2018"
        />
      </div>
      <div className="form-group">
        <label>Max year</label>
        <input
          type="number"
          value={filters.max_year}
          onChange={(e) => handleFilterChange('max_year', e.target.value)}
          placeholder="e.g. 2025"
        />
      </div>
      <div className="form-group">
        <label>Fuel type</label>
        <select
          value={filters.fuel_type}
          onChange={(e) => handleFilterChange('fuel_type', e.target.value)}
        >
          {FUEL_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Transmission</label>
        <select
          value={filters.transmission}
          onChange={(e) => handleFilterChange('transmission', e.target.value)}
        >
          {TRANS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>City</label>
        <input
          value={filters.city}
          onChange={(e) => handleFilterChange('city', e.target.value)}
          placeholder="e.g. Mumbai"
        />
      </div>
      <div className="form-group">
        <label>Min health score</label>
        <input
          type="number"
          min={0}
          max={100}
          value={filters.min_health}
          onChange={(e) => handleFilterChange('min_health', e.target.value)}
          placeholder="0–100"
        />
      </div>
      <div className="form-group">
        <label>Sort by</label>
        <select value={filters.sort} onChange={(e) => handleFilterChange('sort', e.target.value)}>
          <option value="-created_at">Newest first</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="-year">Year: newest</option>
          <option value="year">Year: oldest</option>
          <option value="-health_score">Health: highest</option>
        </select>
      </div>
      <button type="button" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => { applySearch(1); setFiltersOpen(false) }}>
        Apply Filters
      </button>
    </div>
  )

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Search Cars</h1>
        <button
          className="btn btn-secondary btn-sm show-mobile"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          {filtersOpen ? '✕ Close' : '☰ Filters'}
        </button>
      </div>

      {/* Mobile filter drawer */}
      <div
        className={`mobile-filter-drawer ${filtersOpen ? 'open' : ''}`}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'var(--bg)',
          zIndex: 2000,
          padding: '1.5rem',
          transform: filtersOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          visibility: filtersOpen ? 'visible' : 'hidden' // Hide when closed to prevent focusing
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Filter Results</h2>
          <button
            onClick={() => setFiltersOpen(false)}
            style={{
              background: 'var(--surface-2)',
              border: 'none',
              color: 'var(--text)',
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '2rem' }}>
          {filterSidebar}
        </div>
      </div>

      <div className="search-layout" style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem' }}>
        {/* Desktop sidebar */}
        <aside className="card hide-mobile" style={{ padding: '1.25rem', height: 'fit-content', position: 'sticky', top: '5rem' }}>
          {filterSidebar}
        </aside>

        <div>
          {loading ? (
            <div className="grid-cards">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <>
              <p style={{ color: 'var(--muted)', marginBottom: '1rem', fontSize: '0.9375rem' }}>
                Found <strong>{count}</strong> {count === 1 ? 'car' : 'cars'}
              </p>

              <div className="grid-cards">
                {results.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {results.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '4rem 2rem',
                  background: 'var(--surface)',
                  borderRadius: 'var(--radius)',
                  border: '1px dashed var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1rem'
                }}>
                  <div style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: 'var(--surface-2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                    marginBottom: '0.5rem'
                  }}>
                    🏎️
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>No matches found</h3>
                  <p style={{ color: 'var(--muted)', maxWidth: '300px', margin: 0 }}>
                    We couldn't find any cars matching your specific criteria. Try removing some filters.
                  </p>
                  <button
                    className="btn btn-primary"
                    style={{ marginTop: '0.5rem' }}
                    onClick={clearFilters}
                  >
                    Clear all filters
                  </button>
                </div>
              )}
              {totalPages > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '2rem', justifyContent: 'center', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => applySearch(page - 1)}
                  >
                    ← Previous
                  </button>
                  <span style={{ color: 'var(--muted)', fontSize: '0.875rem', padding: '0 0.5rem' }}>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page >= totalPages}
                    onClick={() => applySearch(page + 1)}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
