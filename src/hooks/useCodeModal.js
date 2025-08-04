import { useState, useCallback } from 'react';

export function useCodeModal() {
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [initialModalData, setInitialModalData] = useState({
    description: '',
    language: 'javascript'
  });

  const openCodeModal = useCallback((description = '', language = 'javascript') => {
    setInitialModalData({ description, language });
    setShowCodeModal(true);
  }, []);

  const closeCodeModal = useCallback(() => {
    setShowCodeModal(false);
    // Reset initial data when closing
    setInitialModalData({ description: '', language: 'javascript' });
  }, []);

  return {
    showCodeModal,
    openCodeModal,
    closeCodeModal,
    initialModalData
  };
} 