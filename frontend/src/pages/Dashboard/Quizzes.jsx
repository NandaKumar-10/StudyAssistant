import React, { useState, useEffect } from 'react';
import {
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Brain,
    Code,
    Globe,
    Database,
    ArrowRight,
    RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Mock Data ---

const topics = [
    {
        id: 'react',
        title: 'React.js',
        description: 'Test your knowledge of hooks, components, and state management.',
        icon: Code,
        color: 'text-blue-500',
        bgColor: 'bg-blue-50'
    },
    {
        id: 'javascript',
        title: 'JavaScript',
        description: 'Core concepts including ES6+, closures, and async programming.',
        icon: Brain,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-50'
    },
    {
        id: 'css',
        title: 'CSS & Design',
        description: 'Flexbox, Grid, animations, and responsive design principles.',
        icon: Globe,
        color: 'text-pink-500',
        bgColor: 'bg-pink-50'
    },
    {
        id: 'backend',
        title: 'Backend (Node.js)',
        description: 'Server-side logic, APIs, databases, and authentication.',
        icon: Database,
        color: 'text-green-500',
        bgColor: 'bg-green-50'
    }
];

// --- Components ---

const QuizHome = ({ onSelectTopic }) => {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Quizzes</h1>
                    <p className="text-gray-500 mt-2">Test your knowledge across various domains adaptively.</p>
                </div>
            </div>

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
                        <h3 className="text-xl font-bold text-gray-900 mt-4 mb-2 group-hover:text-purple-700 transition-colors">
                            {topic.title}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            {topic.description}
                        </p>
                        <div className="mt-4 flex items-center text-sm font-medium text-purple-600">
                            <span>Ready to start?</span>
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const QuizGame = ({ topicId, onFinish, onCancel }) => {
    const topic = topics.find(t => t.id === topicId);

    // API State
    const [sessionId, setSessionId] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [questionNumber, setQuestionNumber] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // User Interaction State
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Add local state history to build the result screen
    const [localHistory, setLocalHistory] = useState([]);

    // 1. Initialize Test
    useEffect(() => {
        const startQuiz = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch("http://localhost:5000/api/quiz/start", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ topicId })
                });

                if (!res.ok) throw new Error("Failed to start quiz.");
                const data = await res.json();

                setSessionId(data.sessionId);
                setCurrentQuestion(data.question);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        startQuiz();
    }, [topicId]);

    const handleAnswerSelect = (optionIndex) => {
        setSelectedAnswer(optionIndex);
    };

    const handleNext = async () => {
        if (selectedAnswer === null) return;
        setIsSubmitting(true);
        setError(null);

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/quiz/answer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    sessionId,
                    questionText: currentQuestion.questionText,
                    answerIndex: selectedAnswer
                })
            });

            if (!res.ok) throw new Error("Failed to submit answer.");
            const data = await res.json();

            // Save what user picked for the results screen
            const answeredItem = {
                questionText: currentQuestion.questionText,
                options: currentQuestion.options,
                userAnswer: selectedAnswer,
                isCorrect: data.previousResult?.isCorrect // Will not exist if it's the final completed message! But it works if doing realtime validation
            };
            setLocalHistory(prev => [...prev, answeredItem]);

            if (data.completed) {
                onFinish(data);
            } else {
                // Load next question
                setCurrentQuestion(data.question);
                setQuestionNumber(prev => prev + 1);
                setSelectedAnswer(null); // reset selection
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="animate-spin text-purple-600"><RotateCcw size={40} /></div>
                <p className="text-gray-600 font-medium">Generating your first question...</p>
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

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors">
                    Cancel Quiz
                </button>
                <div className="text-right">
                    <span className="text-sm font-medium text-gray-500">Topic</span>
                    <h2 className="text-lg font-bold text-gray-800">{topic.title}</h2>
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold flex items-center">
                        Question {questionNumber}
                        <span className="ml-2 text-xs font-medium opacity-70 border-l border-purple-300 pl-2">Level {currentQuestion.level}</span>
                    </span>
                    {isSubmitting && <span className="text-sm text-gray-400 animate-pulse">Evaluating...</span>}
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
                                onClick={() => handleAnswerSelect(index)}
                                disabled={isSubmitting}
                                className={cn(
                                    "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group",
                                    isSelected
                                        ? "border-purple-600 bg-purple-50"
                                        : "border-gray-100 hover:border-purple-200 hover:bg-gray-50",
                                    isSubmitting && !isSelected && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 transition-colors",
                                    isSelected
                                        ? "border-purple-600 bg-purple-600 text-white"
                                        : "border-gray-300 text-gray-400 group-hover:border-purple-400"
                                )}>
                                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                                    {!isSelected && <span className="text-sm font-bold">{String.fromCharCode(65 + index)}</span>}
                                </div>
                                <span className={cn(
                                    "text-lg font-medium",
                                    isSelected ? "text-purple-900" : "text-gray-700"
                                )}>
                                    {option}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleNext}
                        disabled={selectedAnswer === null || isSubmitting}
                        className={cn(
                            "px-8 py-3 rounded-lg font-bold text-white transition-all shadow-md flex items-center",
                            selectedAnswer !== null && !isSubmitting
                                ? "bg-purple-600 hover:bg-purple-700 transform hover:-translate-y-0.5"
                                : "bg-gray-300 cursor-not-allowed"
                        )}
                    >
                        {isSubmitting ? 'Checking...' : 'Submit Answer'}
                        {!isSubmitting && <ArrowRight className="ml-2 w-5 h-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

const QuizResult = ({ data, onReset }) => {
    // We expect the payload to have: { completed: true, finalScore, history: [...] }
    const { finalScore, history } = data;
    const maxScore = history.length * 10;
    const scorePercentage = Math.round((finalScore / maxScore) * 100) || 0;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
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
                        <circle
                            cx="64"
                            cy="64"
                            r="56"
                            fill="none"
                            stroke="#f3f4f6"
                            strokeWidth="12"
                        />
                        <circle
                            cx="64"
                            cy="64"
                            r="56"
                            fill="none"
                            stroke={scorePercentage >= 70 ? "#10b981" : scorePercentage >= 40 ? "#f59e0b" : "#ef4444"}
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
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {scorePercentage >= 90 ? "Excellent Job!" : scorePercentage >= 70 ? "Good Job!" : "Keep Practicing!"}
                </h2>
                <p className="text-gray-500">
                    You scored {finalScore} out of {maxScore} points.
                </p>
                <button
                    onClick={onReset}
                    className="mt-6 flex items-center bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors font-medium shadow-sm"
                >
                    <RotateCcw className="mr-2 w-4 h-4" />
                    Try Another Quiz
                </button>
            </div>

            {/* Detailed Analysis */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 ml-1">Question History</h3>
                {history.map((q, index) => {
                    const { questionText, isCorrect, level } = q;
                    return (
                        <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-start gap-4">
                                <div className="mt-1">
                                    {isCorrect ? (
                                        <CheckCircle className="text-green-500 w-6 h-6" />
                                    ) : (
                                        <XCircle className="text-red-500 w-6 h-6" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-3">
                                        <h4 className="text-lg font-bold text-gray-900">
                                            {index + 1}. {questionText}
                                        </h4>
                                        <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded">Level {level}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// --- Main Container ---

const Quizzes = () => {
    const [view, setView] = useState('home'); // 'home', 'game', 'result'
    const [selectedTopicId, setSelectedTopicId] = useState(null);
    const [resultData, setResultData] = useState(null);

    const handleSelectTopic = (topicId) => {
        setSelectedTopicId(topicId);
        setView('game');
    };

    const handleFinishQuiz = (data) => {
        setResultData(data);
        setView('result');
    };

    const handleReset = () => {
        setView('home');
        setSelectedTopicId(null);
        setResultData(null);
    };

    return (
        <div className="max-w-5xl mx-auto py-6 px-4">
            {view === 'home' && (
                <QuizHome onSelectTopic={handleSelectTopic} />
            )}
            {view === 'game' && (
                <QuizGame
                    topicId={selectedTopicId}
                    onFinish={handleFinishQuiz}
                    onCancel={handleReset}
                />
            )}
            {view === 'result' && (
                <QuizResult
                    data={resultData}
                    onReset={handleReset}
                />
            )}
        </div>
    );
};

export default Quizzes;
