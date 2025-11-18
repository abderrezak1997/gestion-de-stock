import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Movements from './pages/Movements'
import Suppliers from './pages/Suppliers'
import Categories from './pages/Categories'
import Clients from './pages/Clients'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import SuperAdmin from './pages/SuperAdmin'
import SuperAdminLogin from './pages/SuperAdminLogin'
import SimpleLogin from './pages/SimpleLogin'
import { ToastProvider } from './contexts/ToastContext'
import { LanguageProvider } from './contexts/LanguageContext'
import { SimpleAuthProvider, useSimpleAuth } from './contexts/SimpleAuthContext'
import { SuperAdminAuthProvider, useSuperAdminAuth } from './contexts/SuperAdminAuthContext'
import { useEffect } from 'react'

// Wrapper for protected routes
interface ProtectedRouteProps {
  children: JSX.Element;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useSimpleAuth();
  const location = useLocation();
  
  if (isLoading) {
    // Show loading state
    return <div className="flex h-screen w-full items-center justify-center bg-gray-50 app-bg-animated">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }
  
  if (!isAuthenticated) {
    // Redirect to login page with return URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Wrapper for super admin protected routes
interface SuperAdminProtectedRouteProps {
  children: JSX.Element;
}

const SuperAdminProtectedRoute = ({ children }: SuperAdminProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useSuperAdminAuth();
  
  if (isLoading) {
    return <div className="flex h-screen w-full items-center justify-center bg-gray-50 app-bg-animated">
      <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/super-admin-login" replace />;
  }

  return children;
};

// Inicializador de la aplicación
const AppInitializer = () => {
  useEffect(() => {
    console.log('App initialized');
  }, []);
  
  return null;
};

function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <SimpleAuthProvider>
          <SuperAdminAuthProvider>
            <Router>
              <AppInitializer />
              <Routes>
                <Route path="/login" element={<SimpleLogin />} />
                <Route path="/super-admin-login" element={<SuperAdminLogin />} />
              
              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/products" element={
                <ProtectedRoute>
                  <Layout>
                    <Products />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/movements" element={
                <ProtectedRoute>
                  <Layout>
                    <Movements />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/suppliers" element={
                <ProtectedRoute>
                  <Layout>
                    <Suppliers />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/clients" element={
                <ProtectedRoute>
                  <Layout>
                    <Clients />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/categories" element={
                <ProtectedRoute>
                  <Layout>
                    <Categories />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/reports" element={
                <ProtectedRoute>
                  <Layout>
                    <Reports />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/settings" element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/super-admin-dashboard" element={
                <SuperAdminProtectedRoute>
                  <SuperAdmin />
                </SuperAdminProtectedRoute>
              } />
              
              {/* Catch all route - redirect to dashboard */}
              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
          </SuperAdminAuthProvider>
        </SimpleAuthProvider>
      </ToastProvider>
    </LanguageProvider>
  )
}

export default App
