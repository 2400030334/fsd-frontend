import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import api from '../../api/axios';
import { ArrowLeft, Users, Star, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const BAR_OPTS = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
    y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' }, beginAtZero: true },
  },
};

export default function StudentResultsPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/student/feedback/${id}/results`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [id]);

  if (!id) return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Aggregated Results</h1>
        <p className="text-slate-400 mt-1">Select a completed form to view its summary</p>
      </div>
      <div className="card text-center py-16">
        <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">Go to <Link to="/student" className="text-primary-400 underline">My Feedback</Link> and click a completed form to see results.</p>
      </div>
    </div>
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!data) return <p className="text-red-400">Results not found.</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button onClick={() => navigate('/student')}
          className="text-slate-400 hover:text-slate-200 flex items-center gap-1 text-sm mb-3 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to my forms
        </button>
        <h1 className="text-2xl font-bold text-white">{data.form.title}</h1>
        <p className="text-slate-400 mt-1">{data.form.course_name} · {data.form.instructor_name}</p>
        <p className="text-xs text-slate-500 mt-1 italic">Showing aggregated results only – individual responses are private.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="stat-icon bg-blue-500/20 text-blue-400"><Users className="w-5 h-5" /></div>
          <div>
            <p className="text-xl font-bold text-white">{data.totalResponses}</p>
            <p className="text-xs text-slate-400">Total Responses</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon bg-amber-500/20 text-amber-400"><Star className="w-5 h-5" /></div>
          <div>
            {(() => {
              const rqs  = data.questions.filter(q => q.type === 'rating' && q.stats.average !== null);
              const avg  = rqs.length ? (rqs.reduce((s, q) => s + parseFloat(q.stats.average), 0) / rqs.length).toFixed(2) : 'N/A';
              return <><p className="text-xl font-bold text-white">{avg}</p><p className="text-xs text-slate-400">Avg Rating</p></>;
            })()}
          </div>
        </div>
      </div>

      {/* Questions */}
      {data.questions.map((q, i) => (
        <div key={q.id} className="card space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 bg-primary-600/20 text-primary-400 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">
              {i + 1}
            </span>
            <div className="flex-1">
              <p className="font-semibold text-white">{q.question_text}</p>
              <span className="badge-blue mt-1">{q.type}</span>
            </div>
          </div>

          {q.type === 'rating' && (
            <div className="space-y-2 pl-10">
              <div className="h-32">
                <Bar
                  data={{
                    labels: ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'],
                    datasets: [{ data: q.stats.distribution?.map(d => d.count) ?? [], backgroundColor: '#6366f1', borderRadius: 4 }],
                  }}
                  options={BAR_OPTS}
                />
              </div>
              <p className="text-sm text-slate-300">
                Average: <span className="font-bold text-amber-400">{q.stats.average ?? 'N/A'} / 5</span>
              </p>
            </div>
          )}

          {q.type === 'mcq' && (
            <div className="pl-10 space-y-2">
              {q.stats.distribution?.map(d => {
                const total = q.stats.distribution.reduce((s, x) => s + x.count, 0);
                const pct   = total ? Math.round((d.count / total) * 100) : 0;
                return (
                  <div key={d.option}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-300">{d.option}</span>
                      <span className="text-slate-400">{pct}%</span>
                    </div>
                    <div className="h-2 bg-surface-border rounded-full">
                      <div className="h-full bg-primary-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {q.type === 'text' && (
            <p className="pl-10 text-sm text-slate-400">
              {q.stats.responseCount ?? 0} text response(s) collected (private)
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
