import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Plus, Trash2, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const QUESTION_TYPES = [
  { value: 'rating', label: 'Rating (1–5)' },
  { value: 'mcq',    label: 'Multiple Choice (MCQ)' },
  { value: 'text',   label: 'Text / Comment' },
];

const blankQuestion = () => ({ question_text: '', type: 'rating', options: ['', ''] });

export default function CreateFormPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [courses, setCourses]         = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [form, setForm] = useState({
    title: '', course_id: '', instructor_id: '', is_active: true,
  });
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/admin/courses'), api.get('/admin/instructors')])
      .then(([c, i]) => { setCourses(c.data); setInstructors(i.data); })
      .catch(() => toast.error('Failed to load courses/instructors'));
  }, []);

  /* ── Step 1 handlers ── */
  const step1Valid = form.title && form.course_id && form.instructor_id;

  /* ── Question handlers ── */
  const addQuestion = () => setQuestions(q => [...q, blankQuestion()]);
  const removeQuestion = (i) => setQuestions(q => q.filter((_, idx) => idx !== i));
  const updateQuestion = (i, field, value) =>
    setQuestions(q => q.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  const updateOption = (qi, oi, val) =>
    setQuestions(q => q.map((item, idx) =>
      idx === qi ? { ...item, options: item.options.map((o, oidx) => oidx === oi ? val : o) } : item
    ));
  const addOption = (qi) =>
    setQuestions(q => q.map((item, idx) => idx === qi ? { ...item, options: [...item.options, ''] } : item));
  const removeOption = (qi, oi) =>
    setQuestions(q => q.map((item, idx) =>
      idx === qi ? { ...item, options: item.options.filter((_, oidx) => oidx !== oi) } : item
    ));

  const handleSubmit = async () => {
    for (const q of questions) {
      if (!q.question_text.trim()) { toast.error('All questions need text'); return; }
      if (q.type === 'mcq' && q.options.some(o => !o.trim())) {
        toast.error('All MCQ options must be filled'); return;
      }
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        questions: questions.map(q => ({
          question_text: q.question_text,
          type: q.type,
          options: q.type === 'mcq' ? q.options.filter(o => o.trim()) : null,
        })),
      };
      await api.post('/admin/feedback', payload);
      toast.success('Form created successfully!');
      navigate('/admin/forms');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Create Feedback Form</h1>
        <p className="text-slate-400 mt-1">Step {step} of 2</p>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-surface-border rounded-full">
        <div
          className="h-full bg-primary-600 rounded-full transition-all duration-500"
          style={{ width: step === 1 ? '50%' : '100%' }}
        />
      </div>

      {step === 1 && (
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-white">Form Details</h2>

          <div>
            <label className="label">Form Title</label>
            <input className="input" placeholder="e.g. Mid-Semester Feedback"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>

          <div>
            <label className="label">Course</label>
            <select className="input" value={form.course_id}
              onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}>
              <option value="">Select course…</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Instructor</label>
            <select className="input" value={form.instructor_id}
              onChange={e => setForm(f => ({ ...f, instructor_id: e.target.value }))}>
              <option value="">Select instructor…</option>
              {instructors.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_active ? 'bg-primary-600' : 'bg-surface-border'}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm text-slate-300">Publish immediately</span>
          </div>

          <div className="flex justify-end">
            <button className="btn-primary" disabled={!step1Valid} onClick={() => setStep(2)}>
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          {questions.map((q, qi) => (
            <div key={qi} className="card space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 bg-primary-600/20 text-primary-400 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                  {qi + 1}
                </span>
                <div className="flex-1 space-y-3">
                  <input
                    className="input"
                    placeholder="Question text…"
                    value={q.question_text}
                    onChange={e => updateQuestion(qi, 'question_text', e.target.value)}
                  />

                  <div className="flex gap-2">
                    {QUESTION_TYPES.map(t => (
                      <button key={t.value} type="button"
                        onClick={() => updateQuestion(qi, 'type', t.value)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition font-medium
                          ${q.type === t.value
                            ? 'border-primary-500 bg-primary-600/20 text-primary-300'
                            : 'border-surface-border text-slate-400 hover:border-slate-400'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {q.type === 'mcq' && (
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex gap-2">
                          <input className="input" placeholder={`Option ${oi + 1}`}
                            value={opt} onChange={e => updateOption(qi, oi, e.target.value)} />
                          {q.options.length > 2 && (
                            <button type="button" onClick={() => removeOption(qi, oi)}
                              className="text-red-400 hover:text-red-300 transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button type="button" onClick={() => addOption(qi)}
                        className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 transition">
                        <Plus className="w-3 h-3" /> Add option
                      </button>
                    </div>
                  )}

                  {q.type === 'rating' && (
                    <p className="text-xs text-slate-500 italic">Students will rate from 1 to 5 stars.</p>
                  )}
                  {q.type === 'text' && (
                    <p className="text-xs text-slate-500 italic">Students will enter free-form text.</p>
                  )}
                </div>
                {questions.length > 1 && (
                  <button type="button" onClick={() => removeQuestion(qi)}
                    className="text-slate-500 hover:text-red-400 transition mt-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <button onClick={addQuestion} className="btn-ghost w-full justify-center">
            <Plus className="w-4 h-4" /> Add Question
          </button>

          <div className="flex gap-3 pt-2">
            <button className="btn-ghost" onClick={() => setStep(1)}>
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button className="btn-primary flex-1 justify-center" onClick={handleSubmit} disabled={loading}>
              {loading
                ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating…</span>
                : <><CheckCircle className="w-4 h-4" />Create Form</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
