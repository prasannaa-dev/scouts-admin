import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  FileText,
} from 'lucide-react';

const Sidebar = ({ expanded, setExpanded }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const logoPath = `${process.env.PUBLIC_URL}/images/BSGlogo.png`;

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, title: 'Dashboard', path: '/dashboard' },
    { icon: <Package size={20} />, title: 'Products', path: '/products' },
    { icon: <ShoppingCart size={20} />, title: 'Orders', path: '/orders' },
    { icon: <FileText size={20} />, title: 'Circulars', path: '/circulars' },
  ];

  const bottomMenuItems = [];

  const handleLogout = () => {
    localStorage.clear();
    const loginPath = process.env.NODE_ENV === 'development' ? '/login' : '/admin/login';
    window.location.href = loginPath;
  };

  return (
    <div className="relative">
      <aside className={`fixed left-0 top-0 h-screen bg-white border-r shadow-sm 
        ${expanded ? 'w-64' : 'w-16'} transition-all duration-300 z-50`}>
        
        {/* Logo Section */}
        <div className="flex items-center justify-center gap-4 p-4 border-b">
          <img
            src={logoPath}
            alt="BSG Logo"
            className={`w-8 h-8 ${expanded ? 'mr-2' : ''}`}
            onError={(e) => {
              console.error('Image failed to load:', e);
              e.target.src = `${process.env.PUBLIC_URL}/images/fallback-logo.png`;
            }}
          />
          {expanded && <span className="font-semibold text-lg">TNBSG</span>}
        </div>

        {/* Navigation Menu */}
        <nav className="h-[calc(100vh-144px)] flex flex-col justify-between p-3">
          {/* Main Menu Items */}
          <div className="space-y-2">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center w-full hover:bg-gray-100 ${
                  location.pathname === item.path ? 'bg-blue-50 text-blue-600' : ''
                } ${
                  expanded ? 'px-3 py-2 gap-4' : 'p-2 justify-center'
                } rounded-lg transition-all relative group`}
              >
                <div className="relative">
                  {item.icon}
                </div>
                {expanded && <span>{item.title}</span>}
                {!expanded && (
                  <div className="absolute left-14 bg-gray-800 text-white p-2 rounded-md text-sm invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all whitespace-nowrap z-50">
                    {item.title}
                  </div>
                )}
              </Link>
            ))}
          </div>

          {/* Bottom Menu Items */}
          <div className="border-t space-y-2 pt-2">
            {bottomMenuItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center w-full hover:bg-gray-100 ${
                  location.pathname === item.path ? 'bg-blue-50 text-blue-600' : ''
                } ${
                  expanded ? 'px-3 py-2 gap-4' : 'p-2 justify-center'
                } rounded-lg transition-all relative group`}
              >
                {item.icon}
                {expanded && <span>{item.title}</span>}
                {!expanded && (
                  <div className="absolute left-14 bg-gray-800 text-white p-2 rounded-md text-sm invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all whitespace-nowrap z-50">
                    {item.title}
                  </div>
                )}
              </Link>
            ))}

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className={`flex items-center w-full text-red-600 hover:bg-red-50 ${
                expanded ? 'px-3 py-2 gap-4' : 'p-2 justify-center'
              } rounded-lg transition-all relative group`}
            >
              <LogOut size={20} />
              {expanded && <span>Logout</span>}
              {!expanded && (
                <div className="absolute left-14 bg-gray-800 text-white p-2 rounded-md text-sm invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all z-50">
                  Logout
                </div>
              )}
            </button>
          </div>
        </nav>

        {/* Collapse Button - Moved outside main nav */}
        <button 
          onClick={() => setExpanded(prev => !prev)}
          className="absolute -right-2.5 top-16 p-1.5 rounded-full bg-white border shadow-sm hover:bg-gray-50"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${expanded ? '' : 'rotate-180'}`} />
        </button>
      </aside>
    </div>
  );
};

export default Sidebar;