import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { HiUser, HiMail, HiCalendar } from 'react-icons/hi';

const UserProfile = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/30">
        <div className="animate-pulse flex items-center space-x-3">
          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/30">
        <div className="text-center text-gray-600 dark:text-gray-400">
          <HiUser className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Not signed in</p>
          <p className="text-xs opacity-75 mt-1">Sign in to sync your code reviews across devices</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20 dark:border-gray-700/30">
      <div className="flex items-center space-x-3 mb-3">
        {user.avatar ? (
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-12 h-12 rounded-full object-cover border-2 border-purple-200 dark:border-purple-700"
          />
        ) : (
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
            <HiUser className="w-6 h-6 text-white" />
          </div>
        )}
        
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">{user.name}</h3>
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <HiMail className="w-3 h-3" />
            <span>{user.email}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
        <div className="flex items-center justify-between">
          <span>Provider:</span>
          <span className="capitalize bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-800 dark:text-gray-200">
            {user.provider}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span>Member since:</span>
          <div className="flex items-center space-x-1">
            <HiCalendar className="w-3 h-3" />
            <span>{formatDate(user.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile; 