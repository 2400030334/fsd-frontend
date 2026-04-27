import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import api from '../../api/axios';
import { Download, ArrowLeft, Users, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const BAR_OPTS = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
    y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' }, beginAtZero: true },
  },
};

export default function ReportPage() {
  const { id } = useParams();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/admin/feedback/${id}/results`)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [id]);

  const exportCSV = async () => {
    try {
      const resp = await api.get(`/admin/feedback/${id}/export`, { responseType: 'blob' });
      const url  = URL.createObjectURL(resp.data);
      const a    = document.createElement('a'); a.href = url;
      a.download = `feedback_${id}.csv`; a.click(); URL.revokeObjectURL(url);
    } catch { toast.error('Export failed'); }
  };

  const exportPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(data.form.title, 14, 20);
    doc.setFontSize(10);
    doc.text(`Course: ${data.form.course_name}  |  Instructor: ${data.form.instructor_name}`, 14, 28);
    doc.text(`Total Responses: ${data.totalResponses}`, 14, 34);

    let y = 44;
    data.questions.forEach((q, i) => {
      doc.setFontSize(11);
      doc.text(`${i + 1}. ${q.question_text}  [${q.type}]`, 14, y);
      y += 7;
      if (q.type === 'rating' && q.stats.distribution) {
        autoTable(doc, {
          startY: y,
          head: [['Rating', 'Count']],
          body: q.stats.distribution.map(d => [d.rating, d.count]),
          margin: { left: 14 },
        });
        y = doc.lastAutoTable.finalY + 8;
        doc.text(`Average: ${q.stats.average ?? 'N/A'}`, 14, y); y += 10;
      } else if (q.type === 'mcq' && q.stats.distribution) {
        autoTable(doc, {
          startY: y,
          head: [['Option', 'Count']],
          body: q.stats.distribution.map(d => [d.option, d.count]),
          margin: { left: 14 },
        });
        y = doc.lastAutoTable.finalY + 10;
      } else {
        doc.setFontSize(9);
        doc.text(`${q.stats.responses?.length ?? q.stats.responseCount ?? 0} text response(s)`, 14, y);
        y += 10;
      }
    });
    doc.save(`feedback_report_${id}.pdf`);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!data) return <p className="text-red-400">Report not found.</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <Link to="/admin/forms" className="text-slate-400 hover:text-slate-200 flex items-center gap-1 text-sm mb-2 transition">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Forms
          </Link>
          <h1 className="text-2xl font-bold text-white">{data.form.title}</h1>
          <p className="text-slate-400 mt-1">{data.form.course_name} · {data.form.instructor_name}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCSV} className="btn-ghost text-sm">
            <Download className="w-4 h-4" />Export CSV
          </button>
          <button onClick={exportPDF} className="btn-primary text-sm">
            <Download className="w-4 h-4" />Export PDF
          </button>
        </div>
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
              const ratingQs = data.questions.filter(q => q.type === 'rating' && q.stats.average !== null);
              const avg = ratingQs.length
                ? (ratingQs.reduce((s, q) => s + parseFloat(q.stats.average), 0) / ratingQs.length).toFixed(2)
                : 'N/A';
              return <><p className="text-xl font-bold text-white">{avg}</p><p className="text-xs text-slate-400">Avg Overall Rating</p></>;
            })()}
          </div>
        </div>
      </div>

      {/* Per-question cards */}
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
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-2">
                {q.stats.distribution?.map(d => (
                  <div key={d.rating} className="text-center">
                    <div className="text-2xl font-bold text-white">{d.count}</div>
                    <div className="text-xs text-amber-400">{'★'.repeat(d.rating)}</div>
                  </div>
                ))}
              </div>
              <div className="h-32">
                <Bar
                  data={{
                    labels: ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'],
                    datasets: [{
                      data: q.stats.distribution?.map(d => d.count) ?? [],
                      backgroundColor: '#6366f1', borderRadius: 4,
                    }],
                  }}
                  options={BAR_OPTS}
                />
              </div>
              <p className="text-sm text-slate-300">
                Average Rating: <span className="font-bold text-amber-400">{q.stats.average ?? 'N/A'} / 5</span>
              </p>
            </div>
          )}

          {q.type === 'mcq' && (
            <div className="space-y-2">
              {q.stats.distribution?.map(d => {
                const total = q.stats.distribution.reduce((s, x) => s + x.count, 0);
                const pct   = total ? Math.round((d.count / total) * 100) : 0;
                return (
                  <div key={d.option}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-300">{d.option}</span>
                      <span className="text-slate-400">{d.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-surface-border rounded-full">
                      <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {q.type === 'text' && (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {q.stats.responses?.length > 0
                ? q.stats.responses.map((r, ri) => (
                    <div key={ri} className="bg-surface rounded-xl p-3 text-sm text-slate-300 border border-surface-border">
                      "{r}"
                    </div>
                  ))
                : <p className="text-slate-500 text-sm">No text responses yet.</p>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
