import { useReducer, useCallback } from 'react';

// Action types
const ACTIONS = {
  SET_MESSAGES: 'SET_MESSAGES',
  ADD_MESSAGE: 'ADD_MESSAGE',
  UPDATE_MESSAGE: 'UPDATE_MESSAGE',
  DELETE_MESSAGE_PAIR: 'DELETE_MESSAGE_PAIR',
  SET_LOADING: 'SET_LOADING',
  SET_MODE: 'SET_MODE',
  SET_CURRENT_CHAT_ID: 'SET_CURRENT_CHAT_ID',
  SET_UNSAVED_CHANGES: 'SET_UNSAVED_CHANGES',
  SET_EDITING_MESSAGE: 'SET_EDITING_MESSAGE',
  SET_COPIED_MESSAGE: 'SET_COPIED_MESSAGE',
  SET_ABORT_CONTROLLER: 'SET_ABORT_CONTROLLER',
  SET_SELECTED_IMAGES: 'SET_SELECTED_IMAGES',
  SET_COMPRESSING_IMAGES: 'SET_COMPRESSING_IMAGES',
  SET_DELETE_CONFIRMATION: 'SET_DELETE_CONFIRMATION',
  SET_SELECTED_PAIR_FOR_DELETION: 'SET_SELECTED_PAIR_FOR_DELETION',
  CLEAR_CHAT: 'CLEAR_CHAT'
};

// Initial state
const initialState = {
  messages: [
    {
      id: 1,
      type: 'ai',
      content: 'Welcome to Code Review Assistant! 🔍 I\'m your AI-powered code review companion. Upload pull requests, paste code snippets, or ask about best practices!',
      timestamp: new Date()
    }
  ],
  isLoading: false,
  activeMode: 'general',
  currentChatId: null,
  hasUnsavedChanges: false,
  editingMessageId: null,
  editingText: '',
  copiedMessageId: null,
  abortController: null,
  selectedImages: [],
  isCompressingImages: false,
  deleteConfirmation: null,
  selectedPairForDeletion: null
};

// Reducer function
function codeReviewReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_MESSAGES:
      return { ...state, messages: action.payload };
    
    case ACTIONS.ADD_MESSAGE:
      return { 
        ...state, 
        messages: [...state.messages, action.payload],
        hasUnsavedChanges: true
      };
    
    case ACTIONS.UPDATE_MESSAGE:
      return {
        ...state,
        messages: state.messages.map(msg => 
          msg.id === action.payload.id 
            ? { ...msg, ...action.payload.updates }
            : msg
        ),
        hasUnsavedChanges: true
      };
    
    case ACTIONS.DELETE_MESSAGE_PAIR:
      const messageIndex = state.messages.findIndex(msg => msg.id === action.payload);
      if (messageIndex !== -1 && state.messages[messageIndex].type === 'user') {
        const aiResponseIndex = state.messages.findIndex((msg, index) => 
          index > messageIndex && msg.type === 'ai'
        );
        
        const newMessages = state.messages.filter((msg, index) => {
          if (msg.id === 1) return true; // Keep welcome message
          if (index === messageIndex) return false;
          if (aiResponseIndex !== -1 && index === aiResponseIndex) return false;
          return true;
        });
        
        return { 
          ...state, 
          messages: newMessages,
          hasUnsavedChanges: true,
          deleteConfirmation: null
        };
      }
      return state;
    
    case ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };
    
    case ACTIONS.SET_MODE:
      return { 
        ...state, 
        activeMode: action.payload,
        hasUnsavedChanges: state.messages.length > 1
      };
    
    case ACTIONS.SET_CURRENT_CHAT_ID:
      return { ...state, currentChatId: action.payload };
    
    case ACTIONS.SET_UNSAVED_CHANGES:
      return { ...state, hasUnsavedChanges: action.payload };
    
    case ACTIONS.SET_EDITING_MESSAGE:
      return { 
        ...state, 
        editingMessageId: action.payload.id,
        editingText: action.payload.text || ''
      };
    
    case ACTIONS.SET_COPIED_MESSAGE:
      return { ...state, copiedMessageId: action.payload };
    
    case ACTIONS.SET_ABORT_CONTROLLER:
      return { ...state, abortController: action.payload };
    
    case ACTIONS.SET_SELECTED_IMAGES:
      return { ...state, selectedImages: action.payload };
    
    case ACTIONS.SET_COMPRESSING_IMAGES:
      return { ...state, isCompressingImages: action.payload };
    
    case ACTIONS.SET_DELETE_CONFIRMATION:
      return { ...state, deleteConfirmation: action.payload };
    
    case ACTIONS.SET_SELECTED_PAIR_FOR_DELETION:
      return { ...state, selectedPairForDeletion: action.payload };
    
    case ACTIONS.CLEAR_CHAT:
      return {
        ...state,
        messages: [initialState.messages[0]],
        currentChatId: null,
        hasUnsavedChanges: false,
        selectedImages: [],
        editingMessageId: null,
        editingText: '',
        selectedPairForDeletion: null
      };
    
    default:
      return state;
  }
}

