import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import Skeleton from '../components/common/Skeleton'

export default function Chat() {
    const { user, loading: authLoading } = useAuth()
    const navigate = useNavigate()
    const [threads, setThreads] = useState([])
    const [activeThread, setActiveThread] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const messagesEndRef = useRef(null)
    const scrollContainerRef = useRef(null)
    const isNearBottomRef = useRef(true)
    const intervalRef = useRef(null)

    useEffect(() => {
        if (authLoading) return
        if (!user) {
            navigate('/login')
            return
        }
    }, [user, authLoading, navigate])

    useEffect(() => {
        fetchThreads()
        const interval = setInterval(fetchThreads, 10000) // Poll threads every 10s
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (activeThread) {
            isNearBottomRef.current = true // Reset to auto-scroll on new thread
            fetchMessages(activeThread.id)
            intervalRef.current = setInterval(() => fetchMessages(activeThread.id), 3000) // Poll messages every 3s
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [activeThread])

    useEffect(() => {
        const lastMsg = messages[messages.length - 1]
        const isMyMessage = lastMsg?.sender?.id === user?.id

        // Scroll if it's my message or if I was already at the bottom
        if (isNearBottomRef.current || isMyMessage) {
            scrollToBottom()
        }
    }, [messages, user])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    const fetchThreads = () => {
        api.get('/api/chat/threads/')
            .then(({ data }) => {
                setThreads(data)
                setLoading(false)
            })
            .catch(() => setLoading(false))
    }

    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current
            const distanceFromBottom = scrollHeight - scrollTop - clientHeight
            isNearBottomRef.current = distanceFromBottom < 100
        }
    }

    const fetchMessages = (threadId) => {
        api.get(`/api/chat/threads/${threadId}/messages/`)
            .then(({ data }) => {
                setMessages(prev => {
                    // Simple equality check to avoid unnecessary re-renders and effects
                    if (JSON.stringify(prev) === JSON.stringify(data)) return prev
                    return data
                })
            })
            .catch(() => { })
    }

    const handleSendMessage = (e) => {
        e.preventDefault()
        if (!newMessage.trim() || !activeThread) return

        setSending(true)
        api.post(`/api/chat/threads/${activeThread.id}/messages/`, { content: newMessage })
            .then(({ data }) => {
                setMessages([...messages, data])
                setNewMessage('')
                fetchThreads() // Update last message in sidebar
            })
            .catch(() => { })
            .finally(() => setSending(false))
    }

    const getPartner = (thread) => {
        return String(user.id) === String(thread.buyer.id) ? thread.seller : thread.buyer
    }

    if (loading) return <div className="container py-8"><Skeleton className="h-96 w-full" /></div>

    return (
        <div className="container py-8" style={{ height: 'calc(100vh - 80px)' }}>
            <div style={{
                display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1rem',
                height: '100%', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                overflow: 'hidden', background: 'var(--surface)'
            }}>
                {/* Sidebar */}
                <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto' }}>
                    <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
                        Messages
                    </div>
                    {threads.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>No conversations yet</div>
                    ) : (
                        threads.map(thread => {
                            const partner = getPartner(thread)
                            const isActive = activeThread?.id === thread.id
                            return (
                                <div
                                    key={thread.id}
                                    onClick={() => setActiveThread(thread)}
                                    style={{
                                        padding: '1rem', cursor: 'pointer',
                                        background: isActive ? 'var(--surface-2)' : 'transparent',
                                        borderBottom: '1px solid var(--border)'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                        <span style={{ fontWeight: 600 }}>{partner.username}</span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                                            {new Date(thread.updated_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                                        {thread.listing.title}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                                            {thread.last_message?.content || 'No messages yet'}
                                        </span>
                                        {thread.unread_count > 0 && (
                                            <span style={{ background: 'var(--accent)', color: '#000', borderRadius: '50%', padding: '2px 6px', fontSize: '0.75rem', fontWeight: 700 }}>
                                                {thread.unread_count}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Chat Area */}
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    {activeThread ? (
                        <>
                            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '1.5rem', background: 'var(--accent)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000' }}>
                                    {getPartner(activeThread).username[0].toUpperCase()}
                                </span>
                                <div>
                                    <div style={{ fontWeight: 700 }}>{getPartner(activeThread).username}</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>re: {activeThread.listing.title}</div>
                                </div>
                            </div>

                            <div
                                ref={scrollContainerRef}
                                onScroll={handleScroll}
                                style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                            >
                                {messages.map((msg, i) => {
                                    const isMe = String(msg.sender.id) === String(user.id)
                                    return (
                                        <div key={msg.id} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                                            <div style={{
                                                background: isMe ? 'var(--accent)' : 'var(--surface-2)',
                                                color: isMe ? '#000' : 'var(--text)',
                                                padding: '0.75rem 1rem', borderRadius: '1rem',
                                                borderBottomRightRadius: isMe ? 0 : '1rem',
                                                borderBottomLeftRadius: isMe ? '1rem' : 0
                                            }}>
                                                {msg.content}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem', textAlign: isMe ? 'right' : 'left' }}>
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    )
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            <form onSubmit={handleSendMessage} style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem' }}>
                                <input
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text)' }}
                                />
                                <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
                                    {sending ? 'Sending...' : 'Send'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--muted)' }}>
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
