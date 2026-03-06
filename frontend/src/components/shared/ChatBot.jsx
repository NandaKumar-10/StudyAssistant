import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

const API = 'http://localhost:5000';

const STARTER_QUESTIONS = [
    "What career paths are good for a React developer?",
    "How do I prepare for technical interviews?",
    "What topics should I focus on for DSA?",
    "How do I connect with a mentor on this platform?",
    "What are the best resources to learn backend development?",
];

const formatText = (text) => {
    // Convert **bold** and simple newlines to styled spans
    const lines = text.split('\n');
    return lines.map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
            <span key={i}>
                {parts.map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={j}>{part.slice(2, -2)}</strong>;
                    }
                    return part;
                })}
                {i < lines.length - 1 && <br />}
            </span>
        );
    });
};

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]); // { role: 'user'|'model', text: string }
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const sendMessage = async (text) => {
        const userText = (text || input).trim();
        if (!userText || loading) return;

        setInput('');
        setError('');

        const updatedMessages = [...messages, { role: 'user', text: userText }];
        setMessages(updatedMessages);
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/chatbot/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    message: userText,
                    // Send history (all except last user message, which is the current message)
                    history: messages,
                }),
            });

            const rawText = await res.text();
            let data;
            try {
                data = JSON.parse(rawText);
            } catch {
                throw new Error(`Server error (${res.status}). Please try again.`);
            }

            if (!res.ok) {
                throw new Error(data.message || `Request failed (${res.status}).`);
            }

            setMessages([...updatedMessages, { role: 'model', text: data.reply }]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleClose = () => {
        setIsOpen(false);
    };

    const handleOpen = () => {
        setIsOpen(true);
    };

    return (
        <>
            {/* Floating Button */}
            {!isOpen && (
                <button
                    onClick={handleOpen}
                    className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg hover:shadow-xl hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 group"
                    style={{
                        boxShadow: '0 4px 24px rgba(124,58,237,0.4)',
                    }}
                    title="Chat with StudyBot"
                >
                    <div className="relative">
                        <MessageCircle size={22} />
                        {/* Pulse ring */}
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                    </div>
                    <span className="text-sm font-semibold pr-1">Ask StudyBot</span>
                </button>
            )}

            {/* Chat Panel */}
            {isOpen && (
                <div
                    className="fixed bottom-6 right-6 z-50 flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
                    style={{
                        width: '380px',
                        height: '560px',
                        boxShadow: '0 8px 40px rgba(124,58,237,0.2)',
                        animation: 'slideUp 0.25s ease-out',
                    }}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex-shrink-0">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
                                <Bot size={18} />
                            </div>
                            <div>
                                <p className="font-bold text-sm">StudyBot</p>
                                <p className="text-xs text-purple-200 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                                    Powered by Gemini AI
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleClose}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gray-50">
                        {/* Welcome message */}
                        {messages.length === 0 && (
                            <div className="space-y-4">
                                <div className="flex gap-2.5">
                                    <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Bot size={14} className="text-white" />
                                    </div>
                                    <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 max-w-[280px]">
                                        <p className="text-sm text-gray-700 leading-relaxed">
                                            👋 Hi! I'm <strong>StudyBot</strong>, your AI learning assistant. I can help you with:
                                        </p>
                                        <ul className="mt-2 space-y-1 text-xs text-gray-600">
                                            <li className="flex items-center gap-1.5"><Sparkles size={10} className="text-purple-500 flex-shrink-0" /> Career advice & roadmaps</li>
                                            <li className="flex items-center gap-1.5"><Sparkles size={10} className="text-purple-500 flex-shrink-0" /> Tech concepts & study tips</li>
                                            <li className="flex items-center gap-1.5"><Sparkles size={10} className="text-purple-500 flex-shrink-0" /> Interview preparation</li>
                                            <li className="flex items-center gap-1.5"><Sparkles size={10} className="text-purple-500 flex-shrink-0" /> App features & navigation</li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Starter questions */}
                                <div className="space-y-2">
                                    <p className="text-xs text-gray-400 font-medium px-1">Try asking:</p>
                                    {STARTER_QUESTIONS.map((q, i) => (
                                        <button
                                            key={i}
                                            onClick={() => sendMessage(q)}
                                            className="w-full text-left text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-xl px-3 py-2.5 transition-colors font-medium leading-snug"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Chat messages */}
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                            >
                                {/* Avatar */}
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${msg.role === 'user'
                                    ? 'bg-gradient-to-br from-indigo-500 to-purple-500'
                                    : 'bg-gradient-to-br from-purple-500 to-indigo-500'
                                    }`}>
                                    {msg.role === 'user'
                                        ? <User size={13} className="text-white" />
                                        : <Bot size={13} className="text-white" />
                                    }
                                </div>

                                {/* Bubble */}
                                <div className={`max-w-[265px] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                                    ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-tr-sm'
                                    : 'bg-white text-gray-700 rounded-tl-sm border border-gray-100'
                                    }`}>
                                    {formatText(msg.text)}
                                </div>
                            </div>
                        ))}

                        {/* Loading indicator */}
                        {loading && (
                            <div className="flex gap-2.5">
                                <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <Bot size={13} className="text-white" />
                                </div>
                                <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 flex items-center gap-1.5">
                                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 text-center">
                                ⚠️ {error}
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Input Area */}
                    <div className="flex-shrink-0 px-3 py-3 bg-white border-t border-gray-100">
                        <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-100 transition-all px-3 py-2">
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask me anything..."
                                rows={1}
                                disabled={loading}
                                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none outline-none leading-relaxed max-h-24 disabled:opacity-60"
                                style={{ minHeight: '24px' }}
                            />
                            <button
                                onClick={() => sendMessage()}
                                disabled={!input.trim() || loading}
                                className="w-8 h-8 flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 mb-0.5"
                            >
                                {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                            </button>
                        </div>
                        <p className="text-center text-xs text-gray-300 mt-1.5">Press Enter to send · Shift+Enter for new line</p>
                    </div>
                </div>
            )}

            {/* Slide-up animation keyframe */}
            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </>
    );
};

export default ChatBot;
