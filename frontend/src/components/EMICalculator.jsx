import React, { useState, useMemo, useEffect } from 'react'

export default function EMICalculator({ carPrice }) {
    const numericPrice = carPrice ? Number(carPrice) : 0
    // Default to 5L if price is missing/zero to avoid broken UI
    const safePrice = numericPrice > 0 ? numericPrice : 500000

    const [loanAmount, setLoanAmount] = useState(0)
    const [interestRate, setInterestRate] = useState(9.5)
    const [tenure, setTenure] = useState(48) // months

    // Eligibility check state
    const [showEligibility, setShowEligibility] = useState(false)
    const [monthlyIncome, setMonthlyIncome] = useState('')
    const [eligibilityResult, setEligibilityResult] = useState(null)

    // Initialize loan amount when safePrice is available
    // We use a flag to track if we've initialized it to avoid overwriting user changes if prop updates
    useEffect(() => {
        if (numericPrice > 0) {
            setLoanAmount(Math.round(numericPrice * 0.8))
        } else {
            setLoanAmount(Math.round(500000 * 0.8))
        }
    }, [numericPrice])

    const { emi, totalPayment, totalInterest } = useMemo(() => {
        const P = loanAmount
        const r = interestRate / 12 / 100 // Monthly interest
        const n = tenure // Months

        let calculatedEmi = 0
        if (r === 0) {
            calculatedEmi = P / n
        } else {
            calculatedEmi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
        }

        const emiValue = Math.round(calculatedEmi)
        const totalPay = emiValue * n
        const totalInt = totalPay - P

        return {
            emi: emiValue,
            totalPayment: totalPay,
            totalInterest: totalInt
        }
    }, [loanAmount, interestRate, tenure])

    const checkEligibility = () => {
        if (!monthlyIncome) {
            setEligibilityResult(null)
            return
        }
        const income = Number(monthlyIncome)
        if (income <= 0) {
            setEligibilityResult({ status: 'error', message: 'Please enter a valid income' })
            return
        }

        // Simple logic: EMI should not exceed 50% of monthly income
        // We use the calculated EMI from the useMemo hook
        if (emi <= income * 0.5) {
            setEligibilityResult({ status: 'success', message: 'You are eligible for this loan!' })
        } else {
            setEligibilityResult({ status: 'error', message: 'EMI is too high for your income.' })
        }
    }

    const principalPct = totalPayment > 0 ? (loanAmount / totalPayment) * 100 : 0
    const interestPct = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0

    return (
        <div className="card" style={{ padding: '1.5rem', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
            <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem' }}>🧮</span> EMI Calculator
            </h3>

            {/* Sliders */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                {/* Loan Amount */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <label style={{ fontSize: '0.9375rem', fontWeight: 500 }}>Loan Amount</label>
                        <span style={{ fontWeight: 700, color: 'var(--accent)' }}>₹ {loanAmount.toLocaleString()}</span>
                    </div>
                    <input
                        type="range"
                        min={100000}
                        max={Math.max(safePrice, 1000000)} // Allow up to price or 10L
                        step={10000}
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                        <span>₹ 1L</span>
                        <span>₹ {Math.max(safePrice, 1000000).toLocaleString()}</span>
                    </div>
                </div>

                {/* Interest Rate */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <label style={{ fontSize: '0.9375rem', fontWeight: 500 }}>Interest Rate</label>
                        <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{interestRate} %</span>
                    </div>
                    <input
                        type="range"
                        min={8}
                        max={20}
                        step={0.1}
                        value={interestRate}
                        onChange={(e) => setInterestRate(Number(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                        <span>8%</span>
                        <span>20%</span>
                    </div>
                </div>

                {/* Tenure */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <label style={{ fontSize: '0.9375rem', fontWeight: 500 }}>Loan Tenure</label>
                        <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{tenure} Months</span>
                    </div>
                    <input
                        type="range"
                        min={12}
                        max={84}
                        step={6}
                        value={tenure}
                        onChange={(e) => setTenure(Number(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                        <span>1 Yr</span>
                        <span>7 Yrs</span>
                    </div>
                </div>
            </div>

            <div className="divider" style={{ margin: '1.5rem 0' }} />

            {/* Result Display */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>Monthly Payment</div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
                        ₹ {emi.toLocaleString()}
                    </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>Total Interest</div>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--error)' }}>
                        + ₹ {totalInterest.toLocaleString()}
                    </div>
                </div>
            </div>

            {/* Visual Bar */}
            <div style={{ marginTop: '1.5rem' }}>
                <div style={{ height: 8, width: '100%', background: 'var(--surface)', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: `${principalPct}%`, background: 'var(--accent-2)', height: '100%' }} />
                    <div style={{ width: `${interestPct}%`, background: 'var(--error)', height: '100%' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--accent-2)' }} />
                        <span>Principal ({Math.round(principalPct)}%)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--error)' }} />
                        <span>Interest ({Math.round(interestPct)}%)</span>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <button
                    className="btn btn-outline btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => setShowEligibility(!showEligibility)}
                >
                    {showEligibility ? 'Hide Eligibility Check' : 'Check Loan Eligibility'}
                </button>

                {showEligibility && (
                    <div className="animate-fade-in" style={{ marginTop: '1rem', textAlign: 'left', padding: '1rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                        <h4 style={{ fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 600 }}>Check Eligibility</h4>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.8125rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Monthly Income (₹)</label>
                            <input
                                type="number"
                                style={{ width: '100%', padding: '0.625rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}
                                value={monthlyIncome}
                                onChange={(e) => setMonthlyIncome(e.target.value)}
                                placeholder="e.g. 50000"
                            />
                        </div>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{ width: '100%', marginBottom: '1rem' }}
                            onClick={checkEligibility}
                        >
                            Check Now
                        </button>

                        {eligibilityResult && (
                            <div style={{
                                padding: '0.75rem',
                                borderRadius: 'var(--radius)',
                                background: eligibilityResult.status === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                color: eligibilityResult.status === 'success' ? '#22c55e' : '#ef4444', // Hardcoded colors to ensure visibility
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                textAlign: 'center',
                                border: `1px solid ${eligibilityResult.status === 'success' ? '#22c55e' : '#ef4444'}`
                            }}>
                                {eligibilityResult.message}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
