import { useEffect, useState } from 'react';
import { Appointment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, CheckCircle, TrendingUp } from 'lucide-react';

interface Stats {
  pending: number;
  accepted: number;
  completed: number;
  total: number;
}

interface PsychologistDashboardProps {
  onNavigate: (view: string) => void;
}

export function PsychologistDashboard({ onNavigate }: PsychologistDashboardProps) {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({ pending: 0, accepted: 0, completed: 0, total: 0 });
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      // Personal appointments (authenticated psychologist)
      const resMine = await fetch(`${apiBase}/api/appointments/my-appointments?limit=200`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      // Pending requests for the inbox
      const resPending = await fetch(`${apiBase}/api/appointments?status_id=1&limit=5`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!resMine.ok) {
        const body = await resMine.text();
        if (resMine.status === 429) {
          try {
            const j = JSON.parse(body);
            const retry = Math.min(Number(j.retryAfter || 60), 300);
            setTimeout(loadData, retry * 1000);
            return;
          } catch {
            setTimeout(loadData, 60000);
            return;
          }
        }
        throw new Error(body);
      }
      if (!resPending.ok) {
        const body = await resPending.text();
        if (resPending.status === 429) {
          try {
            const j = JSON.parse(body);
            const retry = Math.min(Number(j.retryAfter || 60), 300);
            setTimeout(loadData, retry * 1000);
            return;
          } catch {
            setTimeout(loadData, 60000);
            return;
          }
        }
        throw new Error(body);
      }
      const jsonMine = await resMine.json();
      const jsonPending = await resPending.json();
      const rawMine: any[] = Array.isArray(jsonMine) ? jsonMine : Array.isArray(jsonMine?.data) ? jsonMine.data : [];
      const rawPending: any[] = Array.isArray(jsonPending) ? jsonPending : Array.isArray(jsonPending?.data) ? jsonPending.data : [];
      const mapItem = (a: any): Appointment => ({
        id: String(a.id),
        student_id: String(a.student_id ?? ''),
        psychologist_id: a.psychologist_id ? String(a.psychologist_id) : undefined,
        title: String(a.title ?? a.reason_for_visit ?? 'Cita'),
        description: String(a.description ?? ''),
        requested_date: String(a.requested_date ?? a.scheduled_date ?? new Date().toISOString()),
        requested_time: String(a.requested_time ?? a.scheduled_time ?? ''),
        status: String(
          a.status ??
            (a.status_id === 1
              ? 'pending'
              : a.status_id === 2
              ? 'accepted'
              : a.status_id === 3
              ? 'completed'
              : a.status_id === 4
              ? 'cancelled'
              : 'pending')
        ),
        notes: String(a.notes ?? ''),
        created_at: String(a.created_at ?? new Date().toISOString()),
        updated_at: String(a.updated_at ?? a.created_at ?? new Date().toISOString()),
        student: a.student
          ? {
              id: String(a.student.id ?? ''),
              role: 'student',
              full_name: String(
                (a.student.first_name && a.student.last_name
                  ? `${a.student.first_name} ${a.student.last_name}`
                  : a.student.full_name ?? a.student.name ?? a.student.email?.split('@')[0]) || 'Estudiante'
              ),
              avatar_url: '',
              bio: '',
              specialization: a.student.specialization ?? '',
              phone: a.student.phone ?? '',
              created_at: String(a.student.created_at ?? new Date().toISOString()),
              updated_at: String(a.student.updated_at ?? new Date().toISOString()),
            }
          : undefined,
      });

      const mine = rawMine.map(mapItem).filter((a) => a.psychologist_id === profile?.id);
      const completed = mine.filter((a) => a.status === 'completed').length;
      const accepted = mine.filter((a) => a.status === 'accepted').length;
      const total = mine.length;
      const pendingList = rawPending.map(mapItem);

      setStats({ pending: pendingList.length, accepted, completed, total });
      setRecentAppointments(pendingList.slice(0, 5));
    } catch (error) {
      console.error('Error loading data:', error);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Panel de Psicólogo
        </h1>
        <p className="text-gray-600">Bienvenido, Dr(a). {profile?.full_name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Solicitudes Pendientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pending}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-500 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Citas Aceptadas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.accepted}</p>
            </div>
            <Calendar className="w-12 h-12 text-green-500 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Citas Completadas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.completed}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-blue-500 opacity-75" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total de Citas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-600 opacity-75" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Solicitudes Pendientes</h2>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-purple-600 hover:text-purple-700 font-semibold text-sm"
            >
              Ver todas
            </button>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No hay solicitudes pendientes</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{appointment.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Estudiante: {appointment.student?.full_name}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {appointment.requested_date} - {appointment.requested_time}
                      </p>
                      {appointment.description && (
                        <p className="text-sm text-gray-700 mt-2">{appointment.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button
                      onClick={() => onNavigate('appointments')}
                      className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                    >
                      Aceptar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Estadísticas del Mes</h2>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Tasa de Completado</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Citas Aceptadas</span>
                <span className="text-sm font-bold text-gray-900">
                  {stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${stats.total > 0 ? (stats.accepted / stats.total) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-800">
              <strong>Excelente trabajo!</strong> Has completado {stats.completed} sesiones este mes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
