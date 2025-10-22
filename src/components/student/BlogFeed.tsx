import { useEffect, useState } from 'react';
import { BlogPost } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Send, Smile } from 'lucide-react';

const MOODS = ['😊', '😔', '😌', '🤔', '😴', '🎉', '💪', '🌟'];

export function BlogFeed() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [newPost, setNewPost] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = newPost.trim();
  const titleCandidate = trimmed.slice(0, 30);
  const isContentValid = trimmed.length >= 10;
  const isTitleValid = titleCandidate.length >= 5;

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setError(null);
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const res = await fetch(`${apiBase}/api/profiles/blog-posts`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (!res.ok) {
        // Fallback a mis posts
        const resMine = await fetch(`${apiBase}/api/profiles/blog-posts/my-posts`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (!resMine.ok) throw new Error(await res.text());
        const jsonMine = await resMine.json();
        const listMine: any[] = Array.isArray(jsonMine) ? jsonMine : Array.isArray(jsonMine?.data) ? jsonMine.data : [];
        const mappedMine: BlogPost[] = listMine.map((p: any) => ({
          id: String(p.id),
          author_id: p.author_id != null ? String(p.author_id) : undefined,
          content: String(p.content ?? ''),
          mood: String(p.status_mood ?? p.mood ?? ''),
          created_at: String(p.created_at ?? new Date().toISOString()),
          author: p.author
            ? {
                id: String(p.author.id ?? ''),
                role: 'student',
                full_name: String(
                  (p.author.first_name && p.author.last_name
                    ? `${p.author.first_name} ${p.author.last_name}`
                    : p.author.full_name ?? p.author.name ?? p.author.email?.split('@')[0]) || 'Usuario'
                ),
                avatar_url: '',
                bio: '',
                specialization: p.author.specialization ?? '',
                phone: p.author.phone ?? '',
                created_at: String(p.author.created_at ?? new Date().toISOString()),
                updated_at: String(p.author.updated_at ?? new Date().toISOString()),
              }
            : undefined,
        }));
        setPosts(mappedMine);
      } else {
        const json = await res.json();
        const list: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        const mapped: BlogPost[] = list.map((p: any) => ({
          id: String(p.id),
          author_id: p.author_id != null ? String(p.author_id) : undefined,
          content: String(p.content ?? p.title ?? ''),
          mood: String(p.status_mood ?? p.mood ?? ''),
          created_at: String(p.created_at ?? new Date().toISOString()),
          author: p.author
            ? {
                id: String(p.author.id ?? ''),
                role: 'student',
                full_name: String(
                  (p.author.first_name && p.author.last_name
                    ? `${p.author.first_name} ${p.author.last_name}`
                    : p.author.full_name ?? p.author.name ?? p.author.email?.split('@')[0]) || 'Usuario'
                ),
                avatar_url: '',
                bio: '',
                specialization: p.author.specialization ?? '',
                phone: p.author.phone ?? '',
                created_at: String(p.author.created_at ?? new Date().toISOString()),
                updated_at: String(p.author.updated_at ?? new Date().toISOString()),
              }
            : undefined,
        }));
        setPosts(mapped);
      }
    } catch (err: any) {
      console.error('Error loading posts:', err);
      setError(typeof err === 'string' ? err : err?.message || 'Error cargando posts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    if (!isTitleValid || !isContentValid) {
      setError('El título debe tener al menos 5 caracteres y el contenido al menos 10.');
      return;
    }

    setSubmitting(true);
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000';
      const token = localStorage.getItem('token') || '';
      if (!token) throw new Error('No autenticado');
      const statusMoodMap: Record<string, string> = {
        '😊': 'happy',
        '😌': 'neutral',
        '😔': 'sad',
        '🤔': 'anxious',
        '😴': 'neutral',
        '🎉': 'happy',
        '💪': 'happy',
        '🌟': 'happy',
      };
      const status_mood = statusMoodMap[selectedMood] || undefined;
      const title = titleCandidate;
      const res = await fetch(`${apiBase}/api/profiles/blog-posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, content: newPost, status_mood }),
      });
      if (!res.ok) throw new Error(await res.text());
      setNewPost('');
      setSelectedMood('');
      loadPosts();
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setSubmitting(false);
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Blog de la Comunidad</h1>
        <p className="text-gray-600">Comparte tus pensamientos y conecta con otros estudiantes</p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ¿Cómo te sientes hoy?
            </label>
            <div className="flex flex-wrap gap-2 mb-4">
              {MOODS.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setSelectedMood(mood)}
                  className={`text-3xl p-2 rounded-lg transition transform hover:scale-110 ${
                    selectedMood === mood
                      ? 'bg-purple-100 ring-2 ring-purple-500'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <MessageSquare className="w-4 h-4" />
              <span>Comparte algo</span>
            </label>
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="¿Qué está pasando?"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !trimmed || !isTitleValid || !isContentValid}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-900 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <Send className="w-5 h-5" />
            <span>{submitting ? 'Publicando...' : 'Publicar'}</span>
          </button>
        </form>
      </div>

      {(!isTitleValid || !isContentValid) && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-6 text-sm">
          El título debe tener al menos 5 caracteres y el contenido al menos 10.
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{String(error)}</div>
      )}

      {posts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Smile className="w-20 h-20 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No hay publicaciones aún
          </h3>
          <p className="text-gray-600">Sé el primero en compartir algo</p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {post.author?.full_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-bold text-gray-900">{post.author?.full_name}</h3>
                    {post.mood && <span className="text-2xl">{post.mood}</span>}
                    <span className="text-sm text-gray-500">
                      {new Date(post.created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
