import React, { useState } from 'react'

export default function MockPaymentModal({ amount, onClose, onSuccess }) {
    const [processing, setProcessing] = useState(false)

    const handlePay = () => {
        setProcessing(true)
        setTimeout(() => {
            onSuccess("pay_mock_123456789")
            setProcessing(false)
        }, 2000)
    }

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
            backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                background: 'var(--surface)', padding: '2rem', borderRadius: 'var(--radius)',
                width: '100%', maxWidth: '400px', border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-lg)'
            }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Secure Payment</h2>
                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Amount to Pay</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>₹ {amount.toLocaleString()}</div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Card Number</label>
                    <div style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--background)' }}>
                        4242 4242 4242 4242
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Expiry</label>
                        <div style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--background)' }}>
                            12/28
                        </div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' }}>CVV</label>
                        <div style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--background)' }}>
                            123
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={onClose}
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                        disabled={processing}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handlePay}
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        disabled={processing}
                    >
                        {processing ? 'Processing...' : `Pay ₹ ${amount.toLocaleString()}`}
                    </button>
                </div>
                <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--muted)', textAlign: 'center' }}>
                    🔒 This is a secure 256-bit encrypted transaction
                </div>
            </div>
        </div>
    )
}
