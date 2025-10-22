import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Phone, FileText, Save } from 'lucide-react';

export function Profile() {
  const { profile } = useAuth();
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    bio: '',
    specialization: '',
    avatar_url: '',
    license_number: '',
    specialty: '',
    professional_experience: '',
    availability_start: '',
    availability_end: '',
    max_appointments_per_day: '',
    is_available: false as boolean,
    semester: '',
    program: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        phone: profile.phone,
        bio: profile.bio,
        specialization: profile.specialization,
        avatar_url: profile.avatar_url || '',
        license_number: '',
        specialty: profile.specialization || '',
        professional_experience: '',
        availability_start: '',
        availability_end: '',
        max_appointments_per_day: '',
        is_available: false,
        semester: '',
        program: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
      });
    }
  }, [profile]);

  useEffect(() => {
    const loadRoleProfile = async () => {
      try {
        const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
        const token = localStorage.getItem('token') || '';
        if (!token) return;
        if (profile?.role === 'psychologist') {
          let res = await fetch(`${apiBase}/api/profiles/psychologists/my-profile`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          });
          if (!res.ok && res.status === 404 && profile?.id) {
            res = await fetch(`${apiBase}/api/profiles/psychologists/user/${profile.id}`, {
              headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            });
          }
          if (res.ok) {
            const json = await res.json();
            const p = json?.data ?? json;
            setFormData((prev) => ({
              ...prev,
              specialty: String(p?.specialty ?? prev.specialty),
              license_number: String(p?.license_number ?? prev.license_number),
              professional_experience: p?.professional_experience != null ? String(p.professional_experience) : prev.professional_experience,
              availability_start: p?.availability_start ? String(p.availability_start).slice(0, 5) : prev.availability_start,
              availability_end: p?.availability_end ? String(p.availability_end).slice(0, 5) : prev.availability_end,
              max_appointments_per_day: p?.max_appointments_per_day != null ? String(p.max_appointments_per_day) : prev.max_appointments_per_day,
              is_available: Boolean(p?.is_available ?? prev.is_available),
            }));
          }
        } else if (profile?.role === 'student') {
          let res = await fetch(`${apiBase}/api/profiles/students/my-profile`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          });
          if (!res.ok && res.status === 404 && profile?.id) {
            res = await fetch(`${apiBase}/api/profiles/students/user/${profile.id}`, {
              headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            });
          }
          if (res.ok) {
            const json = await res.json();
            const p = json?.data ?? json;
            setFormData((prev) => ({
              ...prev,
              semester: p?.semester != null ? String(p.semester) : prev.semester,
              program: String(p?.program ?? prev.program),
              emergency_contact_name: String(p?.emergency_contact_name ?? prev.emergency_contact_name),
              emergency_contact_phone: String(p?.emergency_contact_phone ?? prev.emergency_contact_phone),
            }));
          }
        }
      } catch {}
    };
    loadRoleProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token || !profile?.id) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/users/${profile.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phone: formData.phone,
          avatar_url: formData.avatar_url,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }

      if (profile.role === 'psychologist') {
        const startHHMM = formData.availability_start ? formData.availability_start.slice(0, 5) : undefined;
        const endHHMM = formData.availability_end ? formData.availability_end.slice(0, 5) : undefined;
        const body: any = {
          specialty: formData.specialty || formData.specialization,
          license_number: formData.license_number,
          bio: formData.bio,
        };
        if (formData.professional_experience) body.professional_experience = Number(formData.professional_experience);
        if (startHHMM) body.availability_start = startHHMM;
        if (endHHMM) body.availability_end = endHHMM;
        if (formData.max_appointments_per_day) body.max_appointments_per_day = Number(formData.max_appointments_per_day);
        body.is_available = Boolean(formData.is_available);
        let r2 = await fetch(`${apiBase}/api/profiles/psychologists/my-profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
        if (!r2.ok && (r2.status === 404 || r2.status === 400)) {
          // Ensure required field for POST
          if (!body.license_number) {
            throw new Error('license_number es requerido para crear el perfil de psicólogo');
          }
          r2 = await fetch(`${apiBase}/api/profiles/psychologists`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify(body),
          });
        }
        if (!r2.ok) throw new Error(await r2.text());
      } else if (profile.role === 'student') {
        let r3 = await fetch(`${apiBase}/api/profiles/students/my-profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            semester: formData.semester ? Number(formData.semester) : undefined,
            program: formData.program || undefined,
            emergency_contact_name: formData.emergency_contact_name || undefined,
            emergency_contact_phone: formData.emergency_contact_phone || undefined,
          }),
        });
        if (!r3.ok && r3.status === 404) {
          r3 = await fetch(`${apiBase}/api/profiles/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              student_id: Number(profile.id),
              semester: formData.semester ? Number(formData.semester) : undefined,
              program: formData.program || undefined,
              emergency_contact_name: formData.emergency_contact_name || undefined,
              emergency_contact_phone: formData.emergency_contact_phone || undefined,
            }),
          });
        }
        if (!r3.ok) throw new Error(await r3.text());
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Perfil</h1>
        <p className="text-gray-600">Actualiza tu información personal</p>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-blue-900 h-32"></div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6">
            <div className="w-32 h-32 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center">
              {formData.avatar_url ? (
                <img src={formData.avatar_url} alt="avatar" className="w-28 h-28 rounded-full object-cover" />
              ) : (
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white text-4xl font-bold">
                  {profile?.full_name.charAt(0)}
                </div>
              )}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-1">Rol</p>
            <p className="text-lg font-semibold text-gray-900 capitalize">{profile?.role}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                Perfil actualizado correctamente
              </div>
            )}

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4" />
                <span>Nombre completo</span>
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                required
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4" />
                <span>URL de foto de perfil</span>
              </label>
              <input
                type="url"
                value={formData.avatar_url}
                onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
            </div>

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4" />
                <span>Teléfono</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
            </div>

            {profile?.role === 'psychologist' && (
              <>
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                    <FileText className="w-4 h-4" />
                    <span>Especialización</span>
                  </label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value, specialty: e.target.value })}
                    placeholder="Ej: Psicología Clínica"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Número de licencia</label>
                    <input
                      type="text"
                      value={formData.license_number}
                      onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Años de experiencia</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.professional_experience}
                      onChange={(e) => setFormData({ ...formData, professional_experience: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Inicio disponibilidad</label>
                    <input
                      type="time"
                      value={formData.availability_start}
                      onChange={(e) => setFormData({ ...formData, availability_start: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fin disponibilidad</label>
                    <input
                      type="time"
                      value={formData.availability_end}
                      onChange={(e) => setFormData({ ...formData, availability_end: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Citas máximas por día</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.max_appointments_per_day}
                      onChange={(e) => setFormData({ ...formData, max_appointments_per_day: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    id="is_available"
                    type="checkbox"
                    checked={formData.is_available}
                    onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                    className="h-4 w-4 text-purple-600 border-gray-300 rounded"
                  />
                  <label htmlFor="is_available" className="text-sm text-gray-700">
                    Disponible para nuevas citas
                  </label>
                </div>
              </>
            )}

            {profile?.role === 'student' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Semestre</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Programa</label>
                    <input
                      type="text"
                      value={formData.program}
                      onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contacto de emergencia (nombre)</label>
                    <input
                      type="text"
                      value={formData.emergency_contact_name}
                      onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contacto de emergencia (teléfono)</label>
                    <input
                      type="tel"
                      value={formData.emergency_contact_phone}
                      onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4" />
                <span>Biografía</span>
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Cuéntanos sobre ti..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-900 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <Save className="w-5 h-5" />
              <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
