import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { Trash2, BarChart2, Plus, ClipboardList, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ManageFormsPage() {
  const [forms, setForms]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [deleting, setDeleting] = useState(null);

  const loadForms = () => {
    api.get('/admin/feedback')
      .then(r => setForms(r.data))
      .catch(() => toast.error('Failed to load forms'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadForms(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this form and all its responses?')) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/feedback/${id}`);
      toast.success('Form deleted');
      setForms(f => f.filter(x => x.id !== id));
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  const filtered = forms.filter(f =>
    f.title.toLowerCase().includes(search.toLowerCase()) ||
    f.course_name.toLowerCase().includes(search.toLowerCase()) ||
    f.instructor_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Forms</h1>
          <p className="text-slate-400 mt-1">{forms.length} forms total</p>
        </div>
        <Link to="/admin/create" className="btn-primary"><Plus className="w-4 h-4" />New Form</Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input className="input pl-10" placeholder="Search by title, course or instructor…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-14">
          <ClipboardList className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No forms found</p>
          <Link to="/admin/create" className="btn-primary mt-4 inline-flex">Create first form</Link>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border bg-surface/50">
                  {['Title','Course','Instructor','Responses','Status','Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filtered.map(f => (
                  <tr key={f.id} className="hover:bg-surface/40 transition">
                    <td className="px-5 py-3.5 font-medium text-white max-w-xs truncate">{f.title}</td>
                    <td className="px-5 py-3.5 text-slate-400">{f.course_name}</td>
                    <td className="px-5 py-3.5 text-slate-400">{f.instructor_name}</td>
                    <td className="px-5 py-3.5">
                      <span className="badge-blue">{f.response_count} responses</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={f.is_active ? 'badge-green' : 'badge-red'}>
                        {f.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link to={`/admin/reports/${f.id}`}
                          className="btn-sm btn-ghost text-xs">
                          <BarChart2 className="w-3.5 h-3.5" />Reports
                        </Link>
                        <button
                          onClick={() => handleDelete(f.id)}
                          disabled={deleting === f.id}
                          className="btn-sm btn-danger text-xs">
                          {deleting === f.id
                            ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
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
