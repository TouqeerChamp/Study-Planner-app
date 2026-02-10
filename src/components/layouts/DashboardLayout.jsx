import React, { useState } from 'react';
import { Outlet, useNavigate, NavLink, useLocation } from 'react-router-dom';
import { Home, Book, Calendar, LogOut, User, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Transition } from '@headlessui/react';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleProfileClick = () => {
    // Navigate to profile page (placeholder for now)
    navigate('/profile');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F3E8FF] md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-purple-200 shadow-sm flex items-center justify-between px-4 py-3 z-20 border-b border-purple-300">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-md text-gray-800 hover:bg-purple-100"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">Study Planner</h1>
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-2 focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-purple-300 flex items-center justify-center">
              <User className="w-4 h-4 text-gray-800" />
            </div>
          </button>

          <Transition
            show={dropdownOpen}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-100 scale-95"
          >
            {(ref) => (
              <div
                ref={ref}
                className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-50"
              >
                <button
                  onClick={handleProfileClick}
                  className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </div>
            )}
          </Transition>
        </div>
      </header>

      {/* Sidebar - Mobile Overlay */}
      <Transition
        show={sidebarOpen}
        enter="transition-opacity duration-300"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-300"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        {(ref) => (
          <div ref={ref} className="fixed inset-0 z-30 bg-black bg-opacity-50 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}
      </Transition>

      <Transition
        show={sidebarOpen}
        enter="transition-transform duration-300 ease-in-out"
        enterFrom="-translate-x-full"
        enterTo="translate-x-0"
        leave="transition-transform duration-300 ease-in-out"
        leaveFrom="translate-x-0"
        leaveTo="-translate-x-full"
      >
        {(ref) => (
          <aside 
            ref={ref}
            className="fixed top-0 left-0 z-40 w-64 h-screen bg-purple-200 shadow-lg transform transition-transform duration-300 ease-in-out md:static md:translate-x-0 border-r border-purple-300"
          >
            <div className="p-6 border-b border-purple-300 flex justify-between items-center md:hidden">
              <h1 className="text-2xl font-bold text-gray-800">Study Planner</h1>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-md text-gray-800 hover:bg-purple-100"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="mt-8">
              <ul>
                <li>
                  <NavLink
                    to="/"
                    className={({ isActive }) =>
                      `flex items-center px-6 py-3 text-gray-800 ${
                        (isActive || location.pathname === '/')
                          ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                          : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                      }`
                    }
                    onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                  >
                    <Home className="w-5 h-5" />
                    <span className="mx-4">Dashboard</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/subjects"
                    className={({ isActive }) =>
                      `flex items-center px-6 py-3 text-gray-800 ${
                        isActive
                          ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                          : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                      }`
                    }
                    onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                  >
                    <Book className="w-5 h-5" />
                    <span className="mx-4">Subjects</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/calendar"
                    className={({ isActive }) =>
                      `flex items-center px-6 py-3 text-gray-800 ${
                        isActive
                          ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                          : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                      }`
                    }
                    onClick={() => window.innerWidth < 768 && setSidebarOpen(false)}
                  >
                    <Calendar className="w-5 h-5" />
                    <span className="mx-4">Calendar</span>
                  </NavLink>
                </li>
              </ul>
            </nav>
            <div className="p-4 mt-auto">
              <button
                onClick={handleLogout}
                className="flex items-center w-full p-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="mx-4">Logout</span>
              </button>
            </div>
          </aside>
        )}
      </Transition>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:h-screen md:w-64 bg-purple-200 shadow-lg border-r border-purple-300">
        <div className="p-6 border-b border-purple-300">
          <h1 className="text-2xl font-bold text-gray-800">Study Planner</h1>
        </div>
        <nav className="flex-1 mt-8">
          <ul>
            <li>
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-gray-800 ${
                    (isActive || location.pathname === '/')
                      ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                      : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                  }`
                }
              >
                <Home className="w-5 h-5" />
                <span className="mx-4">Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/subjects"
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-gray-800 ${
                    isActive
                      ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                      : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                  }`
                }
              >
                <Book className="w-5 h-5" />
                <span className="mx-4">Subjects</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/calendar"
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-gray-800 ${
                    isActive
                      ? 'bg-purple-300 border-l-4 border-purple-600 text-purple-800'
                      : 'hover:bg-purple-100 border-l-4 border-transparent hover:border-purple-400 hover:text-purple-700'
                  }`
                }
              >
                <Calendar className="w-5 h-5" />
                <span className="mx-4">Calendar</span>
              </NavLink>
            </li>
          </ul>
        </nav>
        <div className="p-4 mt-auto">
          <button
            onClick={handleLogout}
            className="flex items-center w-full p-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="mx-4">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full overflow-x-hidden overflow-y-auto bg-[#F3E8FF]">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;