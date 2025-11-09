import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Always scroll to top on every route change and disable browser scroll restoration.
export default function ScrollToTop() {
  const { pathname } = useLocation();

  // Disable browser's automatic back/forward scroll restoration which can fight our logic
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const prev = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      return () => {
        window.history.scrollRestoration = prev || 'auto';
      };
    }
  }, []);

  useLayoutEffect(() => {
    // Force scroll to top on every route change to prevent starting mid-page
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}
