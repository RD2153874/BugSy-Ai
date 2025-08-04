// Chat Storage Service for Code Review Assistant
// Handles saving and loading chat conversations with AI code reviews

export class ChatStorage {
    static CURRENT_CHAT_KEY = 'code_review_current_chat';
    static CHATS_LIST_KEY = 'code_review_chats_list';
    static MAX_CHATS = 50; // Maximum number of saved conversations

    /**
     * Save current chat session
     * @param {Array} messages - Array of chat messages
     * @param {string} mode - Review mode (security, performance, style, general)
     */
    static saveCurrentChat(messages, mode = 'general') {
        try {
            const chatData = {
                messages,
                mode,
                timestamp: new Date().toISOString(),
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem(this.CURRENT_CHAT_KEY, JSON.stringify(chatData));
            console.log('✅ Current code review session saved');
        } catch (error) {
            console.error('❌ Failed to save current chat:', error);
        }
    }

    // Load current conversation state
    static loadCurrentChat() {
        try {
            const currentChat = localStorage.getItem(this.CURRENT_CHAT_KEY);
            return currentChat ? JSON.parse(currentChat) : null;
        } catch (error) {
            console.error('Error loading current chat:', error);
            return null;
        }
    }

    // Clear current conversation state
    static clearCurrentChat() {
        try {
            localStorage.removeItem(this.CURRENT_CHAT_KEY);
        } catch (error) {
            console.error('Error clearing current chat:', error);
        }
    }

    // Get all saved code review conversations
    static getAllChats() {
        try {
            const chats = localStorage.getItem(this.CHATS_LIST_KEY);
            return chats ? JSON.parse(chats) : [];
        } catch (error) {
            console.error('Error loading code review history:', error);
            return [];
        }
    }

    // Save a code review conversation
    static saveChat(chatData) {
        try {
            console.log('Saving code review conversation:', {
                hasId: !!chatData.id,
                messageCount: chatData.messages?.length,
                mode: chatData.mode
            });
            
            const chats = this.getAllChats();
            const chatId = chatData.id || this.generateChatId();
            
            const conversationToSave = {
                id: chatId,
                title: chatData.title || this.generateChatTitle(chatData.messages),
                messages: chatData.messages,
                mode: chatData.mode || 'general',
                createdAt: chatData.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Check if chat already exists
            const existingIndex = chats.findIndex(chat => chat.id === chatId);
            
            if (existingIndex >= 0) {
                // Update existing conversation
                chats[existingIndex] = conversationToSave;
            } else {
                // Add new conversation
                chats.unshift(conversationToSave); // Add to beginning for recent-first order
            }

            // Keep only last MAX_CHATS conversations
            const limitedChats = chats.slice(0, this.MAX_CHATS);
            
            localStorage.setItem(this.CHATS_LIST_KEY, JSON.stringify(limitedChats));
            console.log('✅ Code review conversation saved successfully');
            return conversationToSave;
        } catch (error) {
            console.error('❌ Failed to save conversation:', error);
            if (error.name === 'QuotaExceededError') {
                console.error('Storage quota exceeded - consider clearing old conversations');
            }
            return null;
        }
    }

    // Load a specific conversation
    static loadChat(chatId) {
        try {
            const chats = this.getAllChats();
            return chats.find(chat => chat.id === chatId) || null;
        } catch (error) {
            console.error('Error loading conversation:', error);
            return null;
        }
    }

    // Delete a conversation
    static deleteChat(chatId) {
        try {
            const chats = this.getAllChats();
            const filteredChats = chats.filter(chat => chat.id !== chatId);
            localStorage.setItem(this.CHATS_LIST_KEY, JSON.stringify(filteredChats));
            return true;
        } catch (error) {
            console.error('Error deleting conversation:', error);
            return false;
        }
    }

    // Generate unique chat ID
    static generateChatId() {
        return `review_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Generate chat title from messages
    static generateChatTitle(messages) {
        if (!messages || messages.length <= 1) {
            return 'New Code Review';
        }

        // Find first user message with meaningful content
        const userMessage = messages.find(msg => 
            msg.type === 'user' && 
            msg.content && 
            msg.content.trim().length > 0
        );

        if (userMessage) {
            let title = userMessage.content.trim();
            
            // Extract code-related keywords for better titles
            if (title.includes('function') || title.includes('class') || title.includes('const') || title.includes('let')) {
                title = title.substring(0, 40) + '...';
            } else {
                title = title.substring(0, 30) + '...';
            }
            
            return title;
        }

        return `Code Review - ${new Date().toLocaleDateString()}`;
    }

    // Export conversations for backup
    static exportChats() {
        try {
            const allChats = this.getAllChats();
            const currentChat = this.loadCurrentChat();
            
            const exportData = {
                chats: allChats,
                currentChat: currentChat,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
            
            return JSON.stringify(exportData, null, 2);
        } catch (error) {
            console.error('Error exporting conversations:', error);
            return null;
        }
    }

    // Import conversations from backup
    static importChats(importData) {
        try {
            const data = typeof importData === 'string' ? JSON.parse(importData) : importData;
            
            if (data.chats && Array.isArray(data.chats)) {
                // Merge with existing chats, avoiding duplicates
                const existingChats = this.getAllChats();
                const existingIds = new Set(existingChats.map(chat => chat.id));
                
                const newChats = data.chats.filter(chat => !existingIds.has(chat.id));
                const mergedChats = [...existingChats, ...newChats];
                
                // Keep only last MAX_CHATS conversations
                const limitedChats = mergedChats.slice(0, this.MAX_CHATS);
                localStorage.setItem(this.CHATS_LIST_KEY, JSON.stringify(limitedChats));
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error importing conversations:', error);
            return false;
        }
    }

    // Get storage usage statistics
    static getStorageStats() {
        try {
            const chatData = localStorage.getItem(this.CHATS_LIST_KEY);
            const currentChatData = localStorage.getItem(this.CURRENT_CHAT_KEY);
            
            return {
                totalChats: this.getAllChats().length,
                storageSize: chatData ? chatData.length : 0,
                currentChatSize: currentChatData ? currentChatData.length : 0,
                lastUpdated: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error getting storage stats:', error);
            return null;
        }
    }

    // Get storage information for ChatInfo component
    static getStorageInfo() {
        try {
            const chats = this.getAllChats();
            const chatData = localStorage.getItem(this.CHATS_LIST_KEY);
            const currentChatData = localStorage.getItem(this.CURRENT_CHAT_KEY);
            
            const totalSize = (chatData ? chatData.length : 0) + (currentChatData ? currentChatData.length : 0);
            const totalSizeKB = Math.round(totalSize / 1024 * 100) / 100; // Round to 2 decimal places
            
            return {
                available: true,
                totalSizeKB: totalSizeKB,
                chatCount: chats.length,
                currentChatSize: currentChatData ? Math.round(currentChatData.length / 1024 * 100) / 100 : 0,
                savedChatsSize: chatData ? Math.round(chatData.length / 1024 * 100) / 100 : 0
            };
        } catch (error) {
            console.error('Error getting storage info:', error);
            return {
                available: false,
                error: error.message || 'Failed to access localStorage'
            };
        }
    }

    // Clean up old conversations
    static cleanup(keepCount = 20) {
        try {
            const chats = this.getAllChats();
            
            if (chats.length > keepCount) {
                const keptChats = chats.slice(0, keepCount);
                localStorage.setItem(this.CHATS_LIST_KEY, JSON.stringify(keptChats));
                console.log(`Cleaned up ${chats.length - keepCount} old conversations`);
                return chats.length - keepCount;
            }
            
            return 0;
        } catch (error) {
            console.error('Error during cleanup:', error);
            return 0;
        }
    }
} 