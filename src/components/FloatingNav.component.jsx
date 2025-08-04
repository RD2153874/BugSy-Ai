import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const FloatingNav = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isChatFocused, setIsChatFocused] = useState(false);
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Show nav when scrolling up, hide when scrolling down
      if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    const handleChatFocus = () => {
      // Check if any input, textarea, or chat-related element is focused
      const activeElement = document.activeElement;
      const isChatElement = activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.closest('.chat-container') ||
        activeElement.closest('.chat-input')
      );
      
      setIsChatFocused(isChatElement);
      if (isChatElement) {
        setIsVisible(false);
      }
    };

    const handleBlur = () => {
      setTimeout(() => {
        const activeElement = document.activeElement;
        const isChatElement = activeElement && (
          activeElement.tagName === 'INPUT' ||
          activeElement.tagName === 'TEXTAREA' ||
          activeElement.closest('.chat-container') ||
          activeElement.closest('.chat-input')
        );
        
        if (!isChatElement) {
          setIsChatFocused(false);
          setIsVisible(true);
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('focusin', handleChatFocus);
    document.addEventListener('focusout', handleBlur);
    document.addEventListener('click', handleChatFocus);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('focusin', handleChatFocus);
      document.removeEventListener('focusout', handleBlur);
      document.removeEventListener('click', handleChatFocus);
    };
  }, [lastScrollY]);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate('/');
    }
  };

  // Don't show nav if chat is focused
  if (isChatFocused) {
    return null;
  }

      return (
        <nav className={`fixed top-3 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${
            isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
        }`}>
            <div className="bg-black rounded-full px-4 py-2 border border-gray-800 shadow-md">
                <div className="flex items-center gap-4">
          <Link 
            className="text-white text-xs font-medium hover:text-gray-300 transition-colors duration-200"
            to='/'
          >
            Home
          </Link>
          <Link 
            className="text-white text-xs font-medium hover:text-gray-300 transition-colors duration-200"
            to='/chats-history'
          >
            History
          </Link>
          <Link 
            className="text-white text-xs font-medium hover:text-gray-300 transition-colors duration-200"
            to='/contact'
          >
            Contact
          </Link>
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="text-white text-xs font-medium hover:text-gray-300 transition-colors duration-200"
            >
              Logout
            </button>
          ) : (
            <Link 
              className="text-white text-xs font-medium hover:text-gray-300 transition-colors duration-200"
              to='/login'
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default FloatingNav; 