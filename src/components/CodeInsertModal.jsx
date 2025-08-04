import React, { useState, useCallback } from 'react';
import { HiX } from 'react-icons/hi';
import { MdCode } from 'react-icons/md';

const languageOptions = [
  'javascript', 'jsx', 'typescript', 'tsx', 'python', 'java', 'csharp', 'cpp', 'c',
  'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'sql', 'html',
  'css', 'json', 'yaml', 'xml', 'markdown', 'bash', 'powershell'
];

const CodeInsertModal = ({ isOpen, onClose, onInsert, showToast, initialDescription = '', initialLanguage = 'javascript' }) => {
  const [codeInput, setCodeInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [codeDescription, setCodeDescription] = useState(initialDescription);

  // Update state when initial values change (when modal opens with new data)
  React.useEffect(() => {
    if (isOpen) {
      setSelectedLanguage(initialLanguage);
      setCodeDescription(initialDescription);
    }
  }, [isOpen, initialLanguage, initialDescription]);

  const handleClose = useCallback(() => {
    setCodeInput('');
    setCodeDescription('');
    setSelectedLanguage('javascript');
    onClose();
  }, [onClose]);

  const handleInsert = useCallback(() => {
    if (!codeInput.trim()) return;
    
    // Create properly formatted markdown code block for the LLM
    const codeBlock = `\`\`\`${selectedLanguage}
${codeInput.trim()}
\`\`\``;
    
    // If there's a description, format it properly
    const messageWithCode = codeDescription.trim() 
      ? `${codeDescription.trim()}\n\n${codeBlock}`
      : `Please review this ${selectedLanguage} code:\n\n${codeBlock}`;
      
    onInsert(messageWithCode);
    showToast('Code snippet inserted!', 'success');
    handleClose();
  }, [codeInput, selectedLanguage, codeDescription, onInsert, showToast, handleClose]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  }, [handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[80vh] shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col"
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <MdCode className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Insert Code Snippet
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <HiX className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* Description Input */}
          <div>
            <label 
              htmlFor="code-description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Description (optional)
            </label>
            <input
              id="code-description"
              type="text"
              value={codeDescription}
              onChange={(e) => setCodeDescription(e.target.value)}
              placeholder="Describe what you want me to review about this code..."
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* Language Selection */}
          <div>
            <label 
              htmlFor="language-select"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Programming Language
            </label>
            <select
              id="language-select"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              {languageOptions.map(lang => (
                <option key={lang} value={lang}>
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Code Input */}
          <div className="flex-1">
            <label 
              htmlFor="code-input"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Code
            </label>
            <textarea
              id="code-input"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Paste your code here..."
              className="w-full h-48 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-mono text-sm resize-none"
              spellCheck={false}
              autoFocus
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleClose}
            className="px-3 py-1.5 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded hover:from-gray-500 hover:to-gray-600 transition-all duration-300 font-medium shadow-sm shadow-gray-400/25 hover:shadow-md hover:shadow-gray-400/30 text-xs"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!codeInput.trim()}
            className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded hover:from-purple-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-medium shadow-sm shadow-purple-500/25 hover:shadow-md hover:shadow-purple-500/30 text-xs flex items-center gap-2"
          >
            <MdCode className="w-3 h-3" />
            Insert Code
          </button>
        </div>
      </div>
    </div>
  );
};

export default CodeInsertModal; 