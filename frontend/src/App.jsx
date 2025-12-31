import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import EventsListPage from './pages/public/EventsListPage';
import EventDetailsPage from './pages/public/EventDetailsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentMyEvents from './pages/student/StudentMyEvents';

// Team Pages  
import TeamDashboard from './pages/team/TeamDashboard';
import TeamEvents from './pages/team/TeamEvents';
import TeamManageEvents from './pages/team/TeamManageEvents';

// Utility Pages
import ProfilePage from './pages/ProfilePage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Header />
          
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/events" element={<EventsListPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />

              {/* Student Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/my-events"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentMyEvents />
                  </ProtectedRoute>
                }
              />

              {/* Team Routes */}
              <Route
                path="/team/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['team']}>
                    <TeamDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/team/events"
                element={
                  <ProtectedRoute allowedRoles={['team']}>
                    <TeamEvents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/team/manage-events"
                element={
                  <ProtectedRoute allowedRoles={['team']}>
                    <TeamManageEvents />
                  </ProtectedRoute>
                }
              />

              {/* Common Protected Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Utility Routes */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>

          <Footer />
        </div>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