export function useCodeReview() {
  const [state, dispatch] = useReducer(codeReviewReducer, initialState);

  // Memoized action creators
  const actions = {
    setMessages: useCallback((messages) => {
      dispatch({ type: ACTIONS.SET_MESSAGES, payload: messages });
    }, []),

    addMessage: useCallback((message) => {
      dispatch({ type: ACTIONS.ADD_MESSAGE, payload: message });
    }, []),

    updateMessage: useCallback((id, updates) => {
      dispatch({ type: ACTIONS.UPDATE_MESSAGE, payload: { id, updates } });
    }, []),

    deleteMessagePair: useCallback((messageId) => {
      dispatch({ type: ACTIONS.DELETE_MESSAGE_PAIR, payload: messageId });
    }, []),

    setLoading: useCallback((loading) => {
      dispatch({ type: ACTIONS.SET_LOADING, payload: loading });
    }, []),

    setMode: useCallback((mode) => {
      dispatch({ type: ACTIONS.SET_MODE, payload: mode });
    }, []),

    setCurrentChatId: useCallback((id) => {
      dispatch({ type: ACTIONS.SET_CURRENT_CHAT_ID, payload: id });
    }, []),

    setUnsavedChanges: useCallback((hasChanges) => {
      dispatch({ type: ACTIONS.SET_UNSAVED_CHANGES, payload: hasChanges });
    }, []),

    setEditingMessage: useCallback((id, text) => {
      dispatch({ type: ACTIONS.SET_EDITING_MESSAGE, payload: { id, text } });
    }, []),

    setCopiedMessage: useCallback((id) => {
      dispatch({ type: ACTIONS.SET_COPIED_MESSAGE, payload: id });
    }, []),

    setAbortController: useCallback((controller) => {
      dispatch({ type: ACTIONS.SET_ABORT_CONTROLLER, payload: controller });
    }, []),

    setSelectedImages: useCallback((images) => {
      dispatch({ type: ACTIONS.SET_SELECTED_IMAGES, payload: images });
    }, []),

    setCompressingImages: useCallback((compressing) => {
      dispatch({ type: ACTIONS.SET_COMPRESSING_IMAGES, payload: compressing });
    }, []),

    setDeleteConfirmation: useCallback((id) => {
      dispatch({ type: ACTIONS.SET_DELETE_CONFIRMATION, payload: id });
    }, []),

    setSelectedPairForDeletion: useCallback((id) => {
      dispatch({ type: ACTIONS.SET_SELECTED_PAIR_FOR_DELETION, payload: id });
    }, []),

    clearChat: useCallback(() => {
      dispatch({ type: ACTIONS.CLEAR_CHAT });
    }, [])
  };

  return { state, actions };
} 