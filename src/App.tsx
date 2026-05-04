import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { ProfilePage } from './pages/ProfilePage'
import { OrdersPage } from './pages/OrdersPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminProducts } from './pages/admin/AdminProducts'
import { AdminOrders } from './pages/admin/AdminOrders'
import { AdminCategories } from './pages/admin/AdminCategories'
import { AdminUsers } from './pages/admin/AdminUsers'
import { AdminContacts } from './pages/admin/AdminContacts'
import { SetupPage } from './pages/SetupPage'

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!user) return <Navigate to="/login" replace />
  // isAdmin is false when profile is null (e.g. is_admin() permission error).
  // In that case we fall back to redirecting home instead of looping forever.
  if (!isAdmin) return <Navigate to="/" replace />
  return <>{children}</>
}

function MainLayout({ children }: { children: React.ReactNode }) {
  const { dir } = useLanguage()
  return (
    <div className="flex flex-col min-h-screen" dir={dir}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      {/* Main routes with layout */}
      <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
      <Route path="/shop" element={<MainLayout><ShopPage /></MainLayout>} />
      <Route path="/product/:id" element={<MainLayout><ProductPage /></MainLayout>} />
      <Route path="/cart" element={<MainLayout><CartPage /></MainLayout>} />
      <Route path="/about" element={<MainLayout><AboutPage /></MainLayout>} />
      <Route path="/contact" element={<MainLayout><ContactPage /></MainLayout>} />

      {/* Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      {/* Bug 5 fix: password recovery landing page */}
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Protected routes */}
      <Route path="/profile" element={<ProtectedRoute><MainLayout><ProfilePage /></MainLayout></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><MainLayout><OrdersPage /></MainLayout></ProtectedRoute>} />

      {/* Setup route */}
      <Route path="/setup" element={<SetupPage />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="contacts" element={<AdminContacts />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={
        <MainLayout>
          <div className="min-h-screen flex items-center justify-center text-center p-4">
            <div className="animate-popup">
              <div className="text-8xl mb-4">😕</div>
              <h1 className="text-3xl font-bold text-gray-800 mb-3">404</h1>
              <p className="text-gray-500 mb-6">الصفحة غير موجودة / Page introuvable</p>
              <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-full font-bold transition-colors active:scale-95">
                العودة للرئيسية / Retour
              </a>
            </div>
          </div>
        </MainLayout>
      } />
    </Routes>
  )
}

function AppInner() {
  const { language } = useLanguage()
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                direction: language === 'ar' ? 'rtl' : 'ltr',
                fontFamily: 'inherit'
              },
              duration: 3000,
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <LanguageProvider>
        <AppInner />
      </LanguageProvider>
    </Suspense>
  )
}

export default App
