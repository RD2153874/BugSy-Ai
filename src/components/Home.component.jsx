import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAnswer, getSecurityAnalysis, getPerformanceAnalysis, getStyleAnalysis } from '../services/langchain';
import { ChatStorage } from '../services/chatStorage';
import ChatHistory from './ChatHistory.component';
import ChatInfo from './ChatInfo.component';
import CodeInsertModal from './CodeInsertModal';
import ModeSelector from './ModeSelector';
import QuickPrompts from './QuickPrompts';
import ChatInput from './ChatInput';
import { HiSave, HiPlus } from 'react-icons/hi';
import { MdHistory, MdDelete } from 'react-icons/md';
import { IoCopy, IoCheckmarkDoneSharp } from 'react-icons/io5';
import { GiCrossMark } from 'react-icons/gi';
import { HiPencil, HiCheck, HiX } from 'react-icons/hi';

// Custom hooks
import { useCodeReview } from '../hooks/useCodeReview';
import { useImageHandling } from '../hooks/useImageHandling';
import { useCodeModal } from '../hooks/useCodeModal';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
    const { state, actions } = useCodeReview();
    const [inputMessage, setInputMessage] = useState('');
    const [showChatHistory, setShowChatHistory] = useState(false);
    const [hoveredTooltip, setHoveredTooltip] = useState(null);
    const [toast, setToast] = useState(null);
    const [copiedCodeBlocks, setCopiedCodeBlocks] = useState(new Set());
    const [redirectCountdown, setRedirectCountdown] = useState(10);
    const [showRedirectNotice, setShowRedirectNotice] = useState(false);
    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const navigate = useNavigate();

    // Auth context
    const { isAuthenticated, isLoading } = useAuth();
                    
    // Custom hooks
    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    const imageHandling = useImageHandling(showToast);
    const codeModal = useCodeModal();
            
    // Override image handling functions to check authentication
    const authenticatedImageHandling = {
        ...imageHandling,
        handleImageUpload: useCallback((e) => {
            if (!isAuthenticated) {
                showToast('Please sign in to upload images 🔒', 'error');
                setTimeout(() => navigate('/login'), 1500);
                    return;
                }
            imageHandling.handleImageUpload(e);
        }, [imageHandling.handleImageUpload, isAuthenticated, navigate, showToast]),
        
        triggerImageUpload: useCallback(() => {
            if (!isAuthenticated) {
                showToast('Please sign in to upload images 🔒', 'error');
                setTimeout(() => navigate('/login'), 1500);
                return;
            }
            imageHandling.triggerImageUpload();
        }, [imageHandling.triggerImageUpload, isAuthenticated, navigate, showToast])
    };

    // Authentication redirect timer
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            setShowRedirectNotice(true);
            const timer = setInterval(() => {
                setRedirectCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        navigate('/login');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
            } else {
            setShowRedirectNotice(false);
            setRedirectCountdown(10);
        }
    }, [isAuthenticated, isLoading, navigate]);

    // Memoized AI service function
    const getAIResponse = useCallback(async (message, mode, signal, images = []) => {
        if (images.length > 0) {
            return await getAnswer(message || "Please analyze this code and provide a comprehensive review.", signal, images);
        }

        switch (mode) {
            case 'security':
                return await getSecurityAnalysis(message, signal);
            case 'performance':
                return await getPerformanceAnalysis(message, signal);
            case 'style':
                return await getStyleAnalysis(message, signal);
            default:
                return await getAnswer(message, signal);
        }
    }, []);

    // Handle code block copy with better UX
    const handleCodeBlockCopy = useCallback((codeText, blockId) => {
        navigator.clipboard.writeText(codeText).then(() => {
            setCopiedCodeBlocks(prev => new Set(prev).add(blockId));
            // Remove the checkmark after 2 seconds
            setTimeout(() => {
                setCopiedCodeBlocks(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(blockId);
                    return newSet;
                });
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy code:', err);
        });
    }, []);

    // Format response function - enhanced with smaller code blocks and better copy UX
    const formatResponse = useCallback((text) => {
        if (!text) return text;

        const lines = text.split('\n');
        const formatted = [];
        let currentList = [];
        let listType = null;
        let inCodeBlock = false;
        let codeBlockContent = [];
        let codeBlockLanguage = '';

        const flushList = () => {
            if (currentList.length > 0) {
                const ListComponent = listType === 'numbered' ? 'ol' : 'ul';
                const listClass = listType === 'numbered' 
                    ? "list-decimal list-inside space-y-1 my-2 ml-3 text-xs"
                    : "list-disc list-inside space-y-1 my-2 ml-3 text-xs";

                    formatted.push(
                    <ListComponent key={`list-${formatted.length}`} className={listClass}>
                            {currentList.map((item, idx) => (
                                <li key={idx} className="leading-tight">{item}</li>
                            ))}
                    </ListComponent>
                    );
                currentList = [];
                listType = null;
            }
        };

        const flushCodeBlock = () => {
            if (codeBlockContent.length > 0) {
                const codeText = codeBlockContent.join('\n');
                // Create stable ID based on content and position, not timestamp
                const blockId = `code-${formatted.length}-${codeText.slice(0, 50).replace(/\s/g, '').substring(0, 20)}`;
                const isCopied = copiedCodeBlocks.has(blockId);
                
                formatted.push(
                    <div key={blockId} className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                        {/* Code block header */}
                        <div className="bg-gray-100 dark:bg-gray-700 px-3 py-2 border-b border-gray-200 dark:border-gray-600 flex items-center justify-between">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-300 uppercase">
                                {codeBlockLanguage || 'Code'}
                            </span>
                            <button
                                onClick={() => handleCodeBlockCopy(codeText, blockId)}
                                className={`text-xs flex items-center gap-1 transition-all duration-200 px-2 py-1 rounded ${
                                    isCopied 
                                        ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20' 
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600'
                                }`}
                                title={isCopied ? "Copied!" : "Copy code"}
                            >
                                {isCopied ? (
                                    <>
                                        <IoCheckmarkDoneSharp className="w-4 h-4" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <IoCopy className="w-4 h-4" />
                                        Copy
                                    </>
                                )}
                            </button>
                        </div>
                        {/* Code content with smaller font */}
                        <pre className="bg-gray-50 dark:bg-gray-800 p-4 overflow-x-auto">
                            <code className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre leading-relaxed">
                                {codeText}
                            </code>
                        </pre>
                    </div>
                );
                codeBlockContent = [];
                codeBlockLanguage = '';
            }
        };

        lines.forEach((line, index) => {
            const trimmedLine = line.trim();
            
            // Handle code block start/end
            if (trimmedLine.startsWith('```')) {
                if (inCodeBlock) {
                    // End of code block
                    inCodeBlock = false;
                    flushCodeBlock();
                } else {
                    // Start of code block
                    flushList(); // Flush any pending list
                    inCodeBlock = true;
                    // Extract language from ```language
                    codeBlockLanguage = trimmedLine.substring(3).trim();
                }
                return;
            }

            // If we're in a code block, collect the content
            if (inCodeBlock) {
                codeBlockContent.push(line); // Keep original line with indentation
                return;
            }
            
            // Skip empty lines but add spacing
            if (!trimmedLine) {
                flushList();
                if (formatted.length > 0) {
                    formatted.push(<div key={`space-${index}`} className="h-2"></div>);
                }
                return;
            }

            // Headers
            if (trimmedLine.startsWith('###')) {
                flushList();
                const headerText = trimmedLine.replace(/^#+\s*/, '');
                formatted.push(
                    <h4 key={index} className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-3 mb-1 border-b border-gray-200 dark:border-gray-600 pb-0.5">
                        {headerText}
                    </h4>
                );
            } else if (trimmedLine.startsWith('##')) {
                flushList();
                const headerText = trimmedLine.replace(/^#+\s*/, '');
                formatted.push(
                    <h3 key={index} className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-3 mb-2 border-b-2 border-gray-300 dark:border-gray-600 pb-1">
                        {headerText}
                    </h3>
                );
            } else if (trimmedLine.startsWith('#')) {
                flushList();
                const headerText = trimmedLine.replace(/^#+\s*/, '');
                formatted.push(
                    <h2 key={index} className="text-base font-bold text-gray-800 dark:text-gray-200 mt-3 mb-2">
                        {headerText}
                    </h2>
                );
            }
            // Numbered lists
            else if (/^\d+\.\s/.test(trimmedLine)) {
                if (listType !== 'numbered') {
                    flushList();
                    listType = 'numbered';
                }
                currentList.push(trimmedLine.replace(/^\d+\.\s*/, ''));
            }
            // Bullet lists
            else if (/^[-*•]\s/.test(trimmedLine)) {
                if (listType !== 'bullet') {
                    flushList();
                    listType = 'bullet';
                }
                currentList.push(trimmedLine.replace(/^[-*•]\s*/, ''));
            }
            // Regular paragraphs
            else {
                flushList();
                
                let processedLine = trimmedLine;
                
                // Bold text
                processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900 dark:text-gray-100">$1</strong>');
                processedLine = processedLine.replace(/__(.*?)__/g, '<strong class="font-semibold text-gray-900 dark:text-gray-100">$1</strong>');
                
                // Italic text
                processedLine = processedLine.replace(/\*(.*?)\*/g, '<em class="italic text-gray-800 dark:text-gray-200">$1</em>');
                processedLine = processedLine.replace(/_(.*?)_/g, '<em class="italic text-gray-800 dark:text-gray-200">$1</em>');
                
                // Inline code snippets
                processedLine = processedLine.replace(/`(.*?)`/g, '<code class="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs font-mono text-red-600 dark:text-red-400">$1</code>');

                formatted.push(
                    <p key={index} className="leading-tight mb-1 text-gray-700 dark:text-gray-300 text-xs" 
                       dangerouslySetInnerHTML={{ __html: processedLine }} />
                );
            }
        });

        // Flush any remaining list or code block
        flushList();
        flushCodeBlock();

        return <div className="space-y-0.5">{formatted}</div>;
    }, [copiedCodeBlocks, handleCodeBlockCopy]);

    // Group messages into pairs - optimized memoization
    const groupMessagesToPairs = useMemo(() => {
        const pairs = [];
        const singleMessages = [];
        
        for (let i = 0; i < state.messages.length; i++) {
            const currentMessage = state.messages[i];
            
            if (currentMessage.id === 1) {
                singleMessages.push(currentMessage);
                continue;
            }
            
            if (currentMessage.type === 'user') {
                const nextMessage = state.messages[i + 1];
                if (nextMessage && nextMessage.type === 'ai') {
                    pairs.push({
                        id: `pair-${currentMessage.id}`,
                        userMessage: currentMessage,
                        aiMessage: nextMessage
                    });
                    i++; // Skip the AI message
                } else {
                    singleMessages.push(currentMessage);
                }
            } else {
                singleMessages.push(currentMessage);
            }
        }
        
        return { pairs, singleMessages };
    }, [state.messages]);

    // Auto-scroll to bottom when new messages are added - fixed dependencies
    useEffect(() => {
        const scrollToBottom = () => {
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'end'
                });
            }
        };

        // Small delay to ensure DOM is updated
        const timeoutId = setTimeout(scrollToBottom, 100);
        
        return () => clearTimeout(timeoutId);
    }, [state.messages.length]); // Only depend on message count, not full messages array

    // Main submit handler
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        
        // Check authentication first
        if (!isAuthenticated) {
            showToast('Please sign in to start using BugSy 🔒', 'error');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }
        
        if ((!inputMessage.trim() && authenticatedImageHandling.selectedImages.length === 0) || state.isLoading) return;

        // Create new AbortController
        const controller = new AbortController();
        actions.setAbortController(controller);

        // Add user message
        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: inputMessage,
            images: authenticatedImageHandling.selectedImages,
            timestamp: new Date()
        };

        actions.addMessage(userMessage);
        actions.setLoading(true);
        
        const currentInputMessage = inputMessage;
        const currentImages = [...authenticatedImageHandling.selectedImages];
        
        setInputMessage('');
        authenticatedImageHandling.clearImages();

        try {
            const response = await getAIResponse(currentInputMessage, state.activeMode, controller.signal, currentImages);

            if (!controller.signal.aborted) {
                const aiMessage = {
                    id: Date.now() + 1,
                    type: 'ai',
                    content: response,
                    timestamp: new Date()
                };
                actions.addMessage(aiMessage);
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Request was aborted');
                const cancelledMessage = {
                    id: Date.now() + 1,
                    type: 'ai',
                    content: '⚠️ Response generation was stopped.',
                    timestamp: new Date()
                };
                actions.addMessage(cancelledMessage);
            } else {
                console.error('Error getting AI response:', error);
                const errorMessage = {
                    id: Date.now() + 1,
                    type: 'ai',
                    content: 'Sorry, I encountered an error. Please try again.',
                    timestamp: new Date()
                };
                actions.addMessage(errorMessage);
            }
        } finally {
            actions.setLoading(false);
            actions.setAbortController(null);
        }
    }, [inputMessage, authenticatedImageHandling, state.isLoading, state.activeMode, actions, getAIResponse, isAuthenticated, navigate, showToast]);

    // Other handlers remain the same but with stable references
    const stopGeneration = useCallback(() => {
        if (state.abortController) {
            state.abortController.abort();
            actions.setAbortController(null);
            actions.setLoading(false);
        }
    }, [state.abortController, actions]);

    const clearChat = useCallback(() => {
        actions.clearChat();
        authenticatedImageHandling.clearImages();
        ChatStorage.clearCurrentChat();
    }, [actions, authenticatedImageHandling]);

    const saveCurrentConversation = useCallback(() => {
        if (!isAuthenticated) {
            showToast('Please sign in to save conversations 🔒', 'error');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }
        
        if (state.messages.length > 1) {
            ChatStorage.saveChat(state.messages, state.activeMode, state.currentChatId);
            actions.setUnsavedChanges(false);
            actions.setCurrentChatId(Date.now());
            showToast('Conversation saved! 💾', 'success');
        }
    }, [state.messages, state.activeMode, state.currentChatId, actions, showToast, isAuthenticated, navigate]);

    const loadChatHistory = useCallback((chat) => {
        actions.setMessages(chat.messages);
        actions.setMode(chat.mode);
        actions.setCurrentChatId(chat.id);
        actions.setUnsavedChanges(false);
    }, [actions]);

    const startNewConversation = useCallback(() => {
        clearChat();
        setShowChatHistory(false);
    }, [clearChat]);

    const handleQuickPrompt = useCallback((mode, text) => {
        if (!isAuthenticated) {
            showToast('Please sign in to use quick prompts 🔒', 'error');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }
        actions.setMode(mode);
        setInputMessage(text);
    }, [actions, isAuthenticated, navigate, showToast]);

    const handleCodeInsert = useCallback((codeMessage) => {
        if (!isAuthenticated) {
            showToast('Please sign in to insert code snippets 🔒', 'error');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }
        setInputMessage(codeMessage);
    }, [isAuthenticated, navigate, showToast]);

    const handleCopyMessage = useCallback(async (content, messageId) => {
        try {
            await navigator.clipboard.writeText(content);
            actions.setCopiedMessage(messageId);
            setTimeout(() => actions.setCopiedMessage(null), 1500);
        } catch (error) {
            console.error('Failed to copy text:', error);
        }
    }, [actions]);

    const handleEditMessage = useCallback((messageId, content) => {
        actions.setEditingMessage(messageId, content);
    }, [actions]);

    const handleSaveEdit = useCallback(async () => {
        if (!state.editingText.trim()) return;

        actions.updateMessage(state.editingMessageId, { content: state.editingText.trim() });

        const editedIndex = state.messages.findIndex(msg => msg.id === state.editingMessageId);
        const messagesUpToEdit = state.messages.slice(0, editedIndex + 1);
        
        actions.setMessages(messagesUpToEdit);
        actions.setEditingMessage(null, '');
        actions.setLoading(true);

        const controller = new AbortController();
        actions.setAbortController(controller);

        try {
            const originalMessage = state.messages.find(msg => msg.id === state.editingMessageId);
            const messageImages = originalMessage?.images || [];
            
            const aiResponse = await getAIResponse(state.editingText.trim(), state.activeMode, controller.signal, messageImages);

            if (!controller.signal.aborted) {
                const newAiMessage = {
                    id: Date.now(),
                    type: 'ai',
                    content: aiResponse,
                    timestamp: new Date()
                };
                actions.addMessage(newAiMessage);
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Edit request was aborted');
            } else {
                console.error('Error getting AI response:', error);
                const errorMessage = {
                    id: Date.now(),
                    type: 'ai',
                    content: 'Sorry, I encountered an error. Please try again.',
                    timestamp: new Date()
                };
                actions.addMessage(errorMessage);
            }
        } finally {
            actions.setLoading(false);
            actions.setAbortController(null);
        }
    }, [state.editingText, state.editingMessageId, state.messages, state.activeMode, actions, getAIResponse]);

    const handleCancelEdit = useCallback(() => {
        actions.setEditingMessage(null, '');
    }, [actions]);

    const confirmDeleteMessage = useCallback(() => {
        if (state.deleteConfirmation) {
            actions.deleteMessagePair(state.deleteConfirmation);
            showToast('Message pair deleted successfully', 'success');
        }
    }, [state.deleteConfirmation, actions, showToast]);

    const cancelDeleteMessage = useCallback(() => {
        actions.setDeleteConfirmation(null);
    }, [actions]);

    // Effects - optimized to prevent unnecessary re-renders
    useEffect(() => {
        const savedChat = ChatStorage.loadCurrentChat();
        if (savedChat && savedChat.messages.length > 1) {
            actions.setMessages(savedChat.messages);
            actions.setMode(savedChat.mode || 'general');
            actions.setUnsavedChanges(false);
        }
    }, []); // Empty dependency array - only run once

    useEffect(() => {
        if (state.messages.length > 1) {
            ChatStorage.saveCurrentChat(state.messages, state.activeMode);
        }
    }, [state.messages.length, state.activeMode]); // Only track length and mode changes

    useEffect(() => {
        return () => {
            if (state.abortController) {
                state.abortController.abort();
            }
        };
    }, [state.abortController]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (state.selectedPairForDeletion && !event.target.closest('[data-pair-wrapper]')) {
                actions.setSelectedPairForDeletion(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [state.selectedPairForDeletion, actions]);

    return (
        <div className="w-full px-2 pt-12 pb-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-700 min-h-full transition-all duration-500 relative">
            
            {/* Authentication Timer Widget */}
            {showRedirectNotice && (
                <div className="fixed top-20 right-4 z-50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/30 p-3 animate-fade-slide-up">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-lg">🔒</span>
                        <div className="text-gray-700 dark:text-gray-300">
                            <div className="font-medium">Sign in required</div>
                            <div className="text-[10px] text-gray-500 dark:text-gray-400">
                                Redirecting in {redirectCountdown}s
                </div>
                        </div>
                        <button
                            onClick={() => navigate('/login')}
                            className="ml-1 px-2 py-1 bg-gradient-to-r from-purple-500 to-blue-600 text-white text-[10px] rounded hover:from-purple-600 hover:to-blue-700 transition-all duration-300 font-medium shadow-sm shadow-purple-500/25 hover:shadow-md hover:shadow-purple-500/30"
                        >
                            Sign In
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="text-center mb-4">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-3 transition-all duration-300 leading-tight py-2">
                    BugSy
                </h1>
                <p className="text-xs text-gray-600 dark:text-gray-300 font-sm transition-colors duration-300">
                    Your AI-powered code review companion 🔍
                </p>
            </div>

            {/* Mode Selector and Chat Management */}
            <ModeSelector 
                activeMode={state.activeMode} 
                onModeChange={actions.setMode} 
            />

                    {/* Chat Management Buttons */}
            <div className="w-[80vw] max-w-none mx-auto mb-4 flex justify-center items-center gap-1">
                    <div className="relative">
                        <button
                        onClick={() => {
                            if (!isAuthenticated) {
                                showToast('Please sign in to view chat history 🔒', 'error');
                                setTimeout(() => navigate('/login'), 1500);
                                return;
                            }
                            setShowChatHistory(true);
                        }}
                            onMouseEnter={() => setHoveredTooltip('history')}
                            onMouseLeave={() => setHoveredTooltip(null)}
                            className="p-1.5 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-white/90 dark:hover:bg-gray-700/90 transition-all duration-300 shadow-sm"
                        >
                            <MdHistory className="w-4 h-4" />
                        </button>
                        {hoveredTooltip === 'history' && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg shadow-lg border border-gray-700 dark:border-gray-300 whitespace-nowrap animate-fade-slide-up">
                                View conversation history
                            </div>
                        )}
                    </div>
                
                    <div className="relative">
                        <button
                            onClick={saveCurrentConversation}
                        disabled={state.messages.length <= 1 || !state.hasUnsavedChanges}
                            onMouseEnter={() => setHoveredTooltip('save')}
                            onMouseLeave={() => setHoveredTooltip(null)}
                            className="p-1.5 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 text-green-600 dark:text-green-400 rounded-lg hover:bg-white/90 dark:hover:bg-gray-700/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm"
                        >
                            <HiSave className="w-4 h-4" />
                        </button>
                    {hoveredTooltip === 'save' && state.messages.length > 1 && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg shadow-lg border border-gray-700 dark:border-gray-300 whitespace-nowrap animate-fade-slide-up">
                            {state.hasUnsavedChanges ? 'Save current conversation' : 'No changes to save'}
                            </div>
                        )}
                    </div>
                
                    <div className="relative">
                        <button
                            onClick={startNewConversation}
                            onMouseEnter={() => setHoveredTooltip('new')}
                            onMouseLeave={() => setHoveredTooltip(null)}
                            className="p-1.5 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-white/90 dark:hover:bg-gray-700/90 transition-all duration-300 shadow-sm"
                        >
                            <HiPlus className="w-4 h-4" />
                        </button>
                        {hoveredTooltip === 'new' && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg shadow-lg border border-gray-700 dark:border-gray-300 whitespace-nowrap animate-fade-slide-up">
                                Start a new conversation
                            </div>
                        )}
                </div>
            </div>

            {/* Chat Container */}
            <div className="chat-container w-[80vw] max-w-none mx-auto h-[80vh] bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/30 transition-all duration-500 overflow-hidden flex flex-col">
                {/* Chat Messages */}
                <div className="relative flex-1 overflow-hidden">
                    <div ref={scrollContainerRef} className="h-full overflow-y-auto px-2 md:px-3 lg:px-4 py-2 space-y-2 bg-gradient-to-b from-transparent to-gray-50/30 dark:to-gray-800/30 transition-all duration-500 scroll-smooth">
                        {(() => {
                            const { pairs, singleMessages } = groupMessagesToPairs;
                            
                            return (
                                <>
                                    {/* Render single messages */}
                                    {singleMessages.map((message) => (
                                        <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`${message.type === 'user' ? 'max-w-[250px] lg:max-w-[350px]' : 'max-w-[500px] lg:max-w-[700px]'} px-2 py-1.5 rounded-xl shadow-sm transition-all duration-300 hover:shadow-md relative group ${message.type === 'user' ? 'bg-gradient-to-r from-blue-200 to-purple-300 text-gray-800 shadow-blue-200/25 hover:shadow-blue-300/35' : 'bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-800 dark:text-gray-200 border border-gray-200/50 dark:border-gray-600/50 shadow-gray-500/10 hover:shadow-gray-500/20'}`}>
                                                {message.type === 'ai' ? (
                                                    <div className="formatted-content">
                                                        {formatResponse(message.content)}
                                                    </div>
                                                ) : (
                                                    <p className="whitespace-pre-wrap leading-tight text-xs">{message.content}</p>
                                                )}
                                                <span className="text-[10px] opacity-60 mt-1 block font-medium">
                                                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Render message pairs */}
                                    {pairs.map((pair) => (
                                        <div key={pair.id} className="relative group">
                                            <div 
                                                data-pair-wrapper
                                                className={`relative border rounded-2xl p-4 transition-all duration-300 cursor-pointer ${state.selectedPairForDeletion === pair.id ? 'border-blue-300/50 dark:border-blue-500/50 bg-blue-50/20 dark:bg-blue-900/10 shadow-lg shadow-blue-200/20 dark:shadow-blue-800/20' : 'border-transparent hover:border-blue-200/30 dark:hover:border-blue-600/30 hover:bg-blue-50/10 dark:hover:bg-blue-900/5'}`}
                                                onClick={(e) => {
                                                    const isInteractiveElement = e.target.closest('button, input, textarea, a');
                                                    if (!isInteractiveElement) {
                                                        actions.setSelectedPairForDeletion(
                                                            state.selectedPairForDeletion === pair.id ? null : pair.id
                                                        );
                                                    }
                                                }}
                                            >
                                                {/* Cross icon */}
                                                {state.selectedPairForDeletion === pair.id && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            actions.setDeleteConfirmation(pair.userMessage.id);
                                                            actions.setSelectedPairForDeletion(null);
                                                        }}
                                                        className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-all duration-200 flex items-center justify-center shadow-lg z-10"
                                                        title="Delete message pair"
                                                    >
                                                        <GiCrossMark className="w-3 h-3" />
                                                    </button>
                                                )}

                                                {/* User Message */}
                                                <div className="flex justify-end mb-3">
                                                    <div className="max-w-[250px] lg:max-w-[350px] px-2 py-1.5 pr-6 rounded-xl shadow-sm transition-all duration-300 hover:shadow-md relative group bg-gradient-to-r from-blue-200 to-purple-300 text-gray-800 shadow-blue-200/25 hover:shadow-blue-300/35">
                                                        {/* Edit button */}
                                                        <button
                                                            onClick={() => handleEditMessage(pair.userMessage.id, pair.userMessage.content)}
                                                            className="absolute top-1 right-1 w-4 h-4 bg-blue-600/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center hover:bg-blue-700/90"
                                                            title="Edit message"
                                                        >
                                                            <HiPencil className="w-2 h-2" />
                                                        </button>

                                                        {/* Message content or edit input */}
                                                        {state.editingMessageId === pair.userMessage.id ? (
                                                            <div className="space-y-1">
                                                                <textarea
                                                                    value={state.editingText}
                                                                    onChange={(e) => actions.setEditingMessage(state.editingMessageId, e.target.value)}
                                                                    className="w-full p-1.5 border border-gray-300 rounded resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white text-gray-800 text-xs"
                                                                    rows={2}
                                                                    autoFocus
                                                                />
                                                                <div className="flex gap-0.5 justify-end">
                                                                    <button
                                                                        onClick={handleCancelEdit}
                                                                        className="px-1.5 py-0.5 bg-gray-500 text-white rounded text-[10px] flex items-center gap-0.5"
                                                                    >
                                                                        <HiX className="w-1.5 h-1.5" />
                                                                        Cancel
                                                                    </button>
                                                                    <button
                                                                        onClick={handleSaveEdit}
                                                                        className="px-1.5 py-0.5 bg-blue-500 text-white rounded text-[10px] flex items-center gap-0.5"
                                                                    >
                                                                        <HiCheck className="w-1.5 h-1.5" />
                                                                        Save
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                {/* Display images */}
                                                                {pair.userMessage.images && pair.userMessage.images.length > 0 && (
                                                                    <div className="mb-2 space-y-1">
                                                                        {pair.userMessage.images.map((image) => (
                                                                            <div key={image.id} className="relative inline-block group">
                                                                                <img 
                                                                                    src={image.preview} 
                                                                                    alt="Uploaded code"
                                                                                    className="max-w-full h-auto max-h-32 rounded-lg shadow-sm"
                                                                                />
                                                                                {image.isCompressed && (
                                                                                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center">
                                                                                        <div className="text-white text-center text-[10px] px-2">
                                                                                            <div className="font-semibold">Compressed</div>
                                                                                            <div>{image.originalSize}KB → {image.compressedSize}KB</div>
                                                                                            <div className="text-green-300">{image.compressionRatio}% smaller</div>
                                                                                        </div>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                                
                                                                <p className="whitespace-pre-wrap leading-tight text-xs">{pair.userMessage.content}</p>
                                                                <span className="text-[10px] opacity-60 mt-1 block font-medium">
                                                                    {new Date(pair.userMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* AI Response */}
                                                <div className="flex justify-start">
                                                    <div className="max-w-[500px] lg:max-w-[700px] px-2 py-1.5 pr-6 rounded-xl shadow-sm transition-all duration-300 hover:shadow-md relative group bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-800 dark:text-gray-200 border border-gray-200/50 dark:border-gray-600/50 shadow-gray-500/10 hover:shadow-gray-500/20">
                                                        {/* Copy button */}
                                                        <button
                                                            onClick={() => handleCopyMessage(pair.aiMessage.content, pair.aiMessage.id)}
                                                            className="absolute top-1 right-1 w-4 h-4 bg-green-600/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center hover:bg-green-700/90"
                                                            title="Copy message"
                                                        >
                                                            <IoCopy className="w-2 h-2" />
                                                        </button>

                                                        {/* Copy feedback */}
                                                        {state.copiedMessageId === pair.aiMessage.id && (
                                                            <div className="absolute top-6 right-1 bg-green-500 text-white w-3 h-3 rounded-full flex items-center justify-center text-[6px] font-bold">
                                                                ✓
                                                            </div>
                                                        )}

                                                        <div className="formatted-content">
                                                            {formatResponse(pair.aiMessage.content)}
                                                        </div>
                                                        <span className="text-[10px] opacity-60 mt-1 block font-medium">
                                                            {new Date(pair.aiMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                        
                                    {/* Loading Indicator - Thinking Message */}
                                    {state.isLoading && (
                            <div className="flex justify-start">
                                            <div className="max-w-[500px] lg:max-w-[700px] px-3 py-2 rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 dark:from-purple-400/20 dark:to-blue-400/20 backdrop-blur-sm border border-purple-200/30 dark:border-purple-600/30 shadow-sm">
                                    <div className="flex items-center space-x-2">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                            <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                        </div>
                                                    <span className="text-xs text-gray-600 dark:text-gray-300 font-normal">Thinking...</span>
                                                    {state.abortController && (
                                        <button
                                                            type="button"
                                            onClick={stopGeneration}
                                            className="ml-2 px-2 py-0.5 bg-red-500 hover:bg-red-600 text-white text-[10px] rounded transition-colors duration-200 flex items-center gap-0.5"
                                            title="Stop generation"
                                        >
                                                            <HiX className="w-2 h-2" />
                                            Stop
                                        </button>
                                                    )}
                                    </div>
                                </div>
                            </div>
                        )}
                                </>
                            );
                        })()}
                        
                        {/* Invisible div for auto-scroll */}
                        <div ref={messagesEndRef} className="h-1" />
                    </div>
                    
                    {/* Top Fade Overlay */}
                    {state.messages.length > 1 && (
                        <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-white/90 dark:from-gray-900/90 via-white/60 dark:via-gray-900/60 to-transparent pointer-events-none z-10"></div>
                    )}
                </div>

                {/* Quick Prompts */}
                <QuickPrompts 
                    activeMode={state.activeMode}
                    onPromptSelect={handleQuickPrompt}
                    onImageUpload={authenticatedImageHandling.triggerImageUpload}
                    onCodeInsert={codeModal.openCodeModal}
                />

                {/* Chat Input */}
                <ChatInput
                    inputMessage={inputMessage}
                    setInputMessage={setInputMessage}
                    onSubmit={handleSubmit}
                    isLoading={state.isLoading}
                    activeMode={state.activeMode}
                    selectedImages={authenticatedImageHandling.selectedImages}
                    onRemoveImage={authenticatedImageHandling.removeImage}
                    onImageUpload={authenticatedImageHandling.handleImageUpload}
                    onCodeInsert={codeModal.openCodeModal}
                    triggerImageUpload={authenticatedImageHandling.triggerImageUpload}
                    fileInputRef={authenticatedImageHandling.fileInputRef}
                    isCompressingImages={authenticatedImageHandling.isCompressingImages}
                    onClearChat={clearChat}
                    abortController={state.abortController}
                />
            </div>

            {/* API Key Notice */}
            {(!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') && (
                <div className="w-[80vw] max-w-none mx-auto mt-4 p-4 bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 rounded-lg transition-colors duration-300">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        <strong>Note:</strong> To use the AI code review features, you need to add your Google Gemini API key to the <code className="bg-yellow-200 dark:bg-yellow-800 px-1 py-0.5 rounded">.env.local</code> file. 
                        Replace <code className="bg-yellow-200 dark:bg-yellow-800 px-1 py-0.5 rounded">YOUR_GEMINI_API_KEY_HERE</code> with your actual API key from{' '}
                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-600 dark:hover:text-yellow-300 transition-colors">
                            Google AI Studio
                        </a>.
                    </p>
                </div>
            )}

            {/* Success Notice */}
            {import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE' && (
                <div className="w-[80vw] max-w-none mx-auto mt-2 p-2 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-emerald-300 rounded-lg transition-colors duration-300">
                                         <p className="text-[10px] text-green-800 dark:text-green-200">
                        <strong>✅ Ready for Code Review!</strong> Your Google Gemini API key is configured and ready. Upload code, ask questions, or request security analysis!
                    </p>
                </div>
            )}

            {/* Toast Notification */}
            {toast && (
                <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg border animate-fade-slide-up ${
                    toast.type === 'success' 
                        ? 'bg-green-100 dark:bg-green-900 border-green-400 dark:border-green-600 text-green-800 dark:text-green-200'
                        : toast.type === 'info'
                        ? 'bg-blue-100 dark:bg-blue-900 border-blue-400 dark:border-blue-600 text-blue-800 dark:text-blue-200'
                        : 'bg-red-100 dark:bg-red-900 border-red-400 dark:border-red-600 text-red-800 dark:text-red-200'
                }`}>
                    <div className="flex items-center gap-2">
                        {toast.type === 'success' ? (
                            <span className="text-green-500">✅</span>
                        ) : toast.type === 'info' ? (
                            <span className="text-blue-500">ℹ️</span>
                        ) : (
                            <span className="text-red-500">❌</span>
                        )}
                        <span className="text-sm font-medium">{toast.message}</span>
                    </div>
                </div>
            )}

            {/* Chat History Modal */}
            <ChatHistory
                isOpen={showChatHistory}
                onClose={() => setShowChatHistory(false)}
                onLoadChat={loadChatHistory}
                currentChatId={state.currentChatId}
            />

            {/* Delete Confirmation Modal */}
            {state.deleteConfirmation && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mx-4 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700 animate-modal-fade-up">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                                <MdDelete className="w-5 h-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Delete Message Pair</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">This action cannot be undone</p>
                            </div>
                        </div>
                        
                        <p className="text-gray-700 dark:text-gray-300 mb-6 text-sm">
                            Are you sure you want to delete this message and its AI response? This will permanently remove both messages from the conversation.
                        </p>
                        
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={cancelDeleteMessage}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200 text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteMessage}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Code Insert Modal */}
            <CodeInsertModal
                isOpen={codeModal.showCodeModal}
                onClose={codeModal.closeCodeModal}
                onInsert={handleCodeInsert}
                showToast={showToast}
                initialDescription={codeModal.initialModalData.description}
                initialLanguage={codeModal.initialModalData.language}
            />

            {/* Chat Info Widget */}
            <ChatInfo messages={state.messages} showToast={showToast} />
        </div>
    );
};

export default Home;