import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AOS from 'aos';
import BackgroundFX from './BackgroundFX';
import Header from './Header';
import Footer, { BackToTop } from './Footer';
import FlashMessages from './Flash';

// Shared chrome for every route (the old base.html): fixed background FX,
// navbar, page content, footer, back-to-top and flash messages.
export default function Layout() {
  const location = useLocation();

  // AOS init (was a script at the bottom of base.html).
  useEffect(() => {
    document.body.classList.add('index-page');
    AOS.init({
      duration: 800,
      offset: 100,
      easing: 'ease-in-out',
      once: true,
      disable: window.innerWidth < 768,
    });
    return undefined;
  }, []);

  // On navigation: return to top, replay the page-transition overlay,
  // and refresh AOS for elements on the new page.
  useEffect(() => {
    window.scrollTo(0, 0);
    const overlay = document.getElementById('pageTransition');
    if (overlay) {
      overlay.classList.add('active');
      const t = setTimeout(() => overlay.classList.remove('active'), 350);
      // Cleanup handled below via clearTimeout in the return.
      const refresh = setTimeout(() => AOS.refreshHard(), 60);
      return () => {
        clearTimeout(t);
        clearTimeout(refresh);
      };
    }
    AOS.refreshHard();
    return undefined;
  }, [location.pathname]);

  return (
    <>
      <BackgroundFX />
      <Header />
      <Outlet />
      <Footer />
      <BackToTop />
      <FlashMessages />
    </>
  );
}
