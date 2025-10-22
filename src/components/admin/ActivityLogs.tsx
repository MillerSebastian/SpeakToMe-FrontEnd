import { useEffect, useState } from 'react';
import { ActivityLog, Profile, Role } from '../../types';
import { Activity, Clock, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function ActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    loadLogs();
  }, [profile]);

  const loadLogs = async () => {
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token || !profile?.id) {
        setLogs([]);
        setLoading(false);
        return;
      }
      const res = await fetch(`${apiBase}/api/users/${profile.id}/activity`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }
      const json = await res.json();
      const raw: any[] = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.data?.items)
        ? json.data.items
        : [];

      const mapUser = (u: any): Profile | undefined => {
        if (!u) return undefined;
        const roleId = Number(u.role_id ?? 3);
        const roleMap: Record<number, Role> = { 1: 'admin', 2: 'psychologist', 3: 'student' };
        const now = new Date().toISOString();
        return {
          id: String(u.id ?? ''),
          role: roleMap[roleId] ?? 'student',
          full_name:
            (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : u.full_name ?? u.name ?? u.email?.split('@')[0]) || 'Usuario',
          avatar_url: '',
          bio: '',
          specialization: u.specialization ?? '',
          phone: u.phone ?? '',
          created_at: u.created_at ?? now,
          updated_at: u.updated_at ?? now,
        };
      };

      const mapped: ActivityLog[] = raw.map((r: any) => ({
        id: String(r.id ?? ''),
        user_id: String(r.user_id ?? r.userId ?? ''),
        action: String(r.action ?? ''),
        details: (typeof r.details === 'object' && r.details !== null) ? r.details : {},
        created_at: String(r.created_at ?? r.timestamp ?? new Date().toISOString()),
        user: mapUser(r.user),
      }));
      setLogs(mapped);
    } catch (error) {
      console.error('Error loading logs:', error);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Registro de Actividad</h1>
        <p className="text-gray-600">Monitoreo de todas las acciones del sistema</p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Activity className="w-20 h-20 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay registros</h3>
          <p className="text-gray-600">Los logs de actividad aparecerán aquí</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usuario
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Detalles
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha y Hora
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {log.user ? (
                          <>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                              {log.user.full_name.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {log.user.full_name}
                              </div>
                              <div className="text-sm text-gray-500 capitalize">{log.user.role}</div>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center text-gray-500">
                            <User className="w-5 h-5 mr-2" />
                            <span className="text-sm">Usuario eliminado</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {Object.keys(log.details).length > 0 ? (
                          <pre className="text-xs text-gray-600 overflow-x-auto max-w-md">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        ) : (
                          <span className="text-gray-400">Sin detalles</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <div>
                          <div>{new Date(log.created_at).toLocaleDateString('es-ES')}</div>
                          <div className="text-xs">
                            {new Date(log.created_at).toLocaleTimeString('es-ES')}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
