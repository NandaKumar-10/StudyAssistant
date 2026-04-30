import React, { useState, useEffect } from 'react';
import {
    Clock, CheckCircle, XCircle, AlertCircle,
    Brain, Code, Globe, Database, ArrowRight,
    RotateCcw, Lightbulb, Target, KeyRound, Loader2,
    GitBranch, Server, Wifi, Terminal
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Constants ─────────────────────────────────────────────────────────────────

const topics = [
    { id: 'react', title: 'React.js', description: 'Test your knowledge of hooks, components, and state management.', icon: Code, color: 'text-blue-500', bgColor: 'bg-blue-50' },
    { id: 'javascript', title: 'JavaScript', description: 'Core concepts including ES6+, closures, and async programming.', icon: Brain, color: 'text-yellow-500', bgColor: 'bg-yellow-50' },
    { id: 'css', title: 'CSS & Design', description: 'Flexbox, Grid, animations, and responsive design principles.', icon: Globe, color: 'text-pink-500', bgColor: 'bg-pink-50' },
    { id: 'backend', title: 'Backend (Node.js)', description: 'Server-side logic, APIs, databases, and authentication.', icon: Database, color: 'text-green-500', bgColor: 'bg-green-50' },
    { id: 'dsa', title: 'Data Structures & Algorithms', description: 'Arrays, trees, graphs, sorting, searching, and Big-O complexity analysis.', icon: GitBranch, color: 'text-orange-500', bgColor: 'bg-orange-50' },
    { id: 'python', title: 'Python', description: 'Syntax, OOP, generators, decorators, concurrency, and Python best practices.', icon: Terminal, color: 'text-teal-500', bgColor: 'bg-teal-50' },
    { id: 'os', title: 'Operating Systems', description: 'Processes, threads, scheduling, memory management, and synchronisation.', icon: Server, color: 'text-red-500', bgColor: 'bg-red-50' },
    { id: 'networks', title: 'Computer Networks', description: 'OSI model, TCP/IP, DNS, HTTP/HTTPS, routing, and web performance.', icon: Wifi, color: 'text-sky-500', bgColor: 'bg-sky-50' },
];

const SKILL_LABELS = {
    conceptual: { label: 'Conceptual', color: 'bg-blue-100 text-blue-800', bar: 'bg-blue-500' },
    problem_solving: { label: 'Problem Solving', color: 'bg-purple-100 text-purple-800', bar: 'bg-purple-500' },
    syntax: { label: 'Syntax', color: 'bg-yellow-100 text-yellow-800', bar: 'bg-yellow-500' },
    debugging: { label: 'Debugging', color: 'bg-red-100 text-red-800', bar: 'bg-red-500' },
    best_practices: { label: 'Best Practices', color: 'bg-green-100 text-green-800', bar: 'bg-green-500' },
    architecture: { label: 'Architecture', color: 'bg-indigo-100 text-indigo-800', bar: 'bg-indigo-500' },
};

const API = 'http://localhost:5000';

// ─── QuizHome ──────────────────────────────────────────────────────────────────

const QuizHome = ({ onSelectTopic, onJoinMentorQuiz }) => {
    const [code, setCode] = useState('');
    const [joining, setJoining] = useState(false);
    const [joinError, setJoinError] = useState('');

    const handleJoin = async (e) => {
        e.preventDefault();
        const trimmed = code.trim().toUpperCase();
        if (!trimmed) return;
        setJoining(true);
        setJoinError('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/mentor-quiz/join/${trimmed}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
                const d = await res.json();
                setJoinError(d.message || 'Invalid code.');
                return;
            }
            const quizData = await res.json();
            onJoinMentorQuiz(quizData);
        } catch (e) {
            setJoinError('Could not connect. Try again.');
        } finally {
            setJoining(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Quizzes</h1>
                <p className="text-gray-500 mt-2">12 adaptive questions per quiz. Get detailed skill feedback at the end.</p>
            </div>

            {/* ── Mentor Quiz Code Entry ── */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-purple-100 rounded-2xl p-6">
                <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                        <KeyRound size={20} className="text-purple-600" />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-gray-800 text-base">Join a Mentor Quiz</h2>
                        <p className="text-gray-500 text-sm mt-0.5 mb-3">Enter the 6-character code shared by your mentor.</p>
                        <form onSubmit={handleJoin} className="flex gap-2">
                            <input
                                type="text"
                                value={code}
                                onChange={e => { setCode(e.target.value.toUpperCase()); setJoinError(''); }}
                                placeholder="e.g. AB12CD"
                                maxLength={6}
                                className="flex-1 max-w-xs px-4 py-2.5 border border-purple-200 rounded-xl text-sm font-mono tracking-widest font-bold uppercase text-center focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none bg-white placeholder:font-normal placeholder:tracking-normal placeholder:uppercase"
                            />
                            <button
                                type="submit"
                                disabled={joining || code.trim().length < 3}
                                className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                            >
                                {joining ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                                {joining ? 'Joining…' : 'Enter Quiz'}
                            </button>
                        </form>
                        {joinError && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                                <AlertCircle size={14} /> {joinError}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* ── AI Quizzes ── */}
            <div>
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">AI-Generated Quizzes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {topics.map((topic) => (
                        <div
                            key={topic.id}
                            onClick={() => onSelectTopic(topic.id)}
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
                        >
                            <div className="flex items-start justify-between">
                                <div className={cn("p-3 rounded-lg", topic.bgColor)}>
                                    <topic.icon className={cn("w-6 h-6", topic.color)} />
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ArrowRight className="text-gray-400 group-hover:text-purple-600" />
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mt-4 mb-2 group-hover:text-purple-700 transition-colors">{topic.title}</h3>
                            <p className="text-gray-600 text-sm leading-relaxed">{topic.description}</p>
                            <div className="mt-4 flex items-center text-sm font-medium text-purple-600">
                                <span>12 questions · Skill analysis</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─── QuizGame ──────────────────────────────────────────────────────────────────

const QuizGame = ({ topicId, onFinish, onCancel }) => {
    const topic = topics.find(t => t.id === topicId);

    const [sessionId, setSessionId] = useState(null);
    const [questions, setQuestions] = useState([]);     // all questions from /start
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState([]);         // [{ questionText, answerIndex }]
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Fetch all questions in one shot on mount
    useEffect(() => {
        const startQuiz = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/quiz/start`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ topicId }),
                });
                if (!res.ok) throw new Error('Failed to start quiz.');
                const data = await res.json();
                setSessionId(data.sessionId);
                setQuestions(data.questions);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        startQuiz();
    }, [topicId]);

    const currentQuestion = questions[currentIndex];
    const isLastQuestion = currentIndex === questions.length - 1;

    const handleNext = async () => {
        if (selectedAnswer === null) return;

        const updatedAnswers = [
            ...answers,
            { questionText: currentQuestion.questionText, answerIndex: selectedAnswer },
        ];
        setAnswers(updatedAnswers);

        // If not last question — advance locally (NO API call)
        if (!isLastQuestion) {
            setCurrentIndex(prev => prev + 1);
            setSelectedAnswer(null);
            return;
        }

        // Last question — submit all at once
        setSubmitting(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/quiz/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ sessionId, answers: updatedAnswers }),
            });
            if (!res.ok) throw new Error('Failed to submit quiz.');
            const data = await res.json();
            onFinish(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="animate-spin text-purple-600"><RotateCcw size={40} /></div>
                <p className="text-gray-600 font-medium">Generating your quiz questions…</p>
                <p className="text-gray-400 text-sm">Preparing 12 questions with skill tagging</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 p-6 rounded-xl text-center space-y-4 max-w-lg mx-auto border border-red-100">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                <h3 className="text-xl font-bold text-red-900">Oops!</h3>
                <p className="text-red-700">{error}</p>
                <button onClick={onCancel} className="px-6 py-2 bg-white text-red-600 font-bold rounded-lg border border-red-200">Go Back</button>
            </div>
        );
    }

    if (!currentQuestion) return <div>No question data available.</div>;

    const skillMeta = SKILL_LABELS[currentQuestion.skill] || { label: currentQuestion.skill, color: 'bg-gray-100 text-gray-600' };
    const progress = ((currentIndex) / questions.length) * 100;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                    <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors text-sm">
                        Cancel Quiz
                    </button>
                    <div className="text-right">
                        <span className="text-sm font-medium text-gray-500">Topic</span>
                        <h2 className="text-lg font-bold text-gray-800">{topic.title}</h2>
                    </div>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                        className="h-2 bg-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">Question {currentIndex + 1} of {questions.length}</span>
                    <span className="text-xs text-gray-400">{Math.round(progress)}% complete</span>
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                        Question {currentIndex + 1}
                    </span>
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold", skillMeta.color)}>
                        {skillMeta.label}
                    </span>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-8 leading-snug">
                    {currentQuestion.questionText}
                </h3>

                <div className="space-y-4">
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        return (
                            <button
                                key={index}
                                onClick={() => setSelectedAnswer(index)}
                                disabled={submitting}
                                className={cn(
                                    "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group",
                                    isSelected
                                        ? "border-purple-600 bg-purple-50"
                                        : "border-gray-100 hover:border-purple-200 hover:bg-gray-50",
                                    submitting && !isSelected && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 transition-colors flex-shrink-0",
                                    isSelected ? "border-purple-600 bg-purple-600 text-white" : "border-gray-300 text-gray-400"
                                )}>
                                    {isSelected
                                        ? <div className="w-2 h-2 bg-white rounded-full" />
                                        : <span className="text-sm font-bold">{String.fromCharCode(65 + index)}</span>
                                    }
                                </div>
                                <span className={cn("text-base font-medium", isSelected ? "text-purple-900" : "text-gray-700")}>
                                    {option}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleNext}
                        disabled={selectedAnswer === null || submitting}
                        className={cn(
                            "px-8 py-3 rounded-lg font-bold text-white transition-all shadow-md flex items-center",
                            selectedAnswer !== null && !submitting
                                ? "bg-purple-600 hover:bg-purple-700 transform hover:-translate-y-0.5"
                                : "bg-gray-300 cursor-not-allowed"
                        )}
                    >
                        {submitting ? 'Submitting…' : isLastQuestion ? 'Finish Quiz' : 'Next Question'}
                        {!submitting && <ArrowRight className="ml-2 w-5 h-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── MentorQuizGame ────────────────────────────────────────────────────────────

const MentorQuizGame = ({ quizData, onFinish, onCancel }) => {
    const { quizId, title, questions } = quizData;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const currentQuestion = questions[currentIndex];
    const isLastQuestion = currentIndex === questions.length - 1;
    const progress = (currentIndex / questions.length) * 100;

    const SKILL_META = {
        conceptual: { label: 'Conceptual', color: 'bg-blue-100 text-blue-800' },
        problem_solving: { label: 'Problem Solving', color: 'bg-purple-100 text-purple-800' },
        syntax: { label: 'Syntax', color: 'bg-yellow-100 text-yellow-800' },
        debugging: { label: 'Debugging', color: 'bg-red-100 text-red-800' },
        best_practices: { label: 'Best Practices', color: 'bg-green-100 text-green-800' },
        architecture: { label: 'Architecture', color: 'bg-indigo-100 text-indigo-800' },
    };

    const handleNext = async () => {
        if (selectedAnswer === null) return;
        const updatedAnswers = [
            ...answers,
            { questionText: currentQuestion.questionText, answerIndex: selectedAnswer },
        ];
        setAnswers(updatedAnswers);

        if (!isLastQuestion) {
            setCurrentIndex(i => i + 1);
            setSelectedAnswer(null);
            return;
        }

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/mentor-quiz/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ quizId, answers: updatedAnswers }),
            });
            if (!res.ok) throw new Error('Failed to submit.');
            onFinish(await res.json());
        } catch (e) {
            setError(e.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (error) return (
        <div className="bg-red-50 p-6 rounded-xl text-center space-y-4 max-w-lg mx-auto border border-red-100">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-xl font-bold text-red-900">Error</h3>
            <p className="text-red-700">{error}</p>
            <button onClick={onCancel} className="px-6 py-2 bg-white text-red-600 font-bold rounded-lg border border-red-200">Go Back</button>
        </div>
    );

    const skillMeta = SKILL_META[currentQuestion.skill] || { label: currentQuestion.skill || '', color: 'bg-gray-100 text-gray-600' };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                    <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors text-sm">Cancel Quiz</button>
                    <div className="text-right">
                        <span className="text-sm font-medium text-gray-500">Mentor Quiz</span>
                        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
                    </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-2 bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">Question {currentIndex + 1} of {questions.length}</span>
                    <span className="text-xs text-gray-400">{Math.round(progress)}% complete</span>
                </div>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold">Question {currentIndex + 1}</span>
                    {currentQuestion.skill && quizData.type === 'advanced' && (
                        <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold', skillMeta.color)}>{skillMeta.label}</span>
                    )}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-8 leading-snug">{currentQuestion.questionText}</h3>
                <div className="space-y-4">
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        return (
                            <button
                                key={index}
                                onClick={() => setSelectedAnswer(index)}
                                disabled={submitting}
                                className={cn(
                                    'w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group',
                                    isSelected ? 'border-purple-600 bg-purple-50' : 'border-gray-100 hover:border-purple-200 hover:bg-gray-50',
                                    submitting && !isSelected && 'opacity-50 cursor-not-allowed'
                                )}
                            >
                                <div className={cn('w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 transition-colors flex-shrink-0', isSelected ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-300 text-gray-400')}>
                                    {isSelected ? <div className="w-2 h-2 bg-white rounded-full" /> : <span className="text-sm font-bold">{String.fromCharCode(65 + index)}</span>}
                                </div>
                                <span className={cn('text-base font-medium', isSelected ? 'text-purple-900' : 'text-gray-700')}>{option}</span>
                            </button>
                        );
                    })}
                </div>
                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleNext}
                        disabled={selectedAnswer === null || submitting}
                        className={cn(
                            'px-8 py-3 rounded-lg font-bold text-white transition-all shadow-md flex items-center',
                            selectedAnswer !== null && !submitting ? 'bg-purple-600 hover:bg-purple-700 transform hover:-translate-y-0.5' : 'bg-gray-300 cursor-not-allowed'
                        )}
                    >
                        {submitting ? 'Submitting…' : isLastQuestion ? 'Finish Quiz' : 'Next Question'}
                        {!submitting && <ArrowRight className="ml-2 w-5 h-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── QuizResult ────────────────────────────────────────────────────────────────

const QuizResult = ({ data, onReset }) => {
    const { finalScore, maxScore, skillScores = {}, history = [] } = data;
    const scorePercentage = maxScore > 0 ? Math.round((finalScore / maxScore) * 100) : 0;

    // Compute per-skill totals for the breakdown bars
    // Count how many questions per skill (to compute a max for that skill)
    const skillTotals = {};
    history.forEach(q => {
        const s = q.skill;
        if (!skillTotals[s]) skillTotals[s] = 0;
        skillTotals[s] += 10;
    });

    const scoreColor = scorePercentage >= 70 ? '#10b981' : scorePercentage >= 40 ? '#f59e0b' : '#ef4444';

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Top bar */}
            <div className="flex justify-between items-center">
                <button
                    onClick={onReset}
                    className="flex items-center text-gray-600 hover:text-purple-600 font-medium transition-colors"
                >
                    <ArrowRight className="rotate-180 mr-2 w-5 h-5" />
                    Back to Quizzes
                </button>
                <h1 className="text-2xl font-bold text-gray-800">Quiz Results</h1>
            </div>

            {/* Score Card */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
                <div className="relative w-32 h-32 mb-4">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="56" fill="none" stroke="#f3f4f6" strokeWidth="12" />
                        <circle
                            cx="64" cy="64" r="56" fill="none"
                            stroke={scoreColor}
                            strokeWidth="12"
                            strokeDasharray={`${(scorePercentage / 100) * 351.86} 351.86`}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-gray-800">{scorePercentage}%</span>
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {scorePercentage >= 90 ? 'Excellent Job!' : scorePercentage >= 70 ? 'Good Job!' : 'Keep Practicing!'}
                </h2>
                <p className="text-gray-500">You scored <strong>{finalScore}</strong> out of <strong>{maxScore}</strong> points.</p>
                <button
                    onClick={onReset}
                    className="mt-6 flex items-center bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors font-medium shadow-sm"
                >
                    <RotateCcw className="mr-2 w-4 h-4" />
                    Try Another Quiz
                </button>
            </div>

            {/* Skill Breakdown */}
            {Object.keys(skillScores).length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center">
                        <Target className="mr-2 text-purple-600 w-5 h-5" />
                        Skill Breakdown
                    </h3>
                    <div className="space-y-4">
                        {Object.entries(skillTotals).map(([skill, maxPts]) => {
                            const earned = skillScores[skill] || 0;
                            const pct = maxPts > 0 ? Math.round((earned / maxPts) * 100) : 0;
                            const meta = SKILL_LABELS[skill] || { label: skill, color: 'bg-gray-100 text-gray-600', bar: 'bg-gray-500' };
                            return (
                                <div key={skill}>
                                    <div className="flex justify-between items-center mb-1">
                                        <div className="flex items-center gap-2">
                                            <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", meta.color)}>
                                                {meta.label}
                                            </span>
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700">
                                            {earned} / {maxPts} pts
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className={cn("h-2 rounded-full transition-all duration-700", meta.bar)}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Question Review */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 ml-1">Question Review</h3>
                {history.map((q, index) => {
                    const skillMeta = SKILL_LABELS[q.skill] || { label: q.skill, color: 'bg-gray-100 text-gray-600' };
                    return (
                        <div
                            key={index}
                            className={cn(
                                "bg-white p-6 rounded-xl shadow-sm border",
                                q.isCorrect ? "border-green-100" : "border-red-100"
                            )}
                        >
                            {/* Question header */}
                            <div className="flex items-start gap-4 mb-4">
                                <div className="mt-0.5 flex-shrink-0">
                                    {q.isCorrect
                                        ? <CheckCircle className="text-green-500 w-6 h-6" />
                                        : <XCircle className="text-red-500 w-6 h-6" />
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                                        <h4 className="text-base font-bold text-gray-900">
                                            {index + 1}. {q.questionText}
                                        </h4>
                                        <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0", skillMeta.color)}>
                                            {skillMeta.label}
                                        </span>
                                    </div>

                                    {/* Options */}
                                    <div className="space-y-2 mt-3">
                                        {q.options.map((option, optIdx) => {
                                            const isCorrect = optIdx === q.correctAnswer;
                                            const isUserAnswer = optIdx === q.userAnswer;
                                            const isWrong = isUserAnswer && !isCorrect;
                                            return (
                                                <div
                                                    key={optIdx}
                                                    className={cn(
                                                        "flex items-center gap-3 px-4 py-2.5 rounded-lg border text-sm font-medium",
                                                        isCorrect
                                                            ? "border-green-400 bg-green-50 text-green-900"
                                                            : isWrong
                                                                ? "border-red-400 bg-red-50 text-red-900"
                                                                : "border-gray-100 text-gray-500"
                                                    )}
                                                >
                                                    <span className="font-bold flex-shrink-0">{String.fromCharCode(65 + optIdx)}.</span>
                                                    <span className="flex-1">{option}</span>
                                                    {isCorrect && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
                                                    {isWrong && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Explanation — shown only for wrong answers */}
                                    {!q.isCorrect && q.explanation && (
                                        <div className="mt-4 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                                            <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <span className="text-xs font-bold text-amber-700 block mb-0.5">Why the correct answer?</span>
                                                <p className="text-sm text-amber-800 leading-relaxed">{q.explanation}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ─── Main Container ────────────────────────────────────────────────────────────

const Quizzes = () => {
    // view: 'home' | 'game' | 'mentor-game' | 'result'
    const [view, setView] = useState('home');
    const [selectedTopicId, setSelectedTopicId] = useState(null);
    const [mentorQuizData, setMentorQuizData] = useState(null);
    const [resultData, setResultData] = useState(null);

    const handleSelectTopic = (topicId) => { setSelectedTopicId(topicId); setView('game'); };
    const handleFinishQuiz = (data) => { setResultData(data); setView('result'); };
    const handleJoinMentorQuiz = (quizData) => { setMentorQuizData(quizData); setView('mentor-game'); };
    const handleReset = () => { setView('home'); setSelectedTopicId(null); setResultData(null); setMentorQuizData(null); };

    return (
        <div className="max-w-5xl mx-auto py-6 px-4">
            {view === 'home' && <QuizHome onSelectTopic={handleSelectTopic} onJoinMentorQuiz={handleJoinMentorQuiz} />}
            {view === 'game' && <QuizGame topicId={selectedTopicId} onFinish={handleFinishQuiz} onCancel={handleReset} />}
            {view === 'mentor-game' && <MentorQuizGame quizData={mentorQuizData} onFinish={handleFinishQuiz} onCancel={handleReset} />}
            {view === 'result' && <QuizResult data={resultData} onReset={handleReset} />}
        </div>
    );
};

export default Quizzes;
