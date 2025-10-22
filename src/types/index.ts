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
  psychologist_id: string | null | undefined;
  title: string;
  description: string;
  requested_date: string;
  requested_time: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled' | string;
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
  author_id?: string;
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
