import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useState } from 'react';

const Header = () => {
  const { currentUser, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${searchQuery}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Student Header
  if (userRole === 'student') {
    return (
      <header className="bg-dark text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">📅</span>
              <span className="text-2xl font-script text-primary">EventEase</span>
            </Link>

            <nav className="flex items-center space-x-6">
              <button onClick={() => document.getElementById('search-input')?.focus()} className="text-white hover:text-primary transition-colors text-xl">
                🔍
              </button>

              <Link to="/student/my-events" className="hover:text-primary transition-colors">
                My Events
              </Link>

              <button className="text-white hover:text-primary transition-colors relative text-xl">
                🔔
                <span className="absolute -top-1 -right-1 bg-danger text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-dark font-bold">
                    {currentUser.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm">▼</span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 text-dark">
                    <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100" onClick={() => setShowProfileMenu(false)}>
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-danger">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>
    );
  }

  // Team Header
  if (userRole === 'team') {
    return (
      <header className="bg-dark text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">📅</span>
              <span className="text-2xl font-script text-primary">EventEase</span>
            </Link>

            <nav className="flex items-center space-x-6">
              <Link to="/team/events" className="hover:text-primary transition-colors">
                Events
              </Link>

              <Link to="/team/manage-events" className="hover:text-primary transition-colors">
                Manage Events
              </Link>

              <button className="text-white hover:text-primary transition-colors relative text-xl">
                🔔
                <span className="absolute -top-1 -right-1 bg-danger text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">2</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-dark font-bold">
                    {currentUser.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm">▼</span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 text-dark">
                    <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100" onClick={() => setShowProfileMenu(false)}>
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-danger">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>
    );
  }

  // Public Header
  return (
    <header className="bg-dark text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">📅</span>
            <span className="text-2xl font-script text-primary">EventEase</span>
          </Link>

          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
