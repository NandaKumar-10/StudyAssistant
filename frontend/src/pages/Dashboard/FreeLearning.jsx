import React, { useState, useEffect } from 'react';
import {
    Play,
    Book,
    Star,
    ThumbsUp,
    Bookmark,
    BookmarkCheck,
    Search,
    Filter,
    Clock,
    User,
    TrendingUp,
    ExternalLink,
    Brain,
    MessageCircle,
    X,
    Youtube,
    FileText,
    Loader2,
    CheckCircle2,
    XCircle,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

const REQUEST_STATUS = {
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: AlertCircle },
    approved: { label: 'Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
};

// ─── Data ───────────────────────────────────────────────────────────────────────

const CATEGORIES = ['All', 'React', 'JavaScript', 'Python', 'UI/UX', 'Backend', 'AI/ML'];

// Real YouTube videos — links open the actual YouTube page
const VIDEOS = [
    {
        id: 'v1',
        title: 'React JS Full Course 2024 | Build an App',
        channel: 'Traversy Media',
        thumbnail: 'https://img.youtube.com/vi/LDB4uaJ87e0/hqdefault.jpg',
        duration: '7:23:00',
        views: '2.1M',
        postedAt: '8 months ago',
        likes: '62K',
        category: 'React',
        url: 'https://www.youtube.com/watch?v=LDB4uaJ87e0',
    },
    {
        id: 'v2',
        title: 'JavaScript Full Course – Beginner to Pro',
        channel: 'freeCodeCamp.org',
        thumbnail: 'https://img.youtube.com/vi/jS4aFq5-91M/hqdefault.jpg',
        duration: '8:00:00',
        views: '3.8M',
        postedAt: '1 year ago',
        likes: '110K',
        category: 'JavaScript',
        url: 'https://www.youtube.com/watch?v=jS4aFq5-91M',
    },
    {
        id: 'v3',
        title: 'Python for Beginners – Full Course',
        channel: 'freeCodeCamp.org',
        thumbnail: 'https://img.youtube.com/vi/rfscVS0vtbw/hqdefault.jpg',
        duration: '4:26:00',
        views: '40M',
        postedAt: '5 years ago',
        likes: '620K',
        category: 'Python',
        url: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
    },
    {
        id: 'v4',
        title: 'Node.js and Express.js – Full Course',
        channel: 'freeCodeCamp.org',
        thumbnail: 'https://img.youtube.com/vi/Oe421EPjeBE/hqdefault.jpg',
        duration: '8:16:00',
        views: '2.9M',
        postedAt: '2 years ago',
        likes: '80K',
        category: 'Backend',
        url: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
    },
    {
        id: 'v5',
        title: 'UI / UX Design Tutorial – Full Course for Beginners',
        channel: 'Design Course',
        thumbnail: 'https://img.youtube.com/vi/c9Wg6Cb_YlU/hqdefault.jpg',
        duration: '5:55:00',
        views: '1.5M',
        postedAt: '3 years ago',
        likes: '39K',
        category: 'UI/UX',
        url: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
    },
    {
        id: 'v6',
        title: 'Machine Learning with Python – Full Course',
        channel: 'freeCodeCamp.org',
        thumbnail: 'https://img.youtube.com/vi/i_LwzRVP7bg/hqdefault.jpg',
        duration: '9:52:00',
        views: '5.2M',
        postedAt: '4 years ago',
        likes: '150K',
        category: 'AI/ML',
        url: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
    },
    {
        id: 'v7',
        title: 'React Hooks Tutorial – All Hooks Explained',
        channel: 'Codevolution',
        thumbnail: 'https://img.youtube.com/vi/cF2lQ_gZeA8/hqdefault.jpg',
        duration: '5:00:00',
        views: '1.2M',
        postedAt: '1 year ago',
        likes: '44K',
        category: 'React',
        url: 'https://www.youtube.com/watch?v=cF2lQ_gZeA8',
    },
    {
        id: 'v8',
        title: 'Async JavaScript – Callbacks, Promises & Async/Await',
        channel: 'Traversy Media',
        thumbnail: 'https://img.youtube.com/vi/PoRJizFvM7s/hqdefault.jpg',
        duration: '1:09:00',
        views: '3.1M',
        postedAt: '5 years ago',
        likes: '84K',
        category: 'JavaScript',
        url: 'https://www.youtube.com/watch?v=PoRJizFvM7s',
    },
];

// Free books / resources — all publicly & legally free to read online
const BOOKS = [
    {
        id: 'b1',
        title: 'Eloquent JavaScript, 3rd Edition',
        author: 'Marijn Haverbeke',
        cover: 'https://eloquentjavascript.net/img/cover.jpg',
        rating: 4.9,
        category: 'JavaScript',
        description: 'A modern introduction to programming with JavaScript, covering language fundamentals and browser APIs.',
        url: 'https://eloquentjavascript.net/',
        label: 'Read Free Online',
    },
    {
        id: 'b2',
        title: 'You Don\'t Know JS (book series)',
        author: 'Kyle Simpson',
        cover: 'https://github.com/getify/You-Dont-Know-JS/raw/1st-ed/up%20%26%20going/cover.jpg',
        rating: 4.8,
        category: 'JavaScript',
        description: 'Deep dive into the core mechanisms of the JavaScript language, covering scope, closures, this, prototypes, and async.',
        url: 'https://github.com/getify/You-Dont-Know-JS',
        label: 'Read on GitHub',
    },
    {
        id: 'b3',
        title: 'Python for Everybody',
        author: 'Dr. Charles R. Severance',
        cover: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Py4e_cover.jpg/220px-Py4e_cover.jpg',
        rating: 4.7,
        category: 'Python',
        description: 'An introductory programming course using Python 3. Covers variables, loops, functions, and data structures.',
        url: 'https://www.py4e.com/book',
        label: 'Read Free Online',
    },
    {
        id: 'b4',
        title: 'The Flask Mega-Tutorial',
        author: 'Miguel Grinberg',
        cover: 'https://blog.miguelgrinberg.com/static/images/flask-mega-tutorial-og.png',
        rating: 4.8,
        category: 'Backend',
        description: 'A comprehensive tutorial on building web applications with Flask and Python. Covers authentication, databases, REST APIs and more.',
        url: 'https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world',
        label: 'Read Free Online',
    },
    {
        id: 'b5',
        title: 'The Design of Everyday Things',
        author: 'Don Norman (Summary)',
        cover: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
        rating: 4.6,
        category: 'UI/UX',
        description: 'A classic on UX and cognitive psychology in design. Learn how to design products that are intuitive and user-friendly.',
        url: 'https://openlibrary.org/books/OL4447547M/The_design_of_everyday_things',
        label: 'Read on Open Library',
    },
    {
        id: 'b6',
        title: 'Dive Into Deep Learning',
        author: 'Aston Zhang et al.',
        cover: 'https://d2l.ai/_images/front.png',
        rating: 4.9,
        category: 'AI/ML',
        description: 'An interactive deep learning book with code, math, and discussions. Implemented with PyTorch, NumPy/MXNet, and TensorFlow.',
        url: 'https://d2l.ai/',
        label: 'Read Free Online',
    },
    {
        id: 'b7',
        title: 'React – Official Documentation',
        author: 'Meta / React Team',
        cover: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/React_Logo_SVG.svg/200px-React_Logo_SVG.svg.png',
        rating: 4.9,
        category: 'React',
        description: 'The official, interactive React documentation — covering components, hooks, state, effects, and the new React 19 features.',
        url: 'https://react.dev/learn',
        label: 'Open Official Docs',
    },
    {
        id: 'b8',
        title: 'Node.js Design Patterns (Excerpts & Guide)',
        author: 'Mario Casciaro',
        cover: 'https://covers.openlibrary.org/b/olid/OL25471855M-L.jpg',
        rating: 4.7,
        category: 'Backend',
        description: 'Learn patterns for building scalable, maintainable Node.js applications. Covers modules, streams, design patterns and testing.',
        url: 'https://www.nodejsdesignpatterns.com/',
        label: 'Read Overview Free',
    },
];

// Featured video
const FEATURED = {
    title: 'The Complete JavaScript Course — Zero to Expert!',
    description: 'One of the most comprehensive JavaScript courses available for free. Covers modern ES6+ syntax, closures, the event loop, OOP, async/await, and project building.',
    channel: 'Jonas Schmedtmann',
    url: 'https://www.youtube.com/watch?v=g7T23Xzys-A',
    badge: 'Most Popular This Month',
};

// ─── VideoCard ────────────────────────────────────────────────────────────────

const VideoCard = ({ video, isBookmarked, onBookmark }) => (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all group">
        <a href={video.url} target="_blank" rel="noopener noreferrer" className="block">
            <div className="relative aspect-video overflow-hidden bg-gray-100">
                <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.src = `https://placehold.co/480x270/1a1a2e/ffffff?text=${encodeURIComponent(video.category)}`; }}
                />
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Clock size={10} /> {video.duration}
                </div>
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center shadow-xl">
                        <Play fill="white" size={22} className="text-white ml-1" />
                    </div>
                </div>
                <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Youtube size={10} /> YouTube
                </div>
            </div>
        </a>
        <div className="p-4">
            <div className="flex justify-between items-start gap-2">
                <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-purple-600 transition-colors hover:text-purple-600 text-sm"
                >
                    {video.title}
                </a>
                <button
                    onClick={() => onBookmark(video.id)}
                    className={cn(
                        "shrink-0 transition-colors",
                        isBookmarked ? "text-purple-600" : "text-gray-300 hover:text-purple-400"
                    )}
                    title={isBookmarked ? "Remove bookmark" : "Bookmark"}
                >
                    {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                </button>
            </div>
            <div className="mt-2 flex items-center text-xs text-gray-500">
                <User size={12} className="mr-1" />
                <span>{video.channel}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center text-xs text-gray-400 space-x-2">
                    <span>{video.views} views</span>
                    <span>·</span>
                    <span>{video.postedAt}</span>
                </div>
                <div className="flex items-center text-purple-600 text-xs font-bold">
                    <ThumbsUp size={12} className="mr-1" />
                    {video.likes}
                </div>
            </div>
        </div>
    </div>
);

