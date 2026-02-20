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
        bgColor: 'bg-blue-50',
        questions: [
            {
                id: 1,
                question: "What is the primary purpose of useEffect?",
                options: [
                    "To manage state",
                    "To perform side effects",
                    "To create context",
                    "To optimize rendering"
                ],
                correctAnswer: 1, // index of options
                explanation: "useEffect is used to perform side effects in function components, such as data fetching, subscriptions, or manually changing the DOM."
            },
            {
                id: 2,
                question: "Which hook is used for performance optimization involving expensive calculations?",
                options: [
                    "useCallback",
                    "useMemo",
                    "useRef",
                    "useContext"
                ],
                correctAnswer: 1,
                explanation: "useMemo returns a memoized value and only recalculates it when one of the dependencies has changed."
            },
             {
                id: 3,
                question: "What is the default behavior of React when a parent component renders?",
                options: [
                    "Only the parent re-renders",
                    "All child components re-render",
                    "Only changed children re-render",
                    "No components re-render"
                ],
                correctAnswer: 1,
                explanation: "By default, when a parent component renders, all of its children will also re-render recursively."
            },
            {
                id: 4,
                question: "Which method is used to update state based on previous state?",
                options: [
                    "setState(newState)",
                    "setState(prevState => newState)",
                    "updateState(newState)",
                    "this.state = newState"
                ],
                correctAnswer: 1,
                explanation: "Using the functional update form ensures you are working with the most recent state value."
            }
        ]
    },
    {
        id: 'javascript',
        title: 'JavaScript',
        description: 'Core concepts including ES6+, closures, and async programming.',
        icon: Brain,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-50',
        questions: [
            {
                id: 1,
                question: "What is the output of typeof null?",
                options: [
                    "\"null\"",
                    "\"undefined\"",
                    "\"object\"",
                    "\"number\""
                ],
                correctAnswer: 2,
                explanation: "In JavaScript, typeof null returns 'object', which is a known bug in the language."
            },
            {
                id: 2,
                question: "Which of the following is NOT a primitive type?",
                options: [
                    "String",
                    "Number",
                    "Array",
                    "Boolean"
                ],
                correctAnswer: 2,
                explanation: "Arrays are objects in JavaScript. Primitive types include String, Number, Boolean, Null, Undefined, Symbol, and BigInt."
            },
            {
                id: 3,
                question: "What does the '===' operator check?",
                options: [
                    "Value only",
                    "Type only",
                    "Value and Type",
                    "Reference only"
                ],
                correctAnswer: 2,
                explanation: "The strict equality operator (===) checks both value and type, without performing type coercion."
            },
             {
                id: 4,
                question: "How do you declare a variable that cannot be reassigned?",
                options: [
                    "var",
                    "let",
                    "const",
                    "fixed"
                ],
                correctAnswer: 2,
                explanation: "'const' declares a block-scoped variable that cannot be reassigned after initialization."
            }
        ]
    },
    {
        id: 'css',
        title: 'CSS & Design',
        description: 'Flexbox, Grid, animations, and responsive design principles.',
        icon: Globe,
        color: 'text-pink-500',
        bgColor: 'bg-pink-50',
        questions: [
             {
                id: 1,
                question: "Which property is used to change the text color of an element?",
                options: [
                    "font-color",
                    "text-color",
                    "color",
                    "background-color"
                ],
                correctAnswer: 2,
                explanation: "The 'color' property sets the foreground color of an element's text content."
            },
            {
                id: 2,
                question: "What is the default value of the position property?",
                options: [
                    "relative",
                    "absolute",
                    "fixed",
                    "static"
                ],
                correctAnswer: 3,
                explanation: "'static' is the default position value. Elements render in order, as they appear in the document flow."
            },
            {
                id: 3,
                question: "Which CSS unit is relative to the font-size of the root element?",
                options: [
                    "em",
                    "rem",
                    "vh",
                    "px"
                ],
                correctAnswer: 1,
                explanation: "'rem' stands for 'root em' and is relative to the font-size of the root element (html)."
            },
             {
                id: 4,
                question: "How do you select an element with id 'header'?",
                options: [
                    ".header",
                    "#header",
                    "header",
                    "*header"
                ],
                correctAnswer: 1,
                explanation: "The hash symbol (#) is used to select elements by their ID."
            }
        ]
    },
    {
        id: 'backend',
        title: 'Backend (Node.js)',
        description: 'Server-side logic, APIs, databases, and authentication.',
        icon: Database,
        color: 'text-green-500',
        bgColor: 'bg-green-50',
        questions: [
            {
                id: 1,
                question: "Which core module in Node.js provides an asynchronous file I/O?",
                options: [
                    "fs",
                    "http",
                    "os",
                    "path"
                ],
                correctAnswer: 0,
                explanation: "The 'fs' (File System) module provides an API for interacting with the file system in a manner closely modeled around standard POSIX functions."
            },
            {
                id: 2,
                question: "What is middleware in Express.js?",
                options: [
                    "A database driver",
                    "A function that accesses request and response objects",
                    "A frontend framework",
                    "A testing tool"
                ],
                correctAnswer: 1,
                explanation: "Middleware functions result in a request-response cycle and can execute code, make changes to the request/response objects, and end the cycle."
            },
            {
                id: 3,
                question: "What does REST stand for?",
                options: [
                    "Remote Execution State Transfer",
                    "Representational State Transfer",
                    "Real State Transmission",
                    "Remote State Transfer"
                ],
                correctAnswer: 1,
                explanation: "REST stands for Representational State Transfer, an architectural style for designing networked applications."
            },
            {
                id: 4,
                question: "Which HTTP method is typically used to update a resource?",
                options: [
                    "GET",
                    "POST",
                    "PUT/PATCH",
                    "DELETE"
                ],
                correctAnswer: 2,
                explanation: "PUT is used to replace a resource, while PATCH is used to apply partial modifications."
            }
        ]
    }
];

