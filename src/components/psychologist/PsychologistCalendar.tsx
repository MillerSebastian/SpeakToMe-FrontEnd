import { useEffect, useState } from 'react';
import { Appointment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar as CalendarIcon, Clock, User } from 'lucide-react';

export function PsychologistCalendar() {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/appointments/my-appointments?limit=200`, {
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
      }));
      const mine = mapped.filter(
        (apt) => apt.psychologist_id === profile?.id && (apt.status === 'accepted' || apt.status === 'completed')
      );
      setAppointments(mine);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const getAppointmentsForDate = (date: string) => {
    return appointments.filter((apt) => {
      const d = String(apt.requested_date || '').split('T')[0];
      return d === date;
    });
  };

  const selectedAppointments = getAppointmentsForDate(selectedDate);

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Calendario</h1>
        <p className="text-gray-600">Visualiza tus citas programadas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {new Date(currentYear, currentMonth).toLocaleDateString('es-ES', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
              <div key={day} className="text-center font-semibold text-gray-700 py-2">
                {day}
              </div>
            ))}

            {days.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square"></div>;
              }

              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(
                2,
                '0'
              )}-${String(day).padStart(2, '0')}`;
              const dayAppointments = getAppointmentsForDate(dateStr);
              const isSelected = dateStr === selectedDate;
              const isToday =
                dateStr === new Date().toISOString().split('T')[0];

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`aspect-square p-2 rounded-lg border transition ${
                    isSelected
                      ? 'bg-purple-600 text-white border-purple-600'
                      : isToday
                      ? 'bg-blue-50 border-blue-300 text-blue-900'
                      : dayAppointments.length > 0
                      ? 'bg-green-50 border-green-300 hover:bg-green-100'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-sm font-semibold">{day}</div>
                  {dayAppointments.length > 0 && (
                    <div className="text-xs mt-1">
                      {dayAppointments.length} cita{dayAppointments.length > 1 ? 's' : ''}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Citas del {new Date(selectedDate).toLocaleDateString('es-ES')}
          </h2>

          {selectedAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No hay citas este día</p>
            </div>
          ) : (
            <div className="space-y-4">
              {selectedAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <h3 className="font-semibold text-gray-900 mb-2">{appointment.title}</h3>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span>{appointment.requested_time}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-700">
                      <User className="w-4 h-4 text-purple-600" />
                      <span>{appointment.student?.full_name}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        appointment.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {appointment.status === 'completed' ? 'Completada' : 'Aceptada'}
                    </span>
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
