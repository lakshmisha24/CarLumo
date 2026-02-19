import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Search from './pages/Search'
import ListingDetail from './pages/ListingDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import MyBookings from './pages/MyBookings'
import MyFinance from './pages/MyFinance'
import SellerDashboard from './pages/SellerDashboard'
import SellerListingForm from './pages/SellerListingForm'
import SellerBookingRequests from './pages/SellerBookingRequests'
import AdminDashboard from './pages/AdminDashboard'
import AdminListings from './pages/AdminListings'
import Chat from './pages/Chat'
import { useAuth } from './contexts/AuthContext'
import { AuthProvider } from './contexts/AuthContext'

function ProtectedRoute({ children, requireBuyer, requireSeller, requireAdmin }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (requireBuyer && user.role !== 'BUYER') return <Navigate to="/" replace />
  if (requireSeller && user.role !== 'SELLER') return <Navigate to="/" replace />
  if (requireAdmin && user.role !== 'ADMIN' && !user.is_staff) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="listing/:slug" element={<ListingDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        {/* Chat Route */}
        <Route
          path="chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-bookings"
          element={
            <ProtectedRoute requireBuyer>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-finance"
          element={
            <ProtectedRoute requireBuyer>
              <MyFinance />
            </ProtectedRoute>
          }
        />
        <Route
          path="seller"
          element={
            <ProtectedRoute requireSeller>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="seller/listings/new"
          element={
            <ProtectedRoute requireSeller>
              <SellerListingForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="seller/listings/:slug/edit"
          element={
            <ProtectedRoute requireSeller>
              <SellerListingForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="seller/bookings"
          element={
            <ProtectedRoute requireSeller>
              <SellerBookingRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/listings"
          element={
            <ProtectedRoute requireAdmin>
              <AdminListings />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
