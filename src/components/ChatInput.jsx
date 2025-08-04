import React from 'react';
import { HiPhotograph } from 'react-icons/hi';
import { MdCode, MdDelete } from 'react-icons/md';

const ChatInput = ({
  inputMessage,
  setInputMessage,
  onSubmit,
  isLoading,
  activeMode,
  selectedImages,
  onRemoveImage,
  onImageUpload,
  onCodeInsert,
  triggerImageUpload,
  fileInputRef,
  isCompressingImages,
  onClearChat,
  abortController
}) => {
  const getPlaceholder = () => {
    if (selectedImages.length > 0) {
      return "Describe what you want me to review in this code... ⏎";
    }
    
    switch (activeMode) {
      case 'security':
        return "Paste code for security analysis (e.g., auth functions, SQL queries)... ⏎";
      case 'performance':
        return "Share code for performance review (e.g., algorithms, database queries)... ⏎";
      case 'style':
        return "Paste code for style and best practices review... ⏎";
      default:
        return "Ask me anything about code review or programming... ⏎";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex-shrink-0 px-2 md:px-3 lg:px-4 py-2 border-t border-white/20 dark:border-gray-700/30 bg-gradient-to-r from-gray-50/50 to-blue-50/50 dark:from-gray-800/50 dark:to-gray-700/50 backdrop-blur-sm">
      {/* Image Previews */}
      {selectedImages.length > 0 && (
        <div className="mb-4 p-4 bg-white/60 dark:bg-gray-800/60 rounded-2xl border border-gray-200/50 dark:border-gray-600/50">
          <div className="flex flex-wrap gap-3">
            {selectedImages.map((image) => (
              <div key={image.id} className="relative">
                <img 
                  src={image.preview} 
                  alt="Preview"
                  className="w-20 h-20 object-cover rounded-xl shadow-md"
                />
                <button
                  type="button"
                  onClick={() => onRemoveImage(image.id)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  <MdDelete className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex space-x-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="chat-input w-full px-2 py-1.5 pr-20 border border-gray-200/50 dark:border-gray-600/50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 rounded focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-300/50 transition-all duration-300 shadow-sm text-xs"
            disabled={isLoading}
          />
          
          {/* Image Upload Button */}
          <button
            type="button"
            onClick={triggerImageUpload}
            className="absolute right-12 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 dark:text-gray-500 hover:text-purple-500 dark:hover:text-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            title={isCompressingImages ? "Compressing images..." : "Upload image"}
            disabled={isLoading || isCompressingImages}
          >
            <HiPhotograph className="w-5 h-5" />
          </button>
          
          {/* Code Insert Button */}
          <button
            type="button"
            onClick={onCodeInsert}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 dark:text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            title="Insert code snippet"
            disabled={isLoading || isCompressingImages}
          >
            <MdCode className="w-5 h-5" />
          </button>
          
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={onImageUpload}
            className="hidden"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || isCompressingImages || (!inputMessage.trim() && selectedImages.length === 0)}
          className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded hover:from-purple-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-medium shadow-sm shadow-purple-500/25 hover:shadow-md hover:shadow-purple-500/30 text-xs"
        >
          {isCompressingImages ? (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Compressing</span>
            </div>
          ) : isLoading ? (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Analyzing</span>
            </div>
          ) : (
            <span className="flex items-center gap-1">
              {selectedImages.length > 0 ? (
                <>
                  <HiPhotograph className="w-3 h-3" />
                  Analyze
                </>
              ) : (
                <>Send ✨</>
              )}
            </span>
          )}
        </button>

        {/* Clear Chat Button */}
        <button
          type="button"
          onClick={onClearChat}
          className="px-2 py-1.5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-700 dark:text-gray-300 rounded hover:bg-white dark:hover:bg-gray-700 transition-all duration-300 font-medium border border-gray-200/50 dark:border-gray-600/50 shadow-sm hover:shadow-md text-xs"
          title="Clear chat"
        >
          <MdDelete className="w-3 h-3"/>
        </button>
      </div>
    </form>
  );
};

export default ChatInput; 