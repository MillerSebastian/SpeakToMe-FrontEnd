import { useEffect, useState } from 'react';
import { Appointment, BlogPost } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, MessageSquare, Plus } from 'lucide-react';

interface StudentDashboardProps {
  onNavigate: (view: string) => void;
}

export function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const [resAppointments, resPosts] = await Promise.all([
        fetch(`${apiBase}/api/appointments/my-appointments?limit=5`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        }),
        fetch(`${apiBase}/api/profiles/blog-posts`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        }),
      ]);
      if (!resAppointments.ok) throw new Error(await resAppointments.text());
      const jsonAppointments = await resAppointments.json();
      const listA: any[] = Array.isArray(jsonAppointments) ? jsonAppointments : Array.isArray(jsonAppointments?.data) ? jsonAppointments.data : [];
      let listP: any[] = [];
      if (resPosts.ok) {
        const jsonPosts = await resPosts.json();
        listP = Array.isArray(jsonPosts) ? jsonPosts : Array.isArray(jsonPosts?.data) ? jsonPosts.data : [];
      } else {
        // Fallback a mis posts si feed global falla
        const resMyPosts = await fetch(`${apiBase}/api/profiles/blog-posts/my-posts`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (resMyPosts.ok) {
          const jsonMy = await resMyPosts.json();
          listP = Array.isArray(jsonMy) ? jsonMy : Array.isArray(jsonMy?.data) ? jsonMy.data : [];
        } else {
          listP = [];
        }
      }
      const mappedA: Appointment[] = listA.map((a: any) => ({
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
        psychologist: a.psychologist
          ? {
              id: String(a.psychologist.id ?? ''),
              role: 'psychologist',
              full_name: String(
                (a.psychologist.first_name && a.psychologist.last_name
                  ? `${a.psychologist.first_name} ${a.psychologist.last_name}`
                  : a.psychologist.full_name ?? a.psychologist.name ?? a.psychologist.email?.split('@')[0]) || 'Psicólogo'
              ),
              avatar_url: '',
              bio: '',
              specialization: a.psychologist.specialization ?? '',
              phone: a.psychologist.phone ?? '',
              created_at: String(a.psychologist.created_at ?? new Date().toISOString()),
              updated_at: String(a.psychologist.updated_at ?? new Date().toISOString()),
            }
          : undefined,
      }));
      const mappedP: BlogPost[] = listP
        .slice(0, 10)
        .map((p: any) => ({
          id: String(p.id),
          author_id: p.author_id != null ? String(p.author_id) : undefined,
          content: String(p.content ?? p.title ?? ''),
          mood: String(p.status_mood ?? p.mood ?? ''),
          created_at: String(p.created_at ?? new Date().toISOString()),
          author: p.author
            ? {
                id: String(p.author.id ?? ''),
                role: 'student',
                full_name: String(
                  (p.author.first_name && p.author.last_name
                    ? `${p.author.first_name} ${p.author.last_name}`
                    : p.author.full_name ?? p.author.name ?? p.author.email?.split('@')[0]) || 'Usuario'
                ),
                avatar_url: '',
                bio: '',
                specialization: p.author.specialization ?? '',
                phone: p.author.phone ?? '',
                created_at: String(p.author.created_at ?? new Date().toISOString()),
                updated_at: String(p.author.updated_at ?? new Date().toISOString()),
              }
            : undefined,
        }));
      setAppointments(mappedA);
      setBlogPosts(mappedP);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'accepted':
        return 'Aceptada';
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      default:
        return status;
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
          ¡Hola, {profile?.full_name}!
        </h1>
        <p className="text-gray-600">Bienvenido a tu espacio de bienestar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Citas Activas</p>
              <p className="text-3xl font-bold mt-2">
                {appointments.filter((a) => a.status === 'accepted').length}
              </p>
            </div>
            <Calendar className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-800 to-blue-900 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Pendientes</p>
              <p className="text-3xl font-bold mt-2">
                {appointments.filter((a) => a.status === 'pending').length}
              </p>
            </div>
            <Clock className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <button
          onClick={() => onNavigate('appointments')}
          className="bg-white border-2 border-dashed border-purple-300 rounded-xl p-6 hover:border-purple-500 hover:bg-purple-50 transition group"
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-gray-700 font-semibold">Nueva Cita</p>
              <p className="text-sm text-gray-500 mt-1">Agenda ahora</p>
            </div>
            <Plus className="w-12 h-12 text-purple-500 group-hover:scale-110 transition" />
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Mis Citas Recientes</h2>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-purple-600 hover:text-purple-700 font-semibold text-sm"
            >
              Ver todas
            </button>
          </div>

          {appointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No tienes citas aún</p>
              <button
                onClick={() => onNavigate('appointments')}
                className="mt-4 text-purple-600 hover:text-purple-700 font-semibold"
              >
                Crea tu primera cita
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{appointment.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {appointment.requested_date} - {appointment.requested_time}
                      </p>
                      {appointment.psychologist && (
                        <p className="text-sm text-gray-500 mt-1">
                          Con: {appointment.psychologist.full_name}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                        appointment.status
                      )}`}
                    >
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Feed de la Comunidad</h2>
            <button
              onClick={() => onNavigate('blog')}
              className="text-purple-600 hover:text-purple-700 font-semibold text-sm"
            >
              Ver todo
            </button>
          </div>

          {blogPosts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No hay publicaciones aún</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {blogPosts.map((post) => (
                <div key={post.id} className="border-b border-gray-200 pb-4 last:border-0">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-semibold">
                      {post.author?.full_name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-semibold text-gray-900 text-sm">
                          {post.author?.full_name}
                        </p>
                        {post.mood && (
                          <span className="text-2xl">{post.mood}</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(post.created_at).toLocaleDateString('es-ES')}
                      </p>
                      <p className="text-gray-700 mt-2">{post.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
