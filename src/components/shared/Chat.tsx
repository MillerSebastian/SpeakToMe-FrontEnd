import { useEffect, useState, useRef } from 'react';
import { Message, Profile, Role } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Send, User } from 'lucide-react';

export function Chat() {
  const { profile } = useAuth();
  const [contacts, setContacts] = useState<Profile[]>([]);
  const [selectedContact, setSelectedContact] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
  const getToken = () => localStorage.getItem('token') || '';

  useEffect(() => {
    loadContacts();
  }, [profile]);

  useEffect(() => {
    if (selectedContact) {
      loadMessages(selectedContact.id);
    }
  }, [selectedContact]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadContacts = async () => {
    try {
      const token = getToken();
      if (!token) {
        console.warn('Token no disponible: inicia sesión para cargar contactos');
        return;
      }
      let roleId: number | null = null;
      if (profile?.role === 'admin') roleId = 2; // psicólogos
      else if (profile?.role === 'student') roleId = 2; // psicólogos
      else if (profile?.role === 'psychologist') roleId = 1; // admins (por ahora)
      if (!roleId) return;
      // Fetch with retry/backoff on 429
      const fetchWithRetry = async (url: string, tries = 3): Promise<Response> => {
        let attempt = 0;
        let lastErr: any = null;
        while (attempt < tries) {
          const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
          if (r.status !== 429) return r;
          // read retryAfter from header or json
          let waitSec = Number(r.headers.get('Retry-After')) || 0;
          try {
            const body = await r.clone().json();
            if (!waitSec && body?.retryAfter) waitSec = Number(body.retryAfter);
          } catch {}
          if (!waitSec) waitSec = 5 * (attempt + 1);
          await new Promise((res) => setTimeout(res, waitSec * 1000));
          attempt++;
          lastErr = r;
        }
        return lastErr as Response;
      };

      const res = await fetchWithRetry(`${apiBase}/api/users?role_id=${roleId}`);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      const list: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      const now = new Date().toISOString();
      const mapped: Profile[] = list
        .map((u: any) => ({
          id: String(u.id),
          role: (u.role_id === 1 ? 'admin' : u.role_id === 2 ? 'psychologist' : 'student') as Role,
          full_name:
            (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : u.full_name ?? u.name ?? u.email?.split('@')[0]) || 'Usuario',
          avatar_url: '',
          bio: '',
          specialization: u.specialization ?? '',
          phone: u.phone ?? '',
          created_at: u.created_at ?? now,
          updated_at: u.updated_at ?? now,
        }))
        .filter((c: Profile) => c.id !== profile?.id);
      setContacts(mapped);
      if (mapped.length > 0) setSelectedContact(mapped[0]);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (contactId: string) => {
    try {
      const token = getToken();
      if (!token) {
        console.warn('Token no disponible: inicia sesión para cargar mensajes');
        return;
      }
      const myId = String(profile?.id ?? '');
      // Retry on 429
      const fetchWithRetry = async (tries = 3): Promise<Response> => {
        let attempt = 0;
        let last: any = null;
        while (attempt < tries) {
          const r = await fetch(`${apiBase}/api/messages/conversation/${myId}/${contactId}`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          });
          if (r.status !== 429) return r;
          let waitSec = Number(r.headers.get('Retry-After')) || 0;
          try {
            const body = await r.clone().json();
            if (!waitSec && body?.retryAfter) waitSec = Number(body.retryAfter);
          } catch {}
          if (!waitSec) waitSec = 5 * (attempt + 1);
          await new Promise((res) => setTimeout(res, waitSec * 1000));
          attempt++;
          last = r;
        }
        return last as Response;
      };
      const res = await fetchWithRetry();
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      const msgsRaw: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      msgsRaw.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      const mapped: Message[] = msgsRaw.map((m: any) => ({
        id: String(m.id),
        sender_id: String(m.sender_id),
        receiver_id: String(m.recipient_id),
        content: String(m.content ?? ''),
        read: Boolean(m.read ?? (m.is_read === 1 || m.is_read === true)),
        created_at: String(m.created_at),
      }));
      setMessages(mapped);

      // Marcar como leídos los mensajes recibidos aún no leídos
      await Promise.all(
        mapped
          .filter((m) => m.receiver_id === profile?.id && !m.read)
          .map(async (m) => {
            try {
              const r = await fetch(`${apiBase}/api/messages/${m.id}/read`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
              });
              return r.ok;
            } catch {
              return false;
            }
          })
      );
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    try {
      // Retry on 429
      const postWithRetry = async (tries = 3): Promise<Response> => {
        let attempt = 0;
        let last: any = null;
        while (attempt < tries) {
          const r = await fetch(`${apiBase}/api/messages`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Authorization: `Bearer ${getToken()}`,
            },
            body: JSON.stringify({ recipient_id: Number(selectedContact.id), content: newMessage }),
          });
          if (r.status !== 429) return r;
          let waitSec = Number(r.headers.get('Retry-After')) || 0;
          try {
            const body = await r.clone().json();
            if (!waitSec && body?.retryAfter) waitSec = Number(body.retryAfter);
          } catch {}
          if (!waitSec) waitSec = 5 * (attempt + 1);
          await new Promise((res) => setTimeout(res, waitSec * 1000));
          attempt++;
          last = r;
        }
        return last as Response;
      };
      const res = await postWithRetry();
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'No se pudo enviar el mensaje');
      }

      setNewMessage('');
      await loadMessages(selectedContact.id);
    } catch (error) {
      console.error('Error sending message:', error);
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
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Mensajes</h1>

      <div className="bg-white rounded-xl shadow-md overflow-hidden" style={{ height: '600px' }}>
        <div className="flex h-full">
          <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
            {contacts.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <User className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No hay contactos disponibles</p>
              </div>
            ) : (
              contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={`w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition border-b border-gray-100 ${
                    selectedContact?.id === contact.id ? 'bg-purple-50' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {contact.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-gray-900">{contact.full_name}</p>
                    <p className="text-sm text-gray-500 capitalize">{contact.role}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="flex-1 flex flex-col">
            {selectedContact ? (
              <>
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold">
                      {selectedContact.full_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selectedContact.full_name}</p>
                      <p className="text-sm text-gray-500 capitalize">{selectedContact.role}</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => {
                    const isSent = message.sender_id === profile?.id;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            isSent
                              ? 'bg-gradient-to-r from-purple-600 to-blue-900 text-white'
                              : 'bg-gray-200 text-gray-900'
                          }`}
                        >
                          <p>{message.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isSent ? 'text-purple-100' : 'text-gray-500'
                            }`}
                          >
                            {new Date(message.created_at).toLocaleTimeString('es-ES', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex space-x-4">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Escribe un mensaje..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="bg-gradient-to-r from-purple-600 to-blue-900 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <User className="w-20 h-20 mx-auto mb-4 opacity-50" />
                  <p>Selecciona un contacto para comenzar a chatear</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
