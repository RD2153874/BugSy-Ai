import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('bugsy_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('bugsy_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Login function - currently frontend only, will integrate with backend later
  const login = async (provider, userData) => {
    try {
      setIsLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, just save user data locally
      // TODO: Replace with actual backend authentication
      const user = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        avatar: userData.avatar,
        provider: provider,
        createdAt: new Date().toISOString()
      };

      setUser(user);
      setIsAuthenticated(true);
      localStorage.setItem('bugsy_user', JSON.stringify(user));
      
      return { success: true, user };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setIsLoading(true);
      
      // TODO: Call backend logout endpoint
      
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('bugsy_user');
      
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Simulate Google OAuth login
  const loginWithGoogle = async () => {
    // Simulate Google OAuth response
    const mockGoogleUser = {
      name: 'John Doe',
      email: 'john.doe@gmail.com',
      avatar: 'https://via.placeholder.com/150?text=JD'
    };
    
    return await login('google', mockGoogleUser);
  };

  // Simulate GitHub OAuth login
  const loginWithGitHub = async () => {
    // Simulate GitHub OAuth response
    const mockGitHubUser = {
      name: 'John Developer',
      email: 'john.dev@github.com',
      avatar: 'https://via.placeholder.com/150?text=JH'
    };
    
    return await login('github', mockGitHubUser);
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    loginWithGoogle,
    loginWithGitHub
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 