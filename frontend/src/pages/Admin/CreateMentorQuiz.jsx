import React, { useState, useEffect, useCallback } from 'react';
import {
    Plus, Trash2, Save, BookOpen, Zap, ChevronDown, ChevronUp,
    Copy, Check, Pencil, ClipboardList, X, AlertCircle, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

// ─── Constants ────────────────────────────────────────────────────────────────

const SKILLS = [
    { value: 'conceptual', label: 'Conceptual' },
    { value: 'problem_solving', label: 'Problem Solving' },
    { value: 'syntax', label: 'Syntax' },
    { value: 'debugging', label: 'Debugging' },
    { value: 'best_practices', label: 'Best Practices' },
    { value: 'architecture', label: 'Architecture' },
];

const emptyQuestion = (isAdvanced = false) => ({
    questionText: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    skill: isAdvanced ? 'conceptual' : 'conceptual',
});

// ─── QuestionEditor ───────────────────────────────────────────────────────────

const QuestionEditor = ({ question, index, isAdvanced, onChange, onRemove, isOnly }) => {
    const [collapsed, setCollapsed] = useState(false);

    const update = (field, value) => onChange(index, { ...question, [field]: value });
    const updateOption = (i, value) => {
        const opts = [...question.options];
        opts[i] = value;
        onChange(index, { ...question, options: opts });
    };

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
            {/* Question header */}
            <div
                className="flex items-center justify-between px-4 py-3 bg-gray-50 cursor-pointer select-none"
                onClick={() => setCollapsed(p => !p)}
            >
                <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-gray-700 line-clamp-1">
                        {question.questionText || <span className="text-gray-400 italic">Untitled question</span>}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {!isOnly && (
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onRemove(index); }}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                    {collapsed ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronUp size={16} className="text-gray-400" />}
                </div>
            </div>

            {!collapsed && (
                <div className="p-4 space-y-4">
                    {/* Question text */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Question</label>
                        <textarea
                            value={question.questionText}
                            onChange={e => update('questionText', e.target.value)}
                            placeholder="Enter your question here..."
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none resize-none"
                        />
                    </div>

                    {/* Options */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Answer Options</label>
                        <div className="space-y-2">
                            {question.options.map((opt, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => update('correctAnswer', i)}
                                        className={cn(
                                            "w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center transition-all text-xs font-bold",
                                            question.correctAnswer === i
                                                ? "border-green-500 bg-green-500 text-white"
                                                : "border-gray-300 text-gray-400 hover:border-green-400"
                                        )}
                                        title="Mark as correct answer"
                                    >
                                        {String.fromCharCode(65 + i)}
                                    </button>
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={e => updateOption(i, e.target.value)}
                                        placeholder={`Option ${String.fromCharCode(65 + i)}`}
                                        className={cn(
                                            "flex-1 px-3 py-2 border rounded-lg text-sm outline-none transition-all",
                                            question.correctAnswer === i
                                                ? "border-green-300 bg-green-50 focus:ring-2 focus:ring-green-300"
                                                : "border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                                        )}
                                    />
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-1.5">Click the letter button to mark the correct answer (turns green).</p>
                    </div>

                    {/* Skill (advanced only) */}
                    {isAdvanced && (
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Skill Category</label>
                            <select
                                value={question.skill}
                                onChange={e => update('skill', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none bg-white"
                            >
                                {SKILLS.map(s => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// ─── CodeBadge ────────────────────────────────────────────────────────────────

const CodeBadge = ({ code }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button
            onClick={copy}
            className="flex items-center gap-1.5 bg-purple-100 text-purple-700 font-mono font-bold px-3 py-1 rounded-lg text-sm hover:bg-purple-200 transition-colors"
            title="Copy code"
        >
            {code}
            {copied ? <Check size={13} className="text-green-600" /> : <Copy size={13} />}
        </button>
    );
};

// ─── Quiz Type Card ───────────────────────────────────────────────────────────

const TypeCard = ({ type, selected, onSelect }) => {
    const isBasic = type === 'basic';
    return (
        <button
            type="button"
            onClick={() => onSelect(type)}
            className={cn(
                "flex-1 p-4 rounded-xl border-2 text-left transition-all",
                selected
                    ? isBasic
                        ? "border-blue-500 bg-blue-50"
                        : "border-purple-500 bg-purple-50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
            )}
        >
            <div className="flex items-center gap-2 mb-1.5">
                {isBasic
                    ? <BookOpen size={18} className={selected ? "text-blue-600" : "text-gray-400"} />
                    : <Zap size={18} className={selected ? "text-purple-600" : "text-gray-400"} />
                }
                <span className={cn("font-bold text-sm capitalize", selected ? isBasic ? "text-blue-700" : "text-purple-700" : "text-gray-600")}>
                    {type}
                </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
                {isBasic
                    ? "Questions, 4 options, and mark the correct answer."
                    : "Everything in Basic, plus assign a skill category per question."
                }
            </p>
        </button>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const CreateMentorQuiz = () => {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    // My quizzes list
    const [myQuizzes, setMyQuizzes] = useState([]);
    const [loadingQuizzes, setLoadingQuizzes] = useState(true);

    // Builder state
    const [editingId, setEditingId] = useState(null); // null = new
    const [builderOpen, setBuilderOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [quizType, setQuizType] = useState('basic');
    const [questions, setQuestions] = useState([emptyQuestion(false)]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    // ── Fetch my quizzes ──────────────────────────────────────────────────────
    const fetchMyQuizzes = useCallback(async () => {
        setLoadingQuizzes(true);
        try {
            const res = await fetch(`${API}/api/mentor-quiz/my`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setMyQuizzes(await res.json());
        } catch (e) { console.error(e); }
        finally { setLoadingQuizzes(false); }
    }, [token]);

    useEffect(() => { fetchMyQuizzes(); }, [fetchMyQuizzes]);

    // ── Open builder for new quiz ─────────────────────────────────────────────
    const openNew = () => {
        setEditingId(null);
        setTitle('');
        setQuizType('basic');
        setQuestions([emptyQuestion(false)]);
        setError('');
        setBuilderOpen(true);
    };

    // ── Open builder to edit existing ─────────────────────────────────────────
    const openEdit = (quiz) => {
        setEditingId(quiz._id);
        setTitle(quiz.title);
        setQuizType(quiz.type);
        setQuestions(quiz.questions.length > 0 ? quiz.questions.map(q => ({
            questionText: q.questionText,
            options: q.options,
            correctAnswer: q.correctAnswer,
            skill: q.skill || 'conceptual',
        })) : [emptyQuestion(quiz.type === 'advanced')]);
        setError('');
        setBuilderOpen(true);
    };

    // ── Question management ───────────────────────────────────────────────────
    const updateQuestion = (i, updated) => setQuestions(prev => prev.map((q, idx) => idx === i ? updated : q));
    const addQuestion = () => setQuestions(prev => [...prev, emptyQuestion(quizType === 'advanced')]);
    const removeQuestion = (i) => setQuestions(prev => prev.filter((_, idx) => idx !== i));

    // When type changes, keep questions but skill default might differ
    const handleTypeChange = (t) => {
        setQuizType(t);
        setQuestions(prev => prev.map(q => ({ ...q, skill: q.skill || 'conceptual' })));
    };

    // ── Save ─────────────────────────────────────────────────────────────────
    const handleSave = async (e) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) return setError('Please enter a quiz title.');
        if (questions.some(q => !q.questionText.trim())) return setError('All questions must have text.');
        if (questions.some(q => q.options.some(o => !o.trim()))) return setError('All options must be filled in.');

        setSaving(true);
        try {
            const body = { title: title.trim(), type: quizType, questions };
            const url = editingId
                ? `${API}/api/mentor-quiz/${editingId}`
                : `${API}/api/mentor-quiz/create`;
            const method = editingId ? 'PUT' : 'POST';

            const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
            if (!res.ok) {
                const d = await res.json();
                return setError(d.message || 'Failed to save quiz.');
            }
            await fetchMyQuizzes();
            setBuilderOpen(false);
        } catch (e) {
            setError('Network error. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    // ── Delete ────────────────────────────────────────────────────────────────
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this quiz? This cannot be undone.')) return;
        setDeletingId(id);
        try {
            await fetch(`${API}/api/mentor-quiz/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            setMyQuizzes(prev => prev.filter(q => q._id !== id));
            if (editingId === id) setBuilderOpen(false);
        } catch (e) { console.error(e); }
        finally { setDeletingId(null); }
    };

    // ─────────────────────────────────────────────────────────────────────────

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
                    <BookOpen className="text-purple-600" size={28} />
                    Create Quiz
                </h1>
                <p className="text-gray-500 mt-1">
                    Build handcrafted quizzes for your students — share them with a unique code.
                </p>
            </div>

            <div className="flex gap-6 items-start">

                {/* ─── Left: My Quizzes ─────────────────────────────────── */}
                <div className="w-80 shrink-0 space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                            <ClipboardList size={16} className="text-purple-500" />
                            My Quizzes ({myQuizzes.length})
                        </h2>
                        <button
                            onClick={openNew}
                            className="flex items-center gap-1 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <Plus size={14} /> New Quiz
                        </button>
                    </div>

                    {loadingQuizzes ? (
                        <div className="flex items-center justify-center py-12 text-gray-400">
                            <Loader2 size={24} className="animate-spin mr-2" /> Loading…
                        </div>
                    ) : myQuizzes.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                            <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
                            <p className="text-sm">No quizzes yet.</p>
                            <p className="text-xs mt-1">Click "New Quiz" to start building.</p>
                        </div>
                    ) : (
                        <ul className="space-y-2">
                            {myQuizzes.map(quiz => (
                                <li
                                    key={quiz._id}
                                    className={cn(
                                        "bg-white border rounded-xl p-4 transition-all",
                                        editingId === quiz._id ? "border-purple-300 shadow-md" : "border-gray-200 hover:border-purple-200"
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-800 text-sm truncate">{quiz.title}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''}
                                            </p>
                                        </div>
                                        <span className={cn(
                                            "shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full",
                                            quiz.type === 'advanced'
                                                ? "bg-purple-100 text-purple-700"
                                                : "bg-blue-100 text-blue-700"
                                        )}>
                                            {quiz.type}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between">
                                        <CodeBadge code={quiz.code} />
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => openEdit(quiz)}
                                                className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(quiz._id)}
                                                disabled={deletingId === quiz._id}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                {deletingId === quiz._id
                                                    ? <Loader2 size={14} className="animate-spin" />
                                                    : <Trash2 size={14} />
                                                }
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* ─── Right: Quiz Builder ───────────────────────────────── */}
                <div className="flex-1">
                    {!builderOpen ? (
                        <div className="flex flex-col items-center justify-center h-96 text-center border-2 border-dashed border-gray-200 rounded-2xl">
                            <BookOpen size={48} className="text-gray-200 mb-4" />
                            <p className="text-gray-500 font-semibold text-lg">No quiz selected</p>
                            <p className="text-gray-400 text-sm mt-1 mb-5">Click "New Quiz" to create one, or pick an existing quiz to edit.</p>
                            <button
                                onClick={openNew}
                                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold px-6 py-2.5 rounded-xl transition-colors"
                            >
                                <Plus size={16} /> New Quiz
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-6">
                            {/* Builder header */}
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-gray-800">
                                    {editingId ? 'Edit Quiz' : 'New Quiz'}
                                </h2>
                                <button type="button" onClick={() => setBuilderOpen(false)} className="text-gray-400 hover:text-gray-600">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                                    <AlertCircle size={16} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Quiz Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="E.g. JavaScript Fundamentals Quiz"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none"
                                />
                            </div>

                            {/* Quiz Type */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Quiz Type</label>
                                <div className="flex gap-3">
                                    <TypeCard type="basic" selected={quizType === 'basic'} onSelect={handleTypeChange} />
                                    <TypeCard type="advanced" selected={quizType === 'advanced'} onSelect={handleTypeChange} />
                                </div>
                            </div>

                            {/* Questions */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                        Questions ({questions.length})
                                    </label>
                                    <button
                                        type="button"
                                        onClick={addQuestion}
                                        className="flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-800 hover:bg-purple-50 px-3 py-1.5 rounded-lg transition-colors border border-purple-200"
                                    >
                                        <Plus size={13} /> Add Question
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {questions.map((q, i) => (
                                        <QuestionEditor
                                            key={i}
                                            question={q}
                                            index={i}
                                            isAdvanced={quizType === 'advanced'}
                                            onChange={updateQuestion}
                                            onRemove={removeQuestion}
                                            isOnly={questions.length === 1}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Save */}
                            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setBuilderOpen(false)}
                                    className="px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 px-7 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-md shadow-purple-200 transition-all disabled:opacity-60"
                                >
                                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                                    {saving ? 'Saving…' : editingId ? 'Update Quiz' : 'Create Quiz'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreateMentorQuiz;
