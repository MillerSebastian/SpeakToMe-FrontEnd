import { useEffect, useState } from 'react';
import { Profile, Role } from '../../types';
import { User, UserPlus, X } from 'lucide-react';

export function UserManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'student' | 'psychologist'>('all');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'psychologist' as 'psychologist' | 'student',
    specialization: '',
    phone: '',
  });

  const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
  const getToken = () => localStorage.getItem('token') || '';

  const roleIdToRole: Record<number, Role> = { 1: 'admin', 2: 'psychologist', 3: 'student' };
  const roleToRoleId: Record<'psychologist' | 'student', number> = { psychologist: 2, student: 3 };

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await fetch(`${apiBase}/api/users`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${getToken()}`,
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }
      const json = await res.json();
      const list: any[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.data?.items)
        ? json.data.items
        : [];
      const now = new Date().toISOString();
      const mapped: Profile[] = list.map((u: any) => ({
        id: String(u.id),
        role: roleIdToRole[Number(u.role_id ?? 3)] ?? 'student',
        full_name:
          (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : u.full_name ?? u.name ?? u.email?.split('@')[0]) || 'Usuario',
        avatar_url: '',
        bio: '',
        specialization: u.specialization ?? '',
        phone: u.phone ?? '',
        created_at: u.created_at ?? now,
        updated_at: u.updated_at ?? now,
      }));
      setUsers(mapped);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const normEmail = String(formData.email).trim().toLowerCase();
      const normPassword = String(formData.password).trim();
      const parts = String(formData.full_name).trim().split(/\s+/);
      const first_name = parts[0] ?? '';
      const last_name = parts.slice(1).join(' ') || first_name; // evitar vacío
      const role_id = roleToRoleId[formData.role];

      const res = await fetch(`${apiBase}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          email: normEmail,
          first_name,
          last_name,
          role_id,
          password: normPassword,
        }),
      });
      if (!res.ok) {
        let msg = '';
        try {
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const j = await res.json();
            msg = j.message || j.error || JSON.stringify(j);
          } else {
            msg = await res.text();
          }
        } catch {}
        throw new Error(msg || `Error al crear usuario (HTTP ${res.status})`);
      }

      setShowCreateForm(false);
      setFormData({
        email: '',
        password: '',
        full_name: '',
        role: 'psychologist',
        specialization: '',
        phone: '',
      });
      await loadUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      alert(error instanceof Error ? error.message : 'Error al crear usuario');
    }
  };

  const filteredUsers = users.filter((user) =>
    filter === 'all' ? user.role !== 'admin' : user.role === filter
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
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600 mt-1">Administra estudiantes y psicólogos</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-gradient-to-r from-purple-600 to-blue-900 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition flex items-center space-x-2"
        >
          {showCreateForm ? <X className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
          <span>{showCreateForm ? 'Cerrar' : 'Crear Usuario'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {(() => {
          const total = users.length;
          const totalStudents = users.filter((u) => u.role === 'student').length;
          const totalPsychologists = users.filter((u) => u.role === 'psychologist').length;
          const totalAdmins = users.filter((u) => u.role === 'admin').length;
          const cards = [
            { label: 'Total usuarios', value: total, color: 'from-purple-600 to-blue-900' },
            { label: 'Estudiantes', value: totalStudents, color: 'from-blue-600 to-cyan-600' },
            { label: 'Psicólogos', value: totalPsychologists, color: 'from-green-600 to-emerald-600' },
            { label: 'Admins', value: totalAdmins, color: 'from-gray-700 to-gray-900' },
          ];
          return cards.map((c) => (
            <div key={c.label} className={`bg-gradient-to-r ${c.color} text-white rounded-xl p-5 shadow-md`}>
              <div className="text-sm opacity-90">{c.label}</div>
              <div className="text-3xl font-bold">{c.value}</div>
            </div>
          ));
        })()}
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Crear Nuevo Usuario</h2>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre completo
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value as 'psychologist' | 'student' })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                >
                  <option value="psychologist">Psicólogo</option>
                  <option value="student">Estudiante</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  required
                  minLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                />
              </div>

              {formData.role === 'psychologist' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Especialización
                  </label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-blue-900 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition"
            >
              Crear Usuario
            </button>
          </form>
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
            Todos ({users.filter((u) => u.role !== 'admin').length})
          </button>
          <button
            onClick={() => setFilter('student')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'student'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Estudiantes ({users.filter((u) => u.role === 'student').length})
          </button>
          <button
            onClick={() => setFilter('psychologist')}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'psychologist'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Psicólogos ({users.filter((u) => u.role === 'psychologist').length})
          </button>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <User className="w-20 h-20 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay usuarios</h3>
          <p className="text-gray-600">Crea el primer usuario para comenzar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                  {user.full_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{user.full_name}</h3>
                  <p className="text-sm text-gray-600 capitalize">{user.role}</p>
                  {user.specialization && (
                    <p className="text-sm text-purple-600 mt-1">{user.specialization}</p>
                  )}
                  {user.phone && (
                    <p className="text-sm text-gray-500 mt-2">{user.phone}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
