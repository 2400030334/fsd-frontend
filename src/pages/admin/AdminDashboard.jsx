import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import api from '../../api/axios';
import { Users, ClipboardList, MessageSquare, TrendingUp, Plus, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

const chartOptions = {
  responsive: true,
  plugins: { legend: { labels: { color: '#94a3b8' } } },
  scales: {
    x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
    y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' }, beginAtZero: true, max: 5 },
  },
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const statCards = [
    { label: 'Total Students', value: data?.totals?.total_students ?? 0, icon: Users, color: 'bg-blue-500/20 text-blue-400' },
    { label: 'Active Forms',   value: data?.totals?.total_forms ?? 0,    icon: ClipboardList, color: 'bg-primary-500/20 text-primary-400' },
    { label: 'Responses',      value: data?.totals?.total_responses ?? 0, icon: MessageSquare, color: 'bg-emerald-500/20 text-emerald-400' },
    { label: 'Instructors',    value: data?.totals?.total_admins ?? 0,    icon: TrendingUp,    color: 'bg-amber-500/20 text-amber-400' },
  ];

  const barData = {
    labels: data?.courseRatings?.map(c => c.course_name) ?? [],
    datasets: [{
      label: 'Avg Rating',
      data: data?.courseRatings?.map(c => parseFloat(c.avg_rating).toFixed(2)) ?? [],
      backgroundColor: '#6366f1',
      borderRadius: 6,
    }],
  };

  const pieData = {
    labels: data?.instructorRatings?.map(i => i.instructor_name) ?? [],
    datasets: [{
      data: data?.instructorRatings?.map(i => parseFloat(i.avg_rating).toFixed(2)) ?? [],
      backgroundColor: ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b'],
      borderWidth: 0,
    }],
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Overview of feedback activity</p>
        </div>
        <Link to="/admin/create" className="btn-primary">
          <Plus className="w-4 h-4" /> New Form
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className={`stat-icon ${color}`}><Icon className="w-6 h-6" /></div>
            <div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-white mb-4">Course-wise Avg Rating</h2>
          {barData.labels.length > 0
            ? <Bar data={barData} options={chartOptions} />
            : <p className="text-slate-500 text-sm text-center py-8">No rating data yet</p>}
        </div>
        <div className="card">
          <h2 className="text-base font-semibold text-white mb-4">Instructor-wise Avg Rating</h2>
          {pieData.labels.length > 0
            ? <div className="max-h-64 flex items-center justify-center"><Pie data={pieData} options={{ responsive: true, plugins: { legend: { labels: { color: '#94a3b8' }, position: 'right' } } }} /></div>
            : <p className="text-slate-500 text-sm text-center py-8">No rating data yet</p>}
        </div>
      </div>

      {/* Recent Forms */}
      <div className="card">
        <h2 className="text-base font-semibold text-white mb-4">Recent Forms</h2>
        {data?.recentForms?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border text-slate-400">
                  <th className="text-left py-2 pr-4">Title</th>
                  <th className="text-left py-2 pr-4">Course</th>
                  <th className="text-left py-2 pr-4">Instructor</th>
                  <th className="text-left py-2 pr-4">Responses</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {data.recentForms.map(f => (
                  <tr key={f.id} className="hover:bg-surface/50 transition">
                    <td className="py-3 pr-4 font-medium text-white">{f.title}</td>
                    <td className="py-3 pr-4 text-slate-400">{f.course_name}</td>
                    <td className="py-3 pr-4 text-slate-400">{f.instructor_name}</td>
                    <td className="py-3 pr-4 text-slate-300">{f.response_count}</td>
                    <td className="py-3">
                      <span className={f.is_active ? 'badge-green' : 'badge-red'}>
                        {f.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <ClipboardList className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-500">No forms created yet.</p>
            <Link to="/admin/create" className="btn-primary mt-4 inline-flex">Create your first form</Link>
          </div>
        )}
      </div>
    </div>
  );
}
