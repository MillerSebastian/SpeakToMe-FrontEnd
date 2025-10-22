import { useEffect, useState } from 'react';
import { Appointment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, User, FileText, Check  } from 'lucide-react';

export function PsychologistAppointments() {
  const { profile } = useAuth();
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState('');
  const [showNotesModal, setShowNotesModal] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      // Pending requests (status_id=1)
      const resPending = await fetch(`${apiBase}/api/appointments?status_id=1&limit=50`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      // My appointments for the authenticated psychologist
      const resMine = await fetch(`${apiBase}/api/appointments/my-appointments?limit=100`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!resPending.ok) throw new Error(await resPending.text());
      if (!resMine.ok) throw new Error(await resMine.text());
      const jsonPending = await resPending.json();
      const jsonMine = await resMine.json();
      const listPending: any[] = Array.isArray(jsonPending) ? jsonPending : Array.isArray(jsonPending?.data) ? jsonPending.data : [];
      const listMine: any[] = Array.isArray(jsonMine) ? jsonMine : Array.isArray(jsonMine?.data) ? jsonMine.data : [];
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
      setPendingAppointments(listPending.map(mapItem));
      setMyAppointments(listMine.map(mapItem).filter((a) => !profile?.id || a.psychologist_id === profile.id));
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (appointmentId: string) => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token || !profile?.id) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ psychologist_id: Number(profile.id), status_id: 2 }),
      });
      if (!res.ok) throw new Error(await res.text());
      loadAppointments();
    } catch (error) {
      console.error('Error accepting appointment:', error);
    }
  };

  const handleComplete = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setNotes(appointment.notes || '');
    setShowNotesModal(true);
  };

  const handleSaveNotes = async () => {
    if (!selectedAppointment) return;

    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/appointments/${selectedAppointment.id}/complete`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ notes }),
      });
      if (!res.ok) throw new Error(await res.text());

      setShowNotesModal(false);
      setSelectedAppointment(null);
      setNotes('');
      loadAppointments();
    } catch (error) {
      console.error('Error completing appointment:', error);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Gestión de Citas</h1>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Solicitudes Pendientes</h2>
        {pendingAppointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Calendar className="w-20 h-20 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay solicitudes pendientes
            </h3>
            <p className="text-gray-600">Las nuevas solicitudes aparecerán aquí</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4">{appointment.title}</h3>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center space-x-3 text-gray-700">
                    <User className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold">{appointment.student?.full_name}</span>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    <span>{new Date(appointment.requested_date).toLocaleDateString('es-ES')}</span>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Clock className="w-5 h-5 text-purple-600" />
                    <span>{appointment.requested_time}</span>
                  </div>

                  {appointment.description && (
                    <div className="flex items-start space-x-3 text-gray-700">
                      <FileText className="w-5 h-5 text-purple-600 mt-1" />
                      <p className="flex-1">{appointment.description}</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleAccept(appointment.id)}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center space-x-2"
                >
                  <Check className="w-5 h-5" />
                  <span>Aceptar Cita</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Mis Citas</h2>
        {myAppointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Calendar className="w-20 h-20 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No tienes citas aún</h3>
            <p className="text-gray-600">Acepta solicitudes pendientes para comenzar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-600"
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

                <div className="space-y-3 mb-4">
                  <div className="flex items-center space-x-3 text-gray-700">
                    <User className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold">{appointment.student?.full_name}</span>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    <span>{new Date(appointment.requested_date).toLocaleDateString('es-ES')}</span>
                  </div>

                  <div className="flex items-center space-x-3 text-gray-700">
                    <Clock className="w-5 h-5 text-purple-600" />
                    <span>{appointment.requested_time}</span>
                  </div>

                  {appointment.description && (
                    <div className="flex items-start space-x-3 text-gray-700">
                      <FileText className="w-5 h-5 text-purple-600 mt-1" />
                      <p className="flex-1">{appointment.description}</p>
                    </div>
                  )}
                </div>

                {appointment.status === 'accepted' && (
                  <button
                    onClick={() => handleComplete(appointment)}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    Marcar como Completada
                  </button>
                )}

                {appointment.notes && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm font-semibold text-blue-900 mb-1">Notas:</p>
                    <p className="text-sm text-blue-800">{appointment.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showNotesModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Completar Cita</h2>
            <p className="text-gray-600 mb-6">
              Cita con <strong>{selectedAppointment.student?.full_name}</strong>
            </p>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notas de la sesión
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Escribe tus observaciones sobre la sesión..."
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => {
                  setShowNotesModal(false);
                  setSelectedAppointment(null);
                  setNotes('');
                }}
                className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveNotes}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Guardar y Completar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
