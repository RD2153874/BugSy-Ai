import React, { useState } from 'react';
import { HiInformationCircle } from 'react-icons/hi';
import { ChatStorage } from '../services/chatStorage';

const ChatInfo = ({ messages, showToast }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleStorageInfo = () => {
        const storageInfo = ChatStorage.getStorageInfo();
        console.log('Storage Info:', storageInfo);
        if (storageInfo.available) {
            const details = [
                `Total: ${storageInfo.totalSizeKB}KB`,
                `Chats: ${storageInfo.chatCount}`,
                `Current: ${storageInfo.currentChatSize}KB`,
                `Saved: ${storageInfo.savedChatsSize}KB`
            ].join(' | ');
            showToast(`Storage Usage: ${details}`, 'success');
        } else {
            showToast(`Storage Error: ${storageInfo.error}`, 'error');
        }
    };

    const handleConversationInfo = () => {
        // Count images and compression stats
        let imageCount = 0;
        let totalOriginalSize = 0;
        let totalCompressedSize = 0;
        let compressedImages = 0;
        
        messages.forEach(msg => {
            if (msg.images) {
                imageCount += msg.images.length;
                msg.images.forEach(img => {
                    if (img.isCompressed) {
                        compressedImages++;
                        totalOriginalSize += img.originalSize || 0;
                        totalCompressedSize += img.compressedSize || 0;
                    }
                });
            }
        });
        
        const currentSize = JSON.stringify(messages).length;
        const compressionRatio = totalOriginalSize > 0 ? 
            ((totalOriginalSize - totalCompressedSize) / totalOriginalSize * 100).toFixed(1) : 0;
        
        console.log('Current conversation:', {
            messages: messages.length,
            images: imageCount,
            compressedImages,
            originalImageSize: totalOriginalSize,
            compressedImageSize: totalCompressedSize,
            compressionRatio: compressionRatio + '%',
            totalSizeKB: Math.round(currentSize / 1024)
        });
        
        showToast(`${messages.length} msgs, ${imageCount} imgs (${compressedImages} compressed, ${compressionRatio}% saved), ${Math.round(currentSize / 1024)}KB total`, 'success');
    };

    // Don't render in production
    if (!import.meta.env.DEV) return null;

    return (
        <div className="fixed bottom-20 right-4 z-40">
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-3 rounded-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl hover:bg-white dark:hover:bg-gray-700 shadow-lg hover:shadow-blue-500/25 transition-all duration-300 border border-white/20 dark:border-gray-700/30 transform hover:scale-105"
                title="Chat Info (Dev Only)"
            >
                <HiInformationCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>

            {/* Floating Panel */}
            {isOpen && (
                <div className="absolute bottom-16 right-0 w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-xl shadow-xl border border-white/20 dark:border-gray-700/30 p-4 animate-fade-slide-up">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Chat Info</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Debug Buttons */}
                    <div className="space-y-2">
                        <button
                            onClick={handleStorageInfo}
                            className="w-full p-3 bg-yellow-100 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-600 text-yellow-700 dark:text-yellow-300 rounded-lg hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-all duration-300 shadow-sm text-left"
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-lg">🔍</span>
                                <div>
                                    <div className="font-medium text-xs">Storage Info</div>
                                    <div className="text-[10px] opacity-75">Check localStorage usage</div>
                                </div>
                            </div>
                        </button>

                        <button
                            onClick={handleConversationInfo}
                            className="w-full p-3 bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-all duration-300 shadow-sm text-left"
                        >
                            <div className="flex items-center gap-2">
                                <span className="text-lg">📊</span>
                                <div>
                                    <div className="font-medium text-xs">Conversation Size</div>
                                    <div className="text-[10px] opacity-75">Check current chat data</div>
                                </div>
                            </div>
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center">
                            Development tools only
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatInfo; 