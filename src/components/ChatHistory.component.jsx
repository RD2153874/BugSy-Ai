import React, { useState, useEffect } from 'react';
import { ChatStorage } from '../services/chatStorage';
import { MdDelete } from 'react-icons/md';

const ChatHistory = ({ isOpen, onClose, onLoadChat, currentChatId }) => {
    const [chatHistory, setChatHistory] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredChats, setFilteredChats] = useState([]);
    const [deleteConfirmation, setDeleteConfirmation] = useState(null);
    const [toast, setToast] = useState(null);

    // Load chat history when component mounts or opens
    useEffect(() => {
        if (isOpen) {
            loadChatHistory();
        }
    }, [isOpen]);

    // Filter chats when search query changes
    useEffect(() => {
        if (searchQuery.trim()) {
            const results = ChatStorage.searchChats(searchQuery);
            setFilteredChats(results);
        } else {
            setFilteredChats(chatHistory);
        }
    }, [searchQuery, chatHistory]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const loadChatHistory = () => {
        const chats = ChatStorage.getAllChats();
        setChatHistory(chats);
        setFilteredChats(chats);
    };

    const handleDeleteChat = (chatId, event) => {
        event.stopPropagation(); // Prevent triggering load chat
        const chatToDelete = chatHistory.find(chat => chat.id === chatId);
        setDeleteConfirmation({
            chatId,
            chatTitle: chatToDelete?.title || 'this conversation'
        });
    };

    const confirmDelete = () => {
        if (deleteConfirmation) {
            try {
                ChatStorage.deleteChat(deleteConfirmation.chatId);
                loadChatHistory();
                showToast('Conversation deleted successfully', 'success');
            } catch (error) {
                showToast('Failed to delete conversation', 'error');
            }
            setDeleteConfirmation(null);
        }
    };

    const cancelDelete = () => {
        setDeleteConfirmation(null);
    };

    const handleLoadChat = (chat) => {
        onLoadChat(chat);
        onClose();
    };

    const handleExportChats = () => {
        if (chatHistory.length === 0) {
            showToast('No conversations to export', 'error');
            return;
        }

        const exportData = ChatStorage.exportChats();
        if (exportData) {
            const blob = new Blob([exportData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `claude-kitchen-chats-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('Conversations exported successfully', 'success');
        } else {
            showToast('Failed to export conversations', 'error');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';
        if (diffDays <= 7) return `${diffDays - 1} days ago`;
        
        return date.toLocaleDateString();
    };

    const getModeIcon = (mode) => {
        switch (mode) {
            case 'recipe': return '🍳';
            case 'tips': return '💡';
            default: return '💬';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-2xl border border-white/20 dark:border-gray-700/30 w-full max-w-2xl h-[60vh] mx-4 overflow-hidden">
                {/* Header */}
                <div className="p-3 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/20 dark:to-blue-900/20">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-gray-800 dark:text-gray-200">Chat History</h2>
                            <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">{chatHistory.length} conversations saved</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleExportChats}
                                disabled={chatHistory.length === 0}
                                className={`px-3 py-1.5 rounded-lg font-medium transition-all duration-300 border text-xs ${
                                    chatHistory.length === 0
                                        ? 'bg-gray-400 text-gray-500 border-gray-500 cursor-not-allowed opacity-50'
                                        : 'bg-slate-800 text-gray-300 border-slate-600 hover:bg-slate-700 hover:text-white'
                                }`}
                                title={chatHistory.length === 0 ? 'No conversations to export' : 'Export all conversations'}
                            >
                                Export
                            </button>
                            <button
                                onClick={onClose}
                                className="p-1.5 bg-gray-200/80 dark:bg-gray-700/80 backdrop-blur-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 text-xs"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="mt-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search conversations..."
                            className="w-full px-2 py-1.5 border border-gray-200/50 dark:border-gray-600/50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all duration-300 text-xs"
                        />
                    </div>
                </div>

                {/* Chat List */}
                <div className="flex-1 overflow-y-auto p-3 scroll-smooth">
                    {filteredChats.length === 0 ? (
                        <div className="text-center py-6">
                            <div className="text-2xl mb-2">📚</div>
                            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
                                {searchQuery ? 'No matching conversations' : 'No conversations yet'}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                                {searchQuery ? 'Try a different search term' : 'Start chatting to build your history!'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredChats.map((chat) => (
                                <div
                                    key={chat.id}
                                    onClick={() => handleLoadChat(chat)}
                                    className={`p-2 rounded-lg border cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                                        currentChatId === chat.id
                                            ? 'bg-gradient-to-r from-purple-100/80 to-blue-100/80 dark:from-purple-900/30 dark:to-blue-900/30 border-purple-300/50 dark:border-purple-600/50 shadow-sm'
                                            : 'bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-gray-200/50 dark:border-gray-600/50 hover:bg-white/90 dark:hover:bg-gray-700/90'
                                    }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1 mb-1">
                                                <span className="text-xs">{getModeIcon(chat.mode)}</span>
                                                <span className="text-[9px] px-1.5 py-0.5 bg-gray-200/70 dark:bg-gray-700/70 rounded-full font-medium text-gray-600 dark:text-gray-400">
                                                    {chat.mode}
                                                </span>
                                                <span className="text-[9px] text-gray-500 dark:text-gray-500">
                                                    {formatDate(chat.updatedAt)}
                                                </span>
                                            </div>
                                            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-0.5 truncate text-xs">
                                                {chat.title}
                                            </h3>
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400 line-clamp-2">
                                                {chat.messages.length} messages • Last: {chat.messages[chat.messages.length - 1]?.content.slice(0, 80)}...
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteChat(chat.id, e)}
                                            className="ml-2 p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-all duration-200 text-xs"
                                            title="Delete conversation"
                                        >
                                            <MdDelete className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Toast Notification */}
                {toast && (
                    <div className={`fixed top-4 right-4 z-50 px-3 py-2 rounded-lg shadow-lg border text-xs ${
                        toast.type === 'success' 
                            ? 'bg-green-100 dark:bg-green-900 border-green-400 dark:border-green-600 text-green-800 dark:text-green-200'
                            : 'bg-red-100 dark:bg-red-900 border-red-400 dark:border-red-600 text-red-800 dark:text-red-200'
                    } animate-fade-slide-up`}>
                        <div className="flex items-center gap-1">
                            {toast.type === 'success' ? (
                                <span className="text-green-500 text-xs">✅</span>
                            ) : (
                                <span className="text-red-500 text-xs">❌</span>
                            )}
                            <span className="font-medium">{toast.message}</span>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deleteConfirmation && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-600 p-4 max-w-sm mx-4 animate-modal-fade-up">
                            <div className="text-center">
                                <div className="text-2xl mb-2">⚠️</div>
                                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-2">
                                    Delete Conversation
                                </h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                                    Are you sure you want to delete "{deleteConfirmation.chatTitle}"? This action cannot be undone.
                                </p>
                                <div className="flex gap-2 justify-center">
                                    <button
                                        onClick={cancelDelete}
                                        className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={confirmDelete}
                                        className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-xs font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatHistory; 