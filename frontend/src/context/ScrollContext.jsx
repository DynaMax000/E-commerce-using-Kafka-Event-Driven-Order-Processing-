import React, { createContext, useContext, useRef, useCallback } from 'react';

const ScrollContext = createContext(null);

export function ScrollProvider({ children }) {
  const scrollPositions = useRef({});

  // Save scroll position along with optional metadata (e.g., anchor product id)
  const saveScrollPosition = useCallback((key, meta = {}) => {
    scrollPositions.current[key] = {
      x: window.scrollX,
      y: window.scrollY,
      meta,
      timestamp: Date.now()
    };
  }, []);

  const restoreScrollPosition = useCallback((key) => {
    const position = scrollPositions.current[key];
    if (position) {
      // Use setTimeout to ensure DOM is ready
      setTimeout(() => {
        window.scrollTo({
          left: position.x,
          top: position.y,
          behavior: 'auto'
        });
      }, 0);
      return true;
    }
    return false;
  }, []);

  const getScrollData = useCallback((key) => {
    return scrollPositions.current[key];
  }, []);

  const clearScrollPosition = useCallback((key) => {
    delete scrollPositions.current[key];
  }, []);

  return (
    <ScrollContext.Provider value={{ saveScrollPosition, restoreScrollPosition, clearScrollPosition, getScrollData }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollPosition() {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScrollPosition must be used within ScrollProvider');
  }
  return context;
}
