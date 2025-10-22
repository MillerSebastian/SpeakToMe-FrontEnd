export interface UserRoleStats {
  totalUsers: number;
  students: number;
  psychologists: number;
}

export interface AppointmentStats {
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
}

function apiBaseUrl() {
  return (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000';
}

function authHeaders() {
  const token = localStorage.getItem('token') || '';
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  } as Record<string, string>;
}

export async function fetchUserRoleStats(): Promise<UserRoleStats> {
  const res = await fetch(`${apiBaseUrl()}/api/users`, {
    method: 'GET',
    headers: authHeaders(),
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

  // role_id: 1=admin, 2=psychologist, 3=student
  const students = list.filter((u: any) => Number(u.role_id ?? u.roleId ?? 3) === 3).length;
  const psychologists = list.filter((u: any) => Number(u.role_id ?? u.roleId ?? 3) === 2).length;

  return {
    totalUsers: list.length,
    students,
    psychologists,
  };
}

export async function fetchAppointmentStats(): Promise<AppointmentStats> {
  const res = await fetch(`${apiBaseUrl()}/api/appointments`, {
    method: 'GET',
    headers: authHeaders(),
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || `HTTP ${res.status}`);
  }
  const json = await res.json();
  const list: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];

  const totalAppointments = list.length;
  const pendingAppointments = list.filter((a: any) => String(a.status ?? '').toLowerCase() === 'pending').length;
  const completedAppointments = list.filter((a: any) => String(a.status ?? '').toLowerCase() === 'completed').length;

  return {
    totalAppointments,
    pendingAppointments,
    completedAppointments,
  };
}
