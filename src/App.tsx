import { useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { StudentDashboard } from './components/student/StudentDashboard';
import { StudentAppointments } from './components/student/StudentAppointments';
import { BlogFeed } from './components/student/BlogFeed';
import { PsychologistDashboard } from './components/psychologist/PsychologistDashboard';
import { PsychologistAppointments } from './components/psychologist/PsychologistAppointments';
import { PsychologistCalendar } from './components/psychologist/PsychologistCalendar';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { UserManagement } from './components/admin/UserManagement';
import { ActivityLogs } from './components/admin/ActivityLogs';
import { Chat } from './components/shared/Chat';
import { Profile } from './components/shared/Profile';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

function AppContent() {
  const { user, profile, loading, signOut } = useAuth();
  const [showRegister, setShowRegister] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');

  // Compute sidebar items BEFORE any early returns to keep hook order stable
  const roleForMenu = profile?.role ?? 'guest';
  const sidebarItems = useMemo(() => {
    if (roleForMenu === 'student')
      return [
        { label: 'Inicio', key: 'dashboard', icon: 'pi pi-home' },
        { label: 'Citas', key: 'appointments', icon: 'pi pi-calendar' },
        { label: 'Blog', key: 'blog', icon: 'pi pi-book' },
        { label: 'Chat', key: 'chat', icon: 'pi pi-comments' },
        { label: 'Perfil', key: 'profile', icon: 'pi pi-user' },
      ];
    if (roleForMenu === 'psychologist')
      return [
        { label: 'Inicio', key: 'dashboard', icon: 'pi pi-home' },
        { label: 'Citas', key: 'appointments', icon: 'pi pi-calendar' },
        { label: 'Calendario', key: 'calendar', icon: 'pi pi-clock' },
        { label: 'Chat', key: 'chat', icon: 'pi pi-comments' },
        { label: 'Perfil', key: 'profile', icon: 'pi pi-user' },
      ];
    if (roleForMenu === 'admin')
      return [
        { label: 'Dashboard', key: 'dashboard', icon: 'pi pi-chart-bar' },
        { label: 'Usuarios', key: 'users', icon: 'pi pi-users' },
        { label: 'Logs', key: 'logs', icon: 'pi pi-list' },
        { label: 'Chat', key: 'chat', icon: 'pi pi-comments' },
      ];
    return [] as { label: string; key: string; icon?: string }[];
  }, [roleForMenu]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4 relative">
        <div className="relative z-10 w-full max-w-md">
          <div className="mb-4 flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-primary-700">Bienvenido</h1>
            <Button label="Crear cuenta" icon="pi pi-user-plus" onClick={() => setShowRegister(true)} outlined />
          </div>
          <LoginForm onToggleForm={() => setShowRegister(true)} />
        </div>
        <Dialog header="Crear cuenta" visible={showRegister} style={{ width: '32rem' }} modal onHide={() => setShowRegister(false)}>
          <RegisterForm onToggleForm={() => setShowRegister(false)} />
        </Dialog>
      </div>
    );
  }

  const renderContent = () => {
    if (profile.role === 'student') {
      switch (currentView) {
        case 'dashboard':
          return <StudentDashboard onNavigate={setCurrentView} />;
        case 'appointments':
          return <StudentAppointments />;
        case 'blog':
          return <BlogFeed />;
        case 'chat':
          return <Chat />;
        case 'profile':
          return <Profile />;
        default:
          return <StudentDashboard onNavigate={setCurrentView} />;
      }
    }

    if (profile.role === 'psychologist') {
      switch (currentView) {
        case 'dashboard':
          return <PsychologistDashboard onNavigate={setCurrentView} />;
        case 'appointments':
          return <PsychologistAppointments />;
        case 'calendar':
          return <PsychologistCalendar />;
        case 'chat':
          return <Chat />;
        case 'profile':
          return <Profile />;
        default:
          return <PsychologistDashboard onNavigate={setCurrentView} />;
      }
    }

    if (profile.role === 'admin') {
      switch (currentView) {
        case 'dashboard':
          return <AdminDashboard />;
        case 'users':
          return <UserManagement />;
        case 'logs':
          return <ActivityLogs />;
        case 'chat':
          return <Chat />;
        default:
          return <AdminDashboard />;
      }
    }

    return null;
  };

  

  return (
    <SidebarLayout items={sidebarItems} activeKey={currentView} onChange={setCurrentView} title="Speak Admin" onLogout={signOut}>
      {renderContent()}
    </SidebarLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
