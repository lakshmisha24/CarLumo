import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function NotificationBell() {
    const { user } = useAuth()
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [open, setOpen] = useState(false)
    const dropdownRef = useRef(null)

    const fetchNotifications = () => {
        if (!user) return
        api.get('/api/notifications/')
            .then(({ data }) => {
                console.log('Fetched notifications:', data.length)
                setNotifications(data)
                setUnreadCount(data.filter(n => !n.is_read).length)
            })
            .catch((error) => {
                console.error('Error fetching notifications:', error)
            })
    }

    // Poll for notifications every 30 seconds
    useEffect(() => {
        fetchNotifications()
        const interval = setInterval(fetchNotifications, 30000)
        return () => clearInterval(interval)
    }, [user])

    // Mark as read when opening
    const handleOpen = () => {
        if (!open && unreadCount > 0) {
            api.post('/api/notifications/read-all/')
                .then(() => setUnreadCount(0))
                .catch((error) => {
                    console.error('Error marking notifications as read:', error)
                })
        }
        setOpen(!open)
    }

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    if (!user) return null

    return (
        <div className="relative" ref={dropdownRef} style={{ position: 'relative' }}>
            <button
                onClick={handleOpen}
                style={{
                    background: 'none', border: 'none', color: 'var(--text)',
                    fontSize: '1.25rem', cursor: 'pointer', position: 'relative',
                    padding: '0.25rem'
                }}
                aria-label="Notifications"
            >
                🔔
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute', top: -2, right: -2,
                        background: 'var(--error)', color: '#fff',
                        fontSize: '0.625rem', fontWeight: 700,
                        padding: '2px 5px', borderRadius: '10px',
                        minWidth: '16px', lineHeight: 1
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div
                    className="animate-fade-in"
                    style={{
                        position: 'absolute', top: '100%', right: 0,
                        width: '320px', maxHeight: '400px', overflowY: 'auto',
                        background: 'var(--surface)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
                        marginTop: '0.5rem', zIndex: 1001
                    }}
                >
                    <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
                        Notifications
                    </div>
                    {notifications.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
                            No notifications yet
                        </div>
                    ) : (
                        <div>
                            {notifications.map((n) => (
                                <div
                                    key={n.id}
                                    style={{
                                        padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)',
                                        background: n.is_read ? 'transparent' : 'rgba(245, 158, 11, 0.05)',
                                        fontSize: '0.875rem'
                                    }}
                                >
                                    <div style={{ fontWeight: 600, marginBottom: '0.25rem', color: n.is_read ? 'var(--text)' : 'var(--accent)' }}>
                                        {n.title}
                                    </div>
                                    <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', lineHeight: 1.4 }}>
                                        {n.message}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                                            {new Date(n.created_at).toLocaleDateString()}
                                        </span>
                                        {n.link && (
                                            <Link
                                                to={n.link}
                                                onClick={() => setOpen(false)}
                                                style={{ fontSize: '0.75rem', color: 'var(--accent)', textDecoration: 'none' }}
                                            >
                                                View Details →
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
