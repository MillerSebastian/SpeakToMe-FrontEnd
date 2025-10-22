import { useEffect, useState } from 'react';
import { fetchAppointmentStats, fetchUserRoleStats } from '../../services/admin';
import { Users, Calendar, Activity, TrendingUp } from 'lucide-react';

interface Stats {
  totalUsers: number;
  students: number;
  psychologists: number;
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    students: 0,
    psychologists: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [userStats, apptStats] = await Promise.all([
        fetchUserRoleStats(),
        fetchAppointmentStats(),
      ]);

      setStats({
        totalUsers: userStats.totalUsers,
        students: userStats.students,
        psychologists: userStats.psychologists,
        totalAppointments: apptStats.totalAppointments,
        pendingAppointments: apptStats.pendingAppointments,
        completedAppointments: apptStats.completedAppointments,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
        <p className="text-gray-600">Vista general del sistema SpeakToMe</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Usuarios</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.students} estudiantes, {stats.psychologists} psicólogos
              </p>
            </div>
            <Users className="w-12 h-12 text-purple-600 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Estudiantes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.students}</p>
              <p className="text-sm text-gray-500 mt-1">Usuarios activos</p>
            </div>
            <Users className="w-12 h-12 text-blue-600 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Psicólogos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.psychologists}</p>
              <p className="text-sm text-gray-500 mt-1">Equipo profesional</p>
            </div>
            <Activity className="w-12 h-12 text-green-600 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Citas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalAppointments}</p>
              <p className="text-sm text-gray-500 mt-1">Todas las sesiones</p>
            </div>
            <Calendar className="w-12 h-12 text-yellow-500 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Citas Pendientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingAppointments}</p>
              <p className="text-sm text-gray-500 mt-1">Por asignar</p>
            </div>
            <TrendingUp className="w-12 h-12 text-orange-500 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Citas Completadas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.completedAppointments}</p>
              <p className="text-sm text-gray-500 mt-1">Sesiones finalizadas</p>
            </div>
            <Calendar className="w-12 h-12 text-blue-500 opacity-75" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Resumen del Sistema</h2>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Tasa de Completado</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.totalAppointments > 0
                    ? Math.round((stats.completedAppointments / stats.totalAppointments) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-purple-600 to-blue-900 h-3 rounded-full transition-all"
                  style={{
                    width: `${
                      stats.totalAppointments > 0
                        ? (stats.completedAppointments / stats.totalAppointments) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Ratio Psicólogos/Estudiantes
                </span>
                <span className="text-sm font-bold text-gray-900">
                  1:{stats.psychologists > 0 ? Math.round(stats.students / stats.psychologists) : 0}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all"
                  style={{
                    width: `${
                      stats.totalUsers > 0 ? (stats.psychologists / stats.totalUsers) * 100 : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Acciones Rápidas</h2>

          <div className="space-y-3">
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm font-semibold text-purple-900 mb-1">Gestión de Usuarios</p>
              <p className="text-sm text-purple-700">
                Administra perfiles de estudiantes y psicólogos desde la sección de usuarios
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-semibold text-blue-900 mb-1">Monitoreo de Actividad</p>
              <p className="text-sm text-blue-700">
                Revisa los logs del sistema para mantener seguimiento de todas las acciones
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm font-semibold text-green-900 mb-1">Comunicación</p>
              <p className="text-sm text-green-700">
                Usa el chat para comunicarte directamente con el equipo de psicólogos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
