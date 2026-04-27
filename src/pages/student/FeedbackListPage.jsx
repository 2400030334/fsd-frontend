import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { BookOpen, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FeedbackListPage() {
  const [forms, setForms]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/feedback/available')
      .then(r => setForms(r.data))
      .catch(() => toast.error('Failed to load feedback forms'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const pending   = forms.filter(f => !f.already_submitted);
  const submitted = forms.filter(f => f.already_submitted);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">My Feedback Forms</h1>
        <p className="text-slate-400 mt-1">{pending.length} pending · {submitted.length} completed</p>
      </div>

      {/* Pending */}
      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-300 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" /> Pending
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {pending.map(f => (
              <Link key={f.id} to={`/student/submit/${f.id}`}
                className="card hover:border-primary-500/60 hover:shadow-primary-900/30 transition-all group cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 bg-primary-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-primary-400" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-primary-400 transition mt-1" />
                </div>
                <div className="mt-4">
                  <h3 className="font-semibold text-white group-hover:text-primary-300 transition leading-snug">{f.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">{f.course_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{f.instructor_name}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="badge bg-amber-500/20 text-amber-400">Pending</span>
                  <span className="text-xs text-slate-500">{new Date(f.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Submitted */}
      {submitted.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-300 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" /> Completed
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {submitted.map(f => (
              <Link key={f.id} to={`/student/results/${f.id}`}
                className="card hover:border-emerald-500/40 transition group cursor-pointer opacity-80 hover:opacity-100">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition mt-1" />
                </div>
                <div className="mt-4">
                  <h3 className="font-semibold text-white leading-snug">{f.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">{f.course_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{f.instructor_name}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="badge-green">Submitted</span>
                  <span className="text-xs text-slate-500 hover:text-emerald-400 transition">View results →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {forms.length === 0 && (
        <div className="card text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No feedback forms available yet</p>
          <p className="text-slate-500 text-sm mt-1">Check back later</p>
        </div>
      )}
    </div>
  );
}
