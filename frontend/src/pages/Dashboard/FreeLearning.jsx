import React, { useState } from 'react';
import { 
    Play, 
    Book, 
    Star, 
    ThumbsUp, 
    MessageCircle, 
    Bookmark, 
    Search, 
    Filter,
    Clock,
    User,
    TrendingUp,
    ExternalLink,
    Download,
    Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Mock Data ---

const categories = ["All", "React", "JavaScript", "Python", "UI/UX", "Backend", "AI"];

const videos = [
    {
        id: 'v1',
        title: "React JS Crash Course 2024",
        channel: "TechMaster",
        thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=60",
        duration: "1:24:30",
        views: "1.2M",
        postedAt: "2 months ago",
        likes: "45K",
        rating: 4.8,
        category: "React"
    },
    {
        id: 'v2',
        title: "Understanding Async/Await in Depth",
        channel: "JS Guru",
        thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&auto=format&fit=crop&q=60",
        duration: "15:45",
        views: "850K",
        postedAt: "3 weeks ago",
        likes: "12K",
        rating: 4.9,
        category: "JavaScript"
    },
    {
        id: 'v3',
        title: "Modern UI Design Principles",
        channel: "Design Hub",
        thumbnail: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800&auto=format&fit=crop&q=60",
        duration: "45:20",
        views: "320K",
        postedAt: "1 month ago",
        likes: "8.5K",
        rating: 4.7,
        category: "UI/UX"
    },
    {
        id: 'v4',
        title: "Building Scalable APIs with Node.js",
        channel: "Backend Pro",
        thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60",
        duration: "2:10:00",
        views: "540K",
        postedAt: "4 months ago",
        likes: "22K",
        rating: 4.6,
        category: "Backend"
    }
];

const books = [
    {
        id: 'b1',
        title: "Eloquent JavaScript, 3rd Ed.",
        author: "Marijn Haverbeke",
        thumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=60",
        rating: 4.9,
        reviews: 2450,
        likes: "15K",
        category: "JavaScript",
        description: "A modern introduction to programming."
    },
    {
        id: 'b2',
        title: "Clean Code",
        author: "Robert C. Martin",
        thumbnail: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=800&auto=format&fit=crop&q=60",
        rating: 4.8,
        reviews: 5120,
        likes: "42K",
        category: "Backend",
        description: "A handbook of agile software craftsmanship."
    },
    {
        id: 'b3',
        title: "Universal Design",
        author: "Sarah Jane",
        thumbnail: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=800&auto=format&fit=crop&q=60",
        rating: 4.5,
        reviews: 1100,
        likes: "7K",
        category: "UI/UX",
        description: "Foundations of digital product design."
    },
    {
        id: 'b4',
        title: "Python for Data Science",
        author: "Jake VanderPlas",
        thumbnail: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop&q=60",
        rating: 4.7,
        reviews: 3200,
        likes: "18K",
        category: "Python",
        description: "Essential tools for working with data."
    }
];

// --- Sub-components ---

const VideoCard = ({ video }) => (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all group cursor-pointer">
        <div className="relative aspect-video overflow-hidden">
            <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                {video.duration}
            </div>
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/50">
                    <Play fill="currentColor" size={24} />
                </div>
            </div>
        </div>
        <div className="p-4">
            <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-purple-600 transition-colors">
                    {video.title}
                </h3>
                <button className="text-gray-400 hover:text-purple-600 transition-colors">
                    <Bookmark size={18} />
                </button>
            </div>
            <div className="mt-2 flex items-center text-sm text-gray-500">
                <User size={14} className="mr-1" />
                <span>{video.channel}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center text-xs text-gray-400 space-x-2">
                    <span>{video.views} views</span>
                    <span>•</span>
                    <span>{video.postedAt}</span>
                </div>
                <div className="flex items-center space-x-3">
                    <div className="flex items-center text-purple-600 text-xs font-bold">
                        <ThumbsUp size={14} className="mr-1" />
                        {video.likes}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const BookCard = ({ book }) => (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col group cursor-pointer">
        <div className="relative aspect-[3/4] overflow-hidden">
            <img 
                src={book.thumbnail} 
                alt={book.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <button className="w-full bg-white text-black font-bold py-2 rounded-lg flex items-center justify-center text-sm">
                    <Download size={16} className="mr-2" />
                    Free Download
                </button>
            </div>
        </div>
        <div className="p-4 flex-1 flex flex-col">
            <h3 className="font-bold text-gray-900 line-clamp-1 mb-1 group-hover:text-purple-600 transition-colors">
                {book.title}
            </h3>
            <p className="text-sm text-gray-500 mb-2">{book.author}</p>
            <div className="flex items-center mb-3">
                <div className="flex items-center text-yellow-500 mr-2">
                    <Star size={14} fill="currentColor" />
                    <span className="ml-1 text-xs font-bold text-gray-700">{book.rating}</span>
                </div>
                <span className="text-xs text-gray-400">({book.reviews} reviews)</span>
            </div>
            <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between text-xs font-medium">
                <span className="text-purple-600 py-1 px-2 bg-purple-50 rounded-md">
                    {book.category}
                </span>
                <div className="flex items-center text-gray-400">
                    <ThumbsUp size={12} className="mr-1" />
                    {book.likes}
                </div>
            </div>
        </div>
    </div>
);

const FreeLearning = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const filteredVideos = videos.filter(v => 
        (selectedCategory === 'All' || v.category === selectedCategory) &&
        (v.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const filteredBooks = books.filter(b => 
        (selectedCategory === 'All' || b.category === selectedCategory) &&
        (b.title.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Free Learning Hub</h1>
                    <p className="text-gray-500 mt-1 font-medium">Elevate your skills with curated open-source resources.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Find resources..." 
                            className="bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none w-full md:w-64 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Featured Section (CREATIVE IDEA) */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-8 md:p-12 shadow-xl shadow-purple-200">
                <div className="relative z-10 md:w-2/3 space-y-4">
                    <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-wider text-purple-200 uppercase">
                        <TrendingUp size={14} className="mr-2" />
                        Featured Today
                    </div>
                    <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">Mastering React Hooks & Concurrent Mode</h2>
                    <p className="text-purple-100 text-lg opacity-90 max-w-xl">
                        A deep dive into modern React architecture. Learn why concurrency matters and how to build fluid user interfaces.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-4">
                        <button className="bg-white text-purple-900 font-extrabold px-8 py-3 rounded-xl hover:bg-purple-50 transition-colors flex items-center shadow-lg">
                            <Play fill="currentColor" size={18} className="mr-2" />
                            Watch Lesson
                        </button>
                        <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 font-bold px-8 py-3 rounded-xl transition-all">
                            Save for Later
                        </button>
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 hidden md:block">
                    <Brain className="w-full h-full transform translate-x-12 -translate-y-8" size={300} />
                </div>
            </div>

            {/* Content Filters & Tabs */}
            <div className="flex flex-col space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100">
                    <div className="flex items-center space-x-8">
                        {['all', 'videos', 'books'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "pb-4 px-2 text-sm font-bold capitalize transition-all relative",
                                    activeTab === tab 
                                        ? "text-purple-600" 
                                        : "text-gray-400 hover:text-gray-600"
                                )}
                            >
                                {tab}
                                {activeTab === tab && (
                                    <div className="absolute bottom-0 left-0 w-full h-1 bg-purple-600 rounded-t-full shadow-[0_-2px_8px_rgba(147,51,234,0.4)]" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg mr-2">
                        <Filter size={18} />
                    </div>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "whitespace-nowrap px-5 py-2 rounded-full text-sm font-bold transition-all",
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

            {/* Grid Content */}
            <div className="space-y-12">
                {/* Videos Section */}
                {(activeTab === 'all' || activeTab === 'videos') && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center">
                                <Play size={20} className="mr-2 text-purple-600" />
                                Trending Lessons
                            </h3>
                            <button className="text-sm font-bold text-purple-600 hover:underline">View All</button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredVideos.length > 0 ? (
                                filteredVideos.map(video => <VideoCard key={video.id} video={video} />)
                            ) : (
                                <div className="col-span-full py-12 flex flex-col items-center text-gray-400">
                                    <Clock size={48} className="mb-2 opacity-20" />
                                    <p>No videos found match your criteria.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Books Section */}
                {(activeTab === 'all' || activeTab === 'books') && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center">
                                <Book size={20} className="mr-2 text-purple-600" />
                                Free Library
                            </h3>
                            <button className="text-sm font-bold text-purple-600 hover:underline">View All Books</button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-8">
                            {filteredBooks.length > 0 ? (
                                filteredBooks.map(book => <BookCard key={book.id} book={book} />)
                            ) : (
                                <div className="col-span-full py-12 flex flex-col items-center text-gray-400">
                                    <Clock size={48} className="mb-2 opacity-20" />
                                    <p>No books found match your criteria.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Call to Action Section (CREATIVE IDEA) */}
            <div className="bg-purple-50 rounded-3xl p-8 mt-12 flex flex-col md:flex-row items-center justify-between gap-6 border border-purple-100">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-purple-600">
                        <MessageCircle size={32} />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-gray-900">Request a Resource?</h4>
                        <p className="text-gray-500">Can't find what you're looking for? Let us know!</p>
                    </div>
                </div>
                <button className="bg-purple-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-purple-700 transition-colors shadow-lg shadow-purple-100 flex items-center">
                    Share Feedback
                    <ExternalLink size={16} className="ml-2" />
                </button>
            </div>
        </div>
    );
};

export default FreeLearning;
