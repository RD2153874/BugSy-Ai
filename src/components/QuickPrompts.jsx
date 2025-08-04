import React from 'react';

const QuickPrompts = ({ activeMode, onPromptSelect, onImageUpload, onCodeInsert }) => {
  // Mode-specific quick prompts
  const promptsByMode = {
    general: [
      { 
        text: "Review this function", 
        description: "Please review this code and provide general feedback",
        language: "javascript"
      },
      { 
        text: "Explain this algorithm", 
        description: "Explain how this algorithm works and suggest improvements",
        language: "python"
      },
      { 
        text: "Code documentation", 
        description: "Help me add proper documentation to this code",
        language: "typescript"
      },
      { 
        text: "Refactor suggestions", 
        description: "Suggest refactoring opportunities for this code",
        language: "java"
      }
    ],
    security: [
      { 
        text: "SQL injection check", 
        description: "Check this code for SQL injection vulnerabilities",
        language: "sql"
      },
      { 
        text: "Input validation", 
        description: "Review input validation and sanitization in this code",
        language: "javascript"
      },
      { 
        text: "Authentication flaws", 
        description: "Analyze this authentication code for security issues",
        language: "python"
      },
      { 
        text: "XSS vulnerabilities", 
        description: "Check this frontend code for XSS vulnerabilities",
        language: "html"
      },
      { 
        text: "Crypto implementation", 
        description: "Review this cryptographic implementation for security",
        language: "java"
      }
    ],
    performance: [
      { 
        text: "Database query optimization", 
        description: "Optimize this database query for better performance",
        language: "sql"
      },
      { 
        text: "Algorithm complexity", 
        description: "Analyze time/space complexity and suggest optimizations",
        language: "python"
      },
      { 
        text: "Memory usage analysis", 
        description: "Review memory usage and suggest optimizations",
        language: "cpp"
      },
      { 
        text: "Frontend performance", 
        description: "Optimize this frontend code for better performance",
        language: "javascript"
      },
      { 
        text: "CSS performance", 
        description: "Review CSS for performance bottlenecks",
        language: "css"
      }
    ],
    style: [
      { 
        text: "Coding standards", 
        description: "Check if this code follows coding standards and best practices",
        language: "javascript"
      },
      { 
        text: "Clean code principles", 
        description: "Review this code against clean code principles",
        language: "python"
      },
      { 
        text: "Design patterns", 
        description: "Suggest appropriate design patterns for this code",
        language: "java"
      },
      { 
        text: "React best practices", 
        description: "Review this React component for best practices",
        language: "jsx"
      },
      { 
        text: "Code readability", 
        description: "Improve code readability and maintainability",
        language: "typescript"
      }
    ]
  };

  // Universal prompts (available in all modes)
  const universalPrompts = [
    { text: "📸 Upload code screenshot for analysis!", isImagePrompt: true },
    { text: "📝 Insert code snippet for review!", isCodePrompt: true }
  ];

  // Get prompts for current mode
  const currentModePrompts = promptsByMode[activeMode] || promptsByMode.general;
  const allPrompts = [...currentModePrompts, ...universalPrompts];

  const handlePromptClick = (prompt) => {
    if (prompt.isImagePrompt) {
      onImageUpload();
    } else if (prompt.isCodePrompt) {
      onCodeInsert(); // Keep the generic code insert for manual entry
    } else {
      // Open code modal with pre-filled description and language
      onCodeInsert(prompt.description, prompt.language);
    }
  };

  // Get mode-specific styling and icon
  const getModeConfig = (mode) => {
    switch (mode) {
      case 'security':
        return { icon: '🔒', color: 'red', name: 'Security' };
      case 'performance':
        return { icon: '⚡', color: 'yellow', name: 'Performance' };
      case 'style':
        return { icon: '✨', color: 'blue', name: 'Style Guide' };
      default:
        return { icon: '🔍', color: 'purple', name: 'General Review' };
    }
  };

  const modeConfig = getModeConfig(activeMode);

  return (
    <div className="flex-shrink-0 border-t border-white/20 dark:border-gray-700/30 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/20 dark:to-blue-900/20 backdrop-blur-sm transition-all duration-500 group">
      <div className="px-2 md:px-3 lg:px-4 py-1.5 cursor-pointer">
        <div className="text-[10px] text-gray-700 dark:text-gray-300 font-semibold flex items-center justify-between">
          <span className="flex items-center gap-1">
            {modeConfig.icon} {modeConfig.name} Quick Prompts
          </span>
          <span className="text-[9px] opacity-60 group-hover:opacity-100 transition-all duration-300 bg-white/50 dark:bg-gray-800/50 px-2 py-0.5 rounded-full">
            hover to expand
          </span>
        </div>
        
        {/* Expandable prompts on hover */}
        <div className="max-h-0 overflow-hidden group-hover:max-h-32 transition-all duration-500 ease-out">
          <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-white/30 dark:border-gray-600/30">
            {allPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => handlePromptClick(prompt)}
                className={`px-2 py-1 text-[10px] backdrop-blur-sm border rounded-lg hover:scale-105 transition-all duration-300 font-medium shadow-sm ${
                  prompt.isImagePrompt 
                    ? 'bg-purple-100/80 dark:bg-purple-900/80 border-purple-300/50 dark:border-purple-600/50 text-purple-700 dark:text-purple-300 hover:bg-purple-200/80 dark:hover:bg-purple-800/80'
                    : prompt.isCodePrompt
                    ? 'bg-blue-100/80 dark:bg-blue-900/80 border-blue-300/50 dark:border-blue-600/50 text-blue-700 dark:text-blue-300 hover:bg-blue-200/80 dark:hover:bg-blue-800/80'
                    : modeConfig.color === 'red'
                    ? 'bg-red-100/80 dark:bg-red-900/80 border-red-300/50 dark:border-red-600/50 text-red-700 dark:text-red-300 hover:bg-red-200/80 dark:hover:bg-red-800/80'
                    : modeConfig.color === 'yellow'
                    ? 'bg-yellow-100/80 dark:bg-yellow-900/80 border-yellow-300/50 dark:border-yellow-600/50 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200/80 dark:hover:bg-yellow-800/80'
                    : modeConfig.color === 'blue'
                    ? 'bg-blue-100/80 dark:bg-blue-900/80 border-blue-300/50 dark:border-blue-600/50 text-blue-700 dark:text-blue-300 hover:bg-blue-200/80 dark:hover:bg-blue-800/80'
                    : 'bg-purple-100/80 dark:bg-purple-900/80 border-purple-300/50 dark:border-purple-600/50 text-purple-700 dark:text-purple-300 hover:bg-purple-200/80 dark:hover:bg-purple-800/80'
                }`}
              >
                {prompt.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickPrompts; 