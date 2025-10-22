import { useAuth } from '../../contexts/AuthContext';
import { LogOut, Calendar, MessageSquare, User, BarChart3, Users, FileText } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export function Navbar({ currentView, onNavigate }: NavbarProps) {
  const { profile, signOut } = useAuth();

  const getNavItems = () => {
    if (profile?.role === 'admin') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
        { id: 'users', label: 'Usuarios', icon: Users },
        { id: 'logs', label: 'Logs', icon: FileText },
        { id: 'chat', label: 'Chat', icon: MessageSquare },
      ];
    }

    if (profile?.role === 'psychologist') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
        { id: 'appointments', label: 'Citas', icon: Calendar },
        { id: 'calendar', label: 'Calendario', icon: Calendar },
        { id: 'chat', label: 'Chat', icon: MessageSquare },
        { id: 'profile', label: 'Perfil', icon: User },
      ];
    }

    return [
      { id: 'dashboard', label: 'Inicio', icon: BarChart3 },
      { id: 'appointments', label: 'Mis Citas', icon: Calendar },
      { id: 'blog', label: 'Blog', icon: MessageSquare },
      { id: 'chat', label: 'Chat', icon: MessageSquare },
      { id: 'profile', label: 'Perfil', icon: User },
    ];
  };

  return (
    <nav className="bg-gradient-to-r from-purple-600 to-blue-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold">SpeakToMe</h1>
            <div className="hidden md:flex space-x-4">
              {getNavItems().map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                      currentView === item.id
                        ? 'bg-white/20 font-semibold'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{profile?.full_name}</p>
              <p className="text-xs opacity-80 capitalize">{profile?.role}</p>
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
