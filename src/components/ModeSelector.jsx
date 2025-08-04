import React from 'react';

const ModeSelector = ({ activeMode, onModeChange }) => {
  const modes = [
    {
      id: 'general',
      label: '💬 General Review',
      title: 'General code review and programming questions'
    },
    {
      id: 'security',
      label: '🔒 Security Scan',
      title: 'Security vulnerability detection and analysis'
    },
    {
      id: 'performance',
      label: '⚡ Performance',
      title: 'Performance bottleneck identification and optimization'
    },
    {
      id: 'style',
      label: '📐 Style Guide',
      title: 'Style guide enforcement and code formatting'
    }
  ];

  const getModeDescription = (mode) => {
    switch (mode) {
      case 'security':
        return '🔒 Upload code or paste snippets for security vulnerability analysis';
      case 'performance':
        return '⚡ Get performance optimization suggestions and bottleneck identification';
      case 'style':
        return '📐 Check code formatting, best practices, and style guide compliance';
      default:
        return '💬 Ask about code review, best practices, or programming questions';
    }
  };

  return (
    <div className="w-[80vw] max-w-none mx-auto mb-4">
      <div className="flex flex-wrap justify-center items-center gap-1 mb-3">
        {/* Chat Mode Buttons */}
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all duration-300 border ${
              activeMode === mode.id
                ? 'bg-slate-900 text-white border-slate-700 shadow-lg shadow-slate-900/25'
                : 'bg-slate-700/50 text-gray-200 border-slate-500/50 hover:bg-slate-600 hover:text-white hover:border-slate-500 opacity-75 hover:opacity-100'
            }`}
            title={mode.title}
          >
            {mode.label}
          </button>
        ))}
      </div>
      
      {/* Mode Instructions */}
      <div className="text-center bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-lg p-2 border border-gray-200/50 dark:border-gray-600/50 max-w-2xl mx-auto">
        <p className="text-xs text-gray-700 dark:text-gray-300 font-medium">
          {getModeDescription(activeMode)}
        </p>
      </div>
    </div>
  );
};

export default ModeSelector; 