// --- Components ---

const QuizHome = ({ onSelectTopic }) => {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Quizzes</h1>
                    <p className="text-gray-500 mt-2">Test your knowledge across various domains.</p>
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
                        <div className="mt-4 flex items-center text-sm font-medium text-gray-500">
                            <span>{topic.questions.length} Questions</span>
                            <span className="mx-2">•</span>
                            <span>5 Minutes</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const QuizGame = ({ topicId, onFinish }) => {
    const topic = topics.find(t => t.id === topicId);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

    useEffect(() => {
        if (timeLeft <= 0) {
            onFinish(answers);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onFinish, answers]);

    if (!topic) return <div>Topic not found</div>;

    const currentQuestion = topic.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === topic.questions.length - 1;

    const handleAnswerSelect = (optionIndex) => {
        setAnswers(prev => ({
            ...prev,
            [currentQuestion.id]: optionIndex
        }));
    };

    const handleNext = () => {
        if (isLastQuestion) {
            onFinish(answers);
        } else {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header with Timer */}
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div>
                    <span className="text-sm font-medium text-gray-500">Topic</span>
                    <h2 className="text-lg font-bold text-gray-800">{topic.title}</h2>
                </div>
                <div className={cn(
                    "flex items-center space-x-2 font-mono text-xl font-bold px-4 py-2 rounded-lg",
                    timeLeft < 60 ? "bg-red-50 text-red-600" : "bg-purple-50 text-purple-600"
                )}>
                    <Clock size={20} />
                    <span>{formatTime(timeLeft)}</span>
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                        Question {currentQuestionIndex + 1} of {topic.questions.length}
                    </span>
                    <span className="text-sm text-gray-400">
                        {Math.round(((currentQuestionIndex) / topic.questions.length) * 100)}% Completed
                    </span>
                </div>

                <div className="h-2 w-full bg-gray-100 rounded-full mb-8 overflow-hidden">
                    <div 
                        className="h-full bg-purple-600 transition-all duration-300 ease-out"
                        style={{ width: `${((currentQuestionIndex + 1) / topic.questions.length) * 100}%` }}
                    />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-8 leading-snug">
                    {currentQuestion.question}
                </h3>

                <div className="space-y-4">
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = answers[currentQuestion.id] === index;
                        return (
                            <button
                                key={index}
                                onClick={() => handleAnswerSelect(index)}
                                className={cn(
                                    "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group",
                                    isSelected 
                                        ? "border-purple-600 bg-purple-50" 
                                        : "border-gray-100 hover:border-purple-200 hover:bg-gray-50"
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
                        disabled={answers[currentQuestion.id] === undefined}
                        className={cn(
                            "px-8 py-3 rounded-lg font-bold text-white transition-all shadow-md flex items-center",
                            answers[currentQuestion.id] !== undefined
                                ? "bg-purple-600 hover:bg-purple-700 transform hover:-translate-y-0.5"
                                : "bg-gray-300 cursor-not-allowed"
                        )}
                    >
                        {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
                        {!isLastQuestion && <ArrowRight className="ml-2 w-5 h-5" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

const QuizResult = ({ topicId, answers, onReset }) => {
    const topic = topics.find(t => t.id === topicId);
    
    // Calculate Score
    let correctCount = 0;
    topic.questions.forEach(q => {
        if (answers[q.id] === q.correctAnswer) {
            correctCount++;
        }
    });

    const scorePercentage = Math.round((correctCount / topic.questions.length) * 100);
    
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
                    {scorePercentage >= 90 ? "Excellent Job!" : scorePercentage >= 70 ? "Good Job!" : "Keep Measuring!"}
                </h2>
                <p className="text-gray-500">
                    You answered {correctCount} out of {topic.questions.length} questions correctly.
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
                <h3 className="text-xl font-bold text-gray-800 ml-1">Detailed Analysis</h3>
                {topic.questions.map((q, index) => {
                    const userAnswer = answers[q.id];
                    const isCorrect = userAnswer === q.correctAnswer;
                    const isSkipped = userAnswer === undefined;

                    return (
                        <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-start gap-4">
                                <div className="mt-1">
                                    {isCorrect ? (
                                        <CheckCircle className="text-green-500 w-6 h-6" />
                                    ) : (
                                        <XCircle className="text-red-500 w-6 h-6" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-bold text-gray-900 mb-3">
                                        {index + 1}. {q.question}
                                    </h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div className={cn(
                                            "p-3 rounded-lg border",
                                            isCorrect 
                                                ? "bg-green-50 border-green-200" 
                                                : "bg-red-50 border-red-200"
                                        )}>
                                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1">Your Answer</span>
                                            <span className={cn(
                                                "font-medium",
                                                isCorrect ? "text-green-800" : "text-red-800"
                                            )}>
                                                {isSkipped ? "Skipped" : q.options[userAnswer]}
                                            </span>
                                        </div>
                                        
                                        {!isCorrect && (
                                            <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                                                 <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1">Correct Answer</span>
                                                <span className="font-medium text-green-800">
                                                    {q.options[q.correctAnswer]}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                                        <AlertCircle className="text-blue-500 w-5 h-5 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <h5 className="text-sm font-bold text-blue-800 mb-1">Explanation</h5>
                                            <p className="text-sm text-blue-700 leading-relaxed">
                                                {q.explanation}
                                            </p>
                                        </div>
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
    const [userAnswers, setUserAnswers] = useState({});

    const handleSelectTopic = (topicId) => {
        setSelectedTopicId(topicId);
        setView('game');
        setUserAnswers({});
    };

    const handleFinishQuiz = (answers) => {
        setUserAnswers(answers);
        setView('result');
    };

    const handleReset = () => {
        setView('home');
        setSelectedTopicId(null);
        setUserAnswers({});
    };

    return (
        <div className="max-w-5xl mx-auto py-6">
            {view === 'home' && (
                <QuizHome onSelectTopic={handleSelectTopic} />
            )}
            {view === 'game' && (
                <QuizGame 
                    topicId={selectedTopicId} 
                    onFinish={handleFinishQuiz} 
                />
            )}
            {view === 'result' && (
                <QuizResult 
                    topicId={selectedTopicId} 
                    answers={userAnswers} 
                    onReset={handleReset} 
                />
            )}
        </div>
    );
};

export default Quizzes;
