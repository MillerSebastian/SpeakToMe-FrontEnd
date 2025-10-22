import { useEffect, useState } from 'react';
import { Appointment } from '../../types';
import { AppointmentForm } from './AppointmentForm';
import { Calendar, Clock, User, FileText, Plus, X } from 'lucide-react';

export function StudentAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'completed'>('all');

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/appointments/my-appointments`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }
      const json = await res.json();
      const list: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const mapped: Appointment[] = list.map((a: any) => ({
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
      setAppointments(mapped);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const filteredAppointments = appointments.filter((apt) =>
    filter === 'all' ? true : apt.status === filter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Citas</h1>
          <p className="text-gray-600 mt-1">Gestiona tus citas con psicólogos</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-purple-600 to-blue-900 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition flex items-center space-x-2"
        >
          {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          <span>{showForm ? 'Cerrar' : 'Nueva Cita'}</span>
        </button>
      </div>

      {showForm && (
        <div className="mb-8">
          <AppointmentForm
            onSuccess={() => {
              setShowForm(false);
              loadAppointments();
            }}
          />
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Todas ({appointments.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'pending'
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pendientes ({appointments.filter((a) => a.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilter('accepted')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'accepted'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Aceptadas ({appointments.filter((a) => a.status === 'accepted').length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'completed'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Completadas ({appointments.filter((a) => a.status === 'completed').length})
          </button>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Calendar className="w-20 h-20 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay citas</h3>
          <p className="text-gray-600 mb-6">
            {filter === 'all'
              ? 'Aún no has creado ninguna cita'
              : `No tienes citas ${getStatusText(filter).toLowerCase()}`}
          </p>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-purple-600 to-blue-900 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
            >
              Crear primera cita
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition border-l-4 border-purple-500"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{appointment.title}</h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                    appointment.status
                  )}`}
                >
                  {getStatusText(appointment.status)}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-700">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <span>{new Date(appointment.requested_date).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}</span>
                </div>

                <div className="flex items-center space-x-3 text-gray-700">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <span>{appointment.requested_time}</span>
                </div>

                {appointment.psychologist && (
                  <div className="flex items-center space-x-3 text-gray-700">
                    <User className="w-5 h-5 text-purple-600" />
                    <span>{appointment.psychologist.full_name}</span>
                  </div>
                )}

                {appointment.description && (
                  <div className="flex items-start space-x-3 text-gray-700">
                    <FileText className="w-5 h-5 text-purple-600 mt-1" />
                    <p className="flex-1">{appointment.description}</p>
                  </div>
                )}

                {appointment.notes && appointment.status === 'completed' && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm font-semibold text-blue-900 mb-1">
                      Notas del psicólogo:
                    </p>
                    <p className="text-sm text-blue-800">{appointment.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