// ─── BookCard ─────────────────────────────────────────────────────────────────

const BookCard = ({ book, isBookmarked, onBookmark }) => (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col group">
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
            <img
                src={book.cover}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => { e.target.src = `https://placehold.co/300x400/4f46e5/ffffff?text=${encodeURIComponent(book.title.slice(0, 15))}`; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <a
                    href={book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-white text-gray-900 font-bold py-2 rounded-lg flex items-center justify-center text-sm hover:bg-purple-50 transition-colors gap-2"
                >
                    <ExternalLink size={14} />
                    {book.label}
                </a>
            </div>
            <div className="absolute top-2 left-2 bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <FileText size={10} /> Free
            </div>
            <button
                onClick={() => onBookmark(book.id)}
                className={cn(
                    "absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm transition-colors",
                    isBookmarked ? "text-purple-600" : "text-gray-400 hover:text-purple-600"
                )}
            >
                {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            </button>
        </div>
        <div className="p-4 flex-1 flex flex-col">
            <h3 className="font-bold text-gray-900 line-clamp-2 text-sm mb-1 group-hover:text-purple-600 transition-colors">
                {book.title}
            </h3>
            <p className="text-xs text-gray-500 mb-2">{book.author}</p>
            <p className="text-xs text-gray-400 line-clamp-2 mb-3">{book.description}</p>
            <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-purple-600 text-xs py-1 px-2 bg-purple-50 rounded-md font-bold">
                    {book.category}
                </span>
                <div className="flex items-center text-yellow-500 text-xs font-bold">
                    <Star size={12} fill="currentColor" className="mr-1" />
                    {book.rating}
                </div>
            </div>
        </div>
    </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const FreeLearning = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [bookmarks, setBookmarks] = useState(() => {
        try { return JSON.parse(localStorage.getItem('fl_bookmarks') || '[]'); } catch { return []; }
    });
    const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

    // Request Modal State
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [requestForm, setRequestForm] = useState({ title: '', description: '', category: 'Other' });
    const [requestStatus, setRequestStatus] = useState({ loading: false, error: '', success: false });

    // My Requests state
    const [myRequests, setMyRequests] = useState([]);
    const [myRequestsOpen, setMyRequestsOpen] = useState(false);

    const fetchMyRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/admin/requests/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) setMyRequests(await res.json());
        } catch (e) { console.error('Failed to load my requests', e); }
    };

    useEffect(() => { fetchMyRequests(); }, []);

    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        setRequestStatus({ loading: true, error: '', success: false });
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(requestForm)
            });
            if (res.ok) {
                setRequestStatus({ loading: false, error: '', success: true });
                fetchMyRequests(); // refresh the student's request list
                setTimeout(() => {
                    setShowRequestModal(false);
                    setRequestStatus({ loading: false, error: '', success: false });
                    setRequestForm({ title: '', description: '', category: 'Other' });
                }, 2000);
            } else {
                const data = await res.json();
                setRequestStatus({ loading: false, error: data.message || 'Failed to submit', success: false });
            }
        } catch (err) {
            setRequestStatus({ loading: false, error: 'Network error', success: false });
        }
    };

    useEffect(() => {
        localStorage.setItem('fl_bookmarks', JSON.stringify(bookmarks));
    }, [bookmarks]);

    const toggleBookmark = (id) => {
        setBookmarks(prev =>
            prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
        );
    };

    const matchesSearch = (text) => text.toLowerCase().includes(searchQuery.toLowerCase());

    const filteredVideos = VIDEOS.filter(v =>
        (selectedCategory === 'All' || v.category === selectedCategory) &&
        matchesSearch(v.title + ' ' + v.channel) &&
        (!showBookmarksOnly || bookmarks.includes(v.id))
    );

    const filteredBooks = BOOKS.filter(b =>
        (selectedCategory === 'All' || b.category === selectedCategory) &&
        matchesSearch(b.title + ' ' + b.author) &&
        (!showBookmarksOnly || bookmarks.includes(b.id))
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">

            {/* ── Header ─────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Free Learning Hub</h1>
                    <p className="text-gray-500 mt-1 font-medium">Curated free videos and open-access books to level up your skills.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search resources..."
                            className="bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none w-full md:w-64 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => setShowBookmarksOnly(p => !p)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-bold transition-all",
                            showBookmarksOnly
                                ? "bg-purple-600 text-white border-purple-600 shadow-md"
                                : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"
                        )}
                    >
                        <Bookmark size={15} />
                        Saved {bookmarks.length > 0 && <span className={cn("rounded-full px-1.5 py-0.5 text-xs", showBookmarksOnly ? "bg-white/25" : "bg-purple-100 text-purple-700")}>{bookmarks.length}</span>}
                    </button>
                </div>
            </div>

            {/* ── Featured Hero ───────────────────────────────────────── */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white p-8 md:p-12 shadow-2xl shadow-purple-200">
                {/* decorative glow */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
                <div className="relative z-10 md:w-2/3 space-y-4">
                    <div className="inline-flex items-center px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-bold tracking-wider text-purple-200 uppercase gap-2">
                        <TrendingUp size={13} />
                        {FEATURED.badge}
                    </div>
                    <h2 className="text-2xl md:text-4xl font-extrabold leading-tight">{FEATURED.title}</h2>
                    <p className="text-purple-100 opacity-90 max-w-xl text-sm md:text-base leading-relaxed">{FEATURED.description}</p>
                    <p className="text-purple-300 text-sm font-medium flex items-center gap-2">
                        <User size={14} /> {FEATURED.channel}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <a
                            href={FEATURED.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white text-purple-900 font-extrabold px-7 py-3 rounded-xl hover:bg-purple-50 transition-colors flex items-center gap-2 shadow-lg"
                        >
                            <Play fill="currentColor" size={16} />
                            Watch on YouTube
                        </a>
                    </div>
                </div>
                <div className="absolute bottom-0 right-6 opacity-5 hidden md:block">
                    <Brain size={260} />
                </div>
            </div>

            {/* ── Tabs & Category Filter ──────────────────────────────── */}
            <div className="flex flex-col space-y-5">
                {/* Tabs */}
                <div className="flex items-center space-x-8 border-b border-gray-100">
                    {[
                        { id: 'all', label: 'All Resources' },
                        { id: 'videos', label: `Videos (${VIDEOS.length})` },
                        { id: 'books', label: `Books & Docs (${BOOKS.length})` },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "pb-4 px-1 text-sm font-bold capitalize transition-all relative whitespace-nowrap",
                                activeTab === tab.id ? "text-purple-600" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            {tab.label}
                            {activeTab === tab.id && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-purple-600 rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg mr-1 shrink-0">
                        <Filter size={16} />
                    </div>
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all shrink-0",
                                selectedCategory === cat
                                    ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                                    : "bg-white text-gray-600 border border-gray-100 hover:border-purple-200"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Content Grid ────────────────────────────────────────── */}
            <div className="space-y-14">

                {/* Videos */}
                {(activeTab === 'all' || activeTab === 'videos') && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <Youtube size={22} className="text-red-500" />
                                Free Video Lessons
                            </h3>
                            <span className="text-sm text-gray-400">{filteredVideos.length} found</span>
                        </div>

                        {filteredVideos.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                {filteredVideos.map(video => (
                                    <VideoCard
                                        key={video.id}
                                        video={video}
                                        isBookmarked={bookmarks.includes(video.id)}
                                        onBookmark={toggleBookmark}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="py-16 flex flex-col items-center text-gray-300">
                                <Youtube size={52} className="mb-3 opacity-30" />
                                <p className="text-gray-500 font-medium">No videos match your filters.</p>
                                <button onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setShowBookmarksOnly(false); }} className="mt-3 text-sm text-purple-600 hover:underline">Clear filters</button>
                            </div>
                        )}
                    </div>
                )}

                {/* Books */}
                {(activeTab === 'all' || activeTab === 'books') && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <Book size={22} className="text-purple-600" />
                                Free Books & Documentation
                            </h3>
                            <span className="text-sm text-gray-400">{filteredBooks.length} found</span>
                        </div>

                        {filteredBooks.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                                {filteredBooks.map(book => (
                                    <BookCard
                                        key={book.id}
                                        book={book}
                                        isBookmarked={bookmarks.includes(book.id)}
                                        onBookmark={toggleBookmark}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="py-16 flex flex-col items-center text-gray-300">
                                <Book size={52} className="mb-3 opacity-30" />
                                <p className="text-gray-500 font-medium">No books match your filters.</p>
                                <button onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setShowBookmarksOnly(false); }} className="mt-3 text-sm text-purple-600 hover:underline">Clear filters</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── Request Resource CTA ─────────────────────────────────── */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-purple-100">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-purple-600">
                        <MessageCircle size={30} />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-gray-900">Can't find what you need?</h4>
                        <p className="text-gray-500 mt-0.5 text-sm">Request a specific resource and we'll add it to the hub.</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowRequestModal(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-purple-200 flex items-center gap-2 transform active:scale-95"
                >
                    Request a Resource
                    <ExternalLink size={15} />
                </button>
            </div>

            {/* ── Request Modal ────────────────────────────────────────── */}
            {showRequestModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                                <MessageCircle className="text-purple-600" /> Request Resource
                            </h2>
                            <button
                                onClick={() => !requestStatus.loading && setShowRequestModal(false)}
                                className="text-gray-400 hover:bg-gray-100 p-2 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6">
                            {requestStatus.success ? (
                                <div className="text-center py-8 space-y-4">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800">Request Sent!</h3>
                                    <p className="text-gray-500 text-sm">Our mentors will review your request and add the resource shortly.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleRequestSubmit} className="space-y-4">
                                    {requestStatus.error && (
                                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                                            {requestStatus.error}
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Resource Title *</label>
                                        <input
                                            type="text"
                                            required
                                            value={requestForm.title}
                                            onChange={e => setRequestForm(p => ({ ...p, title: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-600 outline-none text-sm transition-shadow"
                                            placeholder="E.g., Intro to Figma, Docker basics..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Category</label>
                                        <select
                                            value={requestForm.category}
                                            onChange={e => setRequestForm(p => ({ ...p, category: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm bg-white"
                                        >
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Why do you need this?</label>
                                        <textarea
                                            value={requestForm.description}
                                            onChange={e => setRequestForm(p => ({ ...p, description: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-600 outline-none text-sm resize-none h-24 transition-shadow"
                                            placeholder="Any specific topics or links you'd like us to include?"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={requestStatus.loading}
                                        className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 mt-6 rounded-xl transition-colors disabled:opacity-70"
                                    >
                                        {requestStatus.loading ? <Loader2 size={18} className="animate-spin" /> : 'Submit Request'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* ── My Requests Section ──────────────────────────────────── */}
            {myRequests.length > 0 && (
                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                    <button
                        onClick={() => setMyRequestsOpen(p => !p)}
                        className="w-full flex items-center justify-between px-6 py-4 bg-white hover:bg-gray-50 transition-colors"
                    >
                        <h4 className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <MessageCircle size={18} className="text-purple-500" />
                            My Resource Requests
                            <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded-full">{myRequests.length}</span>
                        </h4>
                        {myRequestsOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                    </button>

                    {myRequestsOpen && (
                        <div className="divide-y divide-gray-100">
                            {myRequests.map(rr => {
                                const sm = REQUEST_STATUS[rr.status] || REQUEST_STATUS.pending;
                                const StatusIcon = sm.icon;
                                return (
                                    <div key={rr._id} className="px-6 py-4 bg-white space-y-1.5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-900 text-sm truncate">{rr.title}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    {new Date(rr.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="text-xs bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded-full">{rr.category}</span>
                                                <span className={cn('flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full', sm.color)}>
                                                    <StatusIcon size={11} /> {sm.label}
                                                </span>
                                            </div>
                                        </div>
                                        {rr.adminNote && (
                                            <div className="flex items-start gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                                                <MessageSquare size={13} className="text-gray-400 shrink-0 mt-0.5" />
                                                <p className="text-xs text-gray-600">
                                                    <span className="font-semibold text-gray-700">Admin: </span>{rr.adminNote}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default FreeLearning;
