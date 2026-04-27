import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Send, Star, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className={`text-3xl transition-transform hover:scale-110 focus:outline-none
            ${n <= (hover || value) ? 'text-amber-400' : 'text-slate-600'}`}
          aria-label={`${n} star`}
        >★</button>
      ))}
      {value > 0 && <span className="ml-2 text-sm text-amber-400 font-medium">{value}/5</span>}
    </div>
  );
}

export default function SubmitFeedbackPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [form, setForm]       = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/student/feedback/${id}`)
      .then(r => {
        setForm(r.data);
        const init = {};
        r.data.questions.forEach(q => { init[q.id] = ''; });
        setAnswers(init);
      })
      .catch(err => {
        const msg = err.response?.data?.message || 'Failed to load form';
        toast.error(msg);
        if (err.response?.status === 409) navigate('/student');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const updateAnswer = (qid, val) => setAnswers(a => ({ ...a, [qid]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validate all answers
    for (const q of form.questions) {
      if (!answers[q.id] && answers[q.id] !== 0) {
        toast.error(`Please answer: "${q.question_text.substring(0, 40)}…"`);
        return;
      }
    }
    setSubmitting(true);
    try {
      await api.post('/student/feedback/submit', {
        form_id: parseInt(id),
        answers: Object.entries(answers).map(([question_id, answer_value]) => ({
          question_id: parseInt(question_id),
          answer_value,
        })),
      });
      toast.success('Feedback submitted! 🎉');
      navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!form) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => navigate('/student')}
          className="text-slate-400 hover:text-slate-200 flex items-center gap-1 text-sm mb-3 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to forms
        </button>
        <h1 className="text-2xl font-bold text-white">{form.title}</h1>
        <p className="text-slate-400 mt-1">{form.course_name} · {form.instructor_name}</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {form.questions.map((q, i) => (
          <div key={q.id}
            className={`h-1.5 flex-1 rounded-full transition-colors ${answers[q.id] ? 'bg-primary-500' : 'bg-surface-border'}`}
          />
        ))}
        <span className="text-xs text-slate-500 ml-2 flex-shrink-0">
          {Object.values(answers).filter(v => v !== '').length}/{form.questions.length} answered
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {form.questions.map((q, i) => (
          <div key={q.id} className="card space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 bg-primary-600/20 text-primary-400 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">
                {i + 1}
              </span>
              <p className="font-medium text-white leading-snug">{q.question_text}</p>
            </div>

            {q.type === 'rating' && (
              <div className="pl-10">
                <StarRating value={parseInt(answers[q.id]) || 0} onChange={v => updateAnswer(q.id, v)} />
              </div>
            )}

            {q.type === 'mcq' && (
              <div className="pl-10 space-y-2">
                {(typeof q.options === 'string' ? JSON.parse(q.options) : q.options)?.map(opt => (
                  <label key={opt} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition
                    ${answers[q.id] === opt
                      ? 'border-primary-500 bg-primary-600/10'
                      : 'border-surface-border hover:border-slate-500'}`}>
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={() => updateAnswer(q.id, opt)}
                      className="accent-primary-500"
                    />
                    <span className="text-slate-200 text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {q.type === 'text' && (
              <div className="pl-10">
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="Share your thoughts…"
                  value={answers[q.id]}
                  onChange={e => updateAnswer(q.id, e.target.value)}
                />
              </div>
            )}
          </div>
        ))}

        <button type="submit" className="btn-primary w-full justify-center py-3" disabled={submitting}>
          {submitting
            ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting…</span>
            : <><Send className="w-4 h-4" />Submit Feedback</>}
        </button>
      </form>
    </div>
  );
}
