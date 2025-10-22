export type Role = 'admin' | 'psychologist' | 'student';

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  avatar_url: string;
  bio: string;
  specialization: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  student_id: string;
  psychologist_id: string | null;
  title: string;
  description: string;
  requested_date: string;
  requested_time: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  notes: string;
  created_at: string;
  updated_at: string;
  student?: Profile;
  psychologist?: Profile;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
  sender?: Profile;
  receiver?: Profile;
}

export interface BlogPost {
  id: string;
  author_id: string;
  content: string;
  mood: string;
  created_at: string;
  author?: Profile;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
  user?: Profile;
}

// Local no-op stub to satisfy existing calls without any database
type QueryResult<T> = Promise<{ data: T | null; error: null }>;

function createThenable<TList = any[]>(listResult: TList) {
  const thenable: any = {
    eq: (_col: string, _val: any) => thenable,
    or: (_expr: string) => thenable,
    order: (_col: string, _opts?: any) => thenable,
    maybeSingle: (): QueryResult<any> => Promise.resolve({ data: null, error: null }),
    then: (resolve: any) => resolve({ data: listResult, error: null }),
  };
  return thenable;
}

function createNoopQuery<T = any>() {
  const api: any = {
    select: (_cols?: string) => createThenable<any[]>([]),
    insert: (_values: any) => ({ then: (resolve: any) => resolve({ error: null }) }),
    update: (_values: any) => createThenable<any[]>([]),
    eq: (_col: string, _val: any) => api,
    or: (_expr: string) => api,
    order: (_col: string, _opts?: any) => api,
    maybeSingle: (): QueryResult<T> => Promise.resolve({ data: null as any, error: null }),
  };
  return api;
}

export const supabase = {
  from: (_table: string) => {
    return createNoopQuery<any>();
  },
  auth: {
    getSession: async () => ({ data: { session: null as any } }),
    onAuthStateChange: (_cb: any) => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: async (_args: any) => ({ error: null }),
    signUp: async (_args: any) => ({ data: { user: { id: 'local-user' } }, error: null }),
    signOut: async () => ({ error: null }),
  },
  channel: (_name: string) => ({
    on: (_event: any, _filter: any, _cb: any) => ({ subscribe: () => ({}) }),
  }),
  removeChannel: (_ch: any) => {},
};
