import { useEffect } from 'react';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { useLocation } from 'react-router-dom';

NProgress.configure({ showSpinner: false });

export function RouteProgress() {
  const location = useLocation();

  useEffect(() => {
    NProgress.start();

    const timeoutId = window.setTimeout(() => {
      NProgress.done();
    }, 100);

    return () => {
      window.clearTimeout(timeoutId);
      NProgress.done();
    };
  }, [location.pathname]);

  return null;
}
