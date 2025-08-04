import React from 'react';
import { Outlet, Link } from "react-router-dom";

import { BsMoon, BsSun } from "react-icons/bs";
import Footer from "../components/Footer.component";
import FloatingNav from "../components/FloatingNav.component";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from '../contexts/AuthContext';
import { GiBulletBill } from "react-icons/gi";

const Layout = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-gray-700 transition-all duration-500 overflow-x-hidden">

      <Link to='/' className="fixed top-3 left-3 z-40 flex items-center">
          <div className="p-3 bg-gray-800 rounded-xl hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 shadow-lg border border-gray-700">
              <GiBulletBill className="w-6 h-6 text-white" />
          </div>
      </Link>
      
      {/* Floating Navigation - Separate Component */}
      <FloatingNav />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      
      {/* Floating Theme Toggle Button - Fixed at bottom right */}
      <button
        onClick={toggleTheme}
        className="fixed bottom-4 right-4 p-3 rounded-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl hover:bg-white dark:hover:bg-gray-700 shadow-lg hover:shadow-purple-500/25 transition-all duration-300 z-50 border border-white/20 dark:border-gray-700/30 transform hover:scale-105"
        aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
      >
        {isDarkMode ? (
          <BsSun className="w-4 h-4 text-yellow-500" />
        ) : (
          <BsMoon className="w-4 h-4 text-gray-700" />
        )}
      </button>
    </div>
  )
}

export default Layout;