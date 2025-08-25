import { LogOut, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

export default function Navbar() {
  const { authState, logout } = useAuth();

  if (!authState.isAuthenticated) return null;

  const getRoleDisplay = (role) => {
    switch (role) {
      case 'admin': return 'System Administrator';
      case 'user': return 'User';
      case 'store_owner': return 'Store Owner';
      default: return role;
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-600">Rating Pro</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-gray-500" />
              <div className="text-sm">
                <div className="font-medium text-gray-900">{authState.user?.name}</div>
                <div className="text-gray-500">{getRoleDisplay(authState.user?.role || '')}</div>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
