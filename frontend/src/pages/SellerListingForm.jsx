import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { useAuth } from '../contexts/AuthContext'

const FUEL_OPTIONS = ['PETROL', 'DIESEL', 'CNG', 'ELECTRIC', 'HYBRID']
const TRANS_OPTIONS = ['MANUAL', 'AUTOMATIC']

const defaultForm = {
  title: '',
  make: '',
  model: '',
  year: '',
  price: '',
  mileage_km: '',
  fuel_type: 'PETROL',
  transmission: 'MANUAL',
  city: '',
  state: '',
  description: '',
  number_of_owners: 1,
  accident_history: false,
  service_history: false,
  document_verified: false,
  odometer_verified: false,
  structural_damage: false,
}

export default function SellerListingForm() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading, isSeller } = useAuth()
  const { showToast } = useToast()

  // Permission check
  useEffect(() => {
    if (authLoading) return
    if (!user) {
      showToast('Please log in to continue', 'error')
      navigate('/login')
      return
    }
    if (!isSeller) {
      showToast('Only authorized sellers can list cars', 'error')
      navigate('/')
    }
  }, [user, authLoading, isSeller, navigate, showToast])

  const isEdit = Boolean(slug)
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  // Image upload state
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previews, setPreviews] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [uploadProgress, setUploadProgress] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/api/listings/${slug}/`)
      .then(({ data }) => {
        setForm({
          title: data.title || '',
          make: data.make || '',
          model: data.model || '',
          year: data.year || '',
          price: data.price || '',
          mileage_km: data.mileage_km || '',
          fuel_type: data.fuel_type || 'PETROL',
          transmission: data.transmission || 'MANUAL',
          city: data.city || '',
          state: data.state || '',
          description: data.description || '',
          number_of_owners: data.number_of_owners ?? 1,
          accident_history: data.accident_history ?? false,
          service_history: data.service_history ?? false,
          document_verified: data.document_verified ?? false,
          odometer_verified: data.odometer_verified ?? false,
          structural_damage: data.structural_damage ?? false,
        })
        if (data.images?.length) {
          setExistingImages(data.images.map(img => ({
            id: img.id,
            url: img.external_url || (typeof img.image === 'string' ? img.image : img.image?.url || ''),
          })))
        }
      })
      .catch(() => setError('Failed to load listing'))
      .finally(() => setLoading(false))
  }, [isEdit, slug])

  // Generate previews when files change
  useEffect(() => {
    const urls = selectedFiles.map(f => URL.createObjectURL(f))
    setPreviews(urls)
    return () => urls.forEach(u => URL.revokeObjectURL(u))
  }, [selectedFiles])

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleFilesSelected = (files) => {
    const fileArray = Array.from(files).filter(f => f.type.startsWith('image/'))
    if (fileArray.length + selectedFiles.length + existingImages.length > 20) {
      setError('Maximum 20 images allowed')
      return
    }
    setSelectedFiles(prev => [...prev, ...fileArray])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFilesSelected(e.dataTransfer.files)
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index))
  }

  const uploadImages = async (listingSlug) => {
    if (selectedFiles.length === 0) return
    setUploadProgress(`Uploading images... 0/${selectedFiles.length}`)
    for (let i = 0; i < selectedFiles.length; i++) {
      const formData = new FormData()
      formData.append('image', selectedFiles[i])
      formData.append('order', existingImages.length + i)
      try {
        await api.post(`/api/listings/${listingSlug}/images/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } catch (err) {
        console.error('Failed to upload image:', err)
      }
      setUploadProgress(`Uploading images... ${i + 1}/${selectedFiles.length}`)
    }
    setUploadProgress('')
  }

  // Validation state
  const [errors, setErrors] = useState({})


  const validate = () => {
    const newErrors = {}
    if (!form.title || form.title.length < 5) newErrors.title = 'Title must be at least 5 characters'
    if (!form.make) newErrors.make = 'Make is required'
    if (!form.model) newErrors.model = 'Model is required'
    if (!form.year || form.year < 1900 || form.year > new Date().getFullYear() + 1) newErrors.year = 'Invalid year'
    if (!form.price || form.price <= 0) newErrors.price = 'Price must be greater than 0'
    if (!form.mileage_km || form.mileage_km < 0) newErrors.mileage_km = 'Mileage cannot be negative'
    if (!form.city) newErrors.city = 'City is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) {
      console.log('Validation failed:', validate()) // Re-running helper to see result, or better:
      // Since validate() sets state, we won't see updated state immediately here due to closure.
      // But validate() returns bool.
      // Let's rely on the user seeing the red text now.
      showToast('Please fix the errors in the form', 'error')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      year: Number(form.year),
      price: Number(form.price),
      mileage_km: Number(form.mileage_km),
      number_of_owners: Number(form.number_of_owners),
    }

    try {
      let resultSlug
      if (isEdit) {
        const { data } = await api.patch(`/api/listings/${slug}/`, payload)
        resultSlug = data.slug || slug
        showToast('✅ Listing updated successfully!', 'success')
      } else {
        const { data } = await api.post('/api/listings/', payload)
        resultSlug = data.slug
        showToast('🚀 Listing created successfully!', 'success')
      }

      // Upload new images
      if (selectedFiles.length > 0 && resultSlug) {
        await uploadImages(resultSlug)
      }

      navigate('/seller')
    } catch (err) {
      const msg = err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed to save'
      setError(msg)
      showToast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="loading">Loading...</p>

  return (
    <div className="container" style={{ maxWidth: 640, paddingBottom: '2rem' }}>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>{isEdit ? '✏️ Edit listing' : '➕ Add listing'}</h1>
      {error && <p className="error-msg">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input value={form.title} onChange={(e) => handleChange('title', e.target.value)} required />
          {errors.title && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.title}</span>}
        </div>
        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Make</label>
            <input value={form.make} onChange={(e) => handleChange('make', e.target.value)} required />
            {errors.make && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.make}</span>}
          </div>
          <div className="form-group">
            <label>Model</label>
            <input value={form.model} onChange={(e) => handleChange('model', e.target.value)} required />
            {errors.model && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.model}</span>}
          </div>
        </div>
        <div className="form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Year</label>
            <input type="number" value={form.year} onChange={(e) => handleChange('year', e.target.value)} required placeholder="e.g. 2023" />
            {errors.year && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.year}</span>}
          </div>
          <div className="form-group">
            <label>Price (₹)</label>
            <input type="number" value={form.price} onChange={(e) => handleChange('price', e.target.value)} required />
            {errors.price && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.price}</span>}
          </div>
          <div className="form-group">
            <label>Mileage (km)</label>
            <input type="number" value={form.mileage_km} onChange={(e) => handleChange('mileage_km', e.target.value)} required />
            {errors.mileage_km && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.mileage_km}</span>}
          </div>
        </div>
        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Fuel</label>
            <select value={form.fuel_type} onChange={(e) => handleChange('fuel_type', e.target.value)}>
              {FUEL_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Transmission</label>
            <select value={form.transmission} onChange={(e) => handleChange('transmission', e.target.value)}>
              {TRANS_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>City</label>
            <input value={form.city} onChange={(e) => handleChange('city', e.target.value)} required />
            {errors.city && <span style={{ color: 'var(--error)', fontSize: '0.75rem' }}>{errors.city}</span>}
          </div>
          <div className="form-group">
            <label>State</label>
            <input value={form.state} onChange={(e) => handleChange('state', e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => handleChange('description', e.target.value)} rows={3} />
        </div>
        <div className="form-group">
          <label>Number of owners</label>
          <input type="number" min={1} value={form.number_of_owners} onChange={(e) => handleChange('number_of_owners', e.target.value)} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.accident_history} onChange={(e) => handleChange('accident_history', e.target.checked)} />
            Accident history
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.service_history} onChange={(e) => handleChange('service_history', e.target.checked)} />
            Service history
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.document_verified} onChange={(e) => handleChange('document_verified', e.target.checked)} />
            Document verified
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.odometer_verified} onChange={(e) => handleChange('odometer_verified', e.target.checked)} />
            Odometer verified
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={form.structural_damage} onChange={(e) => handleChange('structural_damage', e.target.checked)} />
            Structural damage
          </label>
        </div>

        {/* ===== IMAGE UPLOAD SECTION ===== */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem', fontWeight: 700 }}>📸 Car Photos</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.8125rem', marginBottom: '0.75rem' }}>
            Upload up to 20 photos. Drag and drop or click to browse. First image will be the cover photo.
          </p>

          {/* Drag & drop zone */}
          <div
            className={`image-upload-area${dragOver ? ' drag-over' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📁</span>
            <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Drop images here or click to browse</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>
              JPG, PNG, WebP • Max 20 images
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => handleFilesSelected(e.target.files)}
          />

          {/* Existing images (edit mode) */}
          {existingImages.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                Existing photos ({existingImages.length})
              </div>
              <div className="image-preview-grid">
                {existingImages.map((img, i) => (
                  <div key={`existing-${img.id}`} className="image-preview-item">
                    <img src={img.url} alt={`Existing ${i + 1}`} />
                    <button type="button" className="remove-btn" onClick={() => removeExistingImage(i)}>✕</button>
                    {i === 0 && (
                      <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        background: 'rgba(245,158,11,0.9)', color: '#000',
                        fontSize: '0.625rem', fontWeight: 700, textAlign: 'center',
                        padding: '2px 0',
                      }}>COVER</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New image previews */}
          {previews.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                New photos ({previews.length})
              </div>
              <div className="image-preview-grid">
                {previews.map((url, i) => (
                  <div key={`new-${i}`} className="image-preview-item">
                    <img src={url} alt={`Preview ${i + 1}`} />
                    <button type="button" className="remove-btn" onClick={() => removeFile(i)}>✕</button>
                    {existingImages.length === 0 && i === 0 && (
                      <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        background: 'rgba(245,158,11,0.9)', color: '#000',
                        fontSize: '0.625rem', fontWeight: 700, textAlign: 'center',
                        padding: '2px 0',
                      }}>COVER</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {uploadProgress && (
          <div style={{ color: 'var(--accent)', fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 600 }}>
            ⏳ {uploadProgress}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%' }}>
          {saving ? '⏳ Saving...' : isEdit ? '✅ Update Listing' : '🚀 Create Listing'}
        </button>
      </form>
    </div>
  )
}
