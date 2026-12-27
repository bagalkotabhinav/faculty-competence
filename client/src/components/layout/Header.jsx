import React, { useState, useContext, useEffect } from 'react';
import { Menu, X, LogOut, Book, Newspaper, Calendar, Home, User, Briefcase, PenTool } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Context from '../../Context';

const CustomButton = ({ children, onClick, className = '', ...rest }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-md transition-colors duration-200 ${className}`}
    {...rest}
  >
    {children}
  </button>
);

// Sidebar navigation links, rendered from one definition instead of repeating
// near-identical markup per item.
const NAV_ITEMS = [
  { label: 'Dashboard', icon: Home, path: '/dashboard' },
  { label: 'Courses', icon: Book, path: '/courses' },
  { label: 'Journals', icon: Newspaper, path: '/journals' },
  { label: 'Books', icon: Book, path: '/books' },
  { label: 'Conferences', icon: Briefcase, path: '/conferences' },
  { label: 'Patents', icon: PenTool, path: '/patents' },
  { label: 'Events', icon: Calendar, path: '/events' },
];

const Header = () => {

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;

  const navigate = useNavigate();

  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen((open) => !open);

  const handleLinkClick = (path) => {
    navigate(path);
    closeSidebar();
  };

  // Close the sidebar on Escape for keyboard users.
  useEffect(() => {
    if (!isSidebarOpen) return undefined;
    const onKeyDown = (e) => { if (e.key === 'Escape') closeSidebar(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSidebarOpen]);

  const navItemClass = 'w-full text-left text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (

    <header className="bg-gray-800 text-white p-4">

      <div className="container mx-auto flex justify-between items-center">

        <div className="flex items-center">

          {authUser && (
            <CustomButton
              onClick={toggleSidebar}
              className="text-white hover:bg-gray-700"
              aria-label="Open menu"
              aria-expanded={isSidebarOpen}
              aria-controls="sidebar-nav"
            >
              <Menu className="h-6 w-6" />
            </CustomButton>
          )}

          <h1 className="ml-4 text-xl font-bold">
            {authUser
              ? `Welcome, ${authUser.designation} ${authUser.firstName} ${authUser.lastName}!`
              : 'Faculty Competence System'}
          </h1>

        </div>

        {!authUser && (
          <div>

            <Link to="/signin">
              <CustomButton className="bg-blue-600 hover:bg-blue-700 text-white mr-2">
                Sign In
              </CustomButton>
            </Link>

            <Link to="/signup">
              <CustomButton className="bg-green-600 hover:bg-green-700 text-white">
                Sign Up
              </CustomButton>
            </Link>

          </div>
        )}

      </div>

      {authUser && (
        <>
          {/* Backdrop */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/40 z-40"
              aria-hidden="true"
              onClick={closeSidebar}
            />
          )}

          {/* Sidebar — hidden from keyboard/AT (via inert) while closed */}
          <div
            id="sidebar-nav"
            aria-hidden={!isSidebarOpen}
            {...(isSidebarOpen ? {} : { inert: '' })}
            className={`fixed top-0 left-0 h-full w-64 bg-gray-900 p-4 z-50 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          >

            <CustomButton
              onClick={closeSidebar}
              className="absolute top-4 right-4 text-white hover:bg-gray-800"
              aria-label="Close menu"
            >
              <X className="h-6 w-6" />
            </CustomButton>

            <nav className="mt-8">

              <ul className="space-y-4">

                {NAV_ITEMS.map(({ label, icon: Icon, path }) => (
                  <li key={path + label}>
                    <CustomButton
                      onClick={() => handleLinkClick(path)}
                      className={navItemClass}
                    >
                      <Icon className="inline-block mr-2 h-4 w-4" />
                      {label}
                    </CustomButton>
                  </li>
                ))}

                <li>
                  <CustomButton
                    onClick={() => handleLinkClick(`/user/${authUser.id}/update`)}
                    className={navItemClass}
                  >
                    <User className="inline-block mr-2 h-4 w-4" />
                    Update Profile
                  </CustomButton>
                </li>

                <li>
                  <CustomButton
                    onClick={() => handleLinkClick('/signout')}
                    className="w-full text-left bg-red-600 hover:bg-red-700 text-white focus:outline-none focus:ring-2 focus:ring-red-400"
                  >
                    <LogOut className="inline-block mr-2 h-4 w-4" />
                    Sign Out
                  </CustomButton>
                </li>

              </ul>

            </nav>

          </div>
        </>
      )}

    </header>
  );
};

export default Header;
