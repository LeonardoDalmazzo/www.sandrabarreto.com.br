
import React, { useState, useEffect, Suspense, useSyncExternalStore } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import type { BlogPost, LocationItem } from './types';
import { BLOG_POSTS_DATA } from './constants';
import { LOCATION_CONFIGS, type LocationConfig } from './seoConfigs';

// Lazy load heavy or secondary components (Below the fold)
const About = React.lazy(() => import('./components/About'));
const Services = React.lazy(() => import('./components/Services'));
const Pricing = React.lazy(() => import('./components/Pricing')); // Loaded lazy but important for snippets
const Locations = React.lazy(() => import('./components/Locations')); // New component for SEO
const Testimonials = React.lazy(() => import('./components/Testimonials'));
const InstagramFeed = React.lazy(() => import('./components/InstagramFeed'));
const ProfessionalRegistration = React.lazy(() => import('./components/ProfessionalRegistration'));
const FAQ = React.lazy(() => import('./components/FAQ'));
const Contact = React.lazy(() => import('./components/Contact'));
const Footer = React.lazy(() => import('./components/Footer'));
const WhatsAppButton = React.lazy(() => import('./components/WhatsAppButton'));
const BlogSection = React.lazy(() => import('./components/BlogSection'));
const Notification = React.lazy(() => import('./components/Notification'));
const CookieConsentBanner = React.lazy(() => import('./components/CookieConsentBanner'));

// Lazy load Pages
const PrivacyPolicy = React.lazy(() => import('./components/PrivacyPolicy'));
const TermsOfService = React.lazy(() => import('./components/TermsOfService'));
const ManicurePage = React.lazy(() => import('./components/ManicurePage')); // New Page

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-brand-light">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
  </div>
);

const SectionLoader = () => (
    <div className="py-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
    </div>
);

interface MainContentProps {
  posts: BlogPost[];
  heroTitle?: React.ReactNode;
  heroSubtitle?: React.ReactNode;
  locationsList?: LocationItem[];
}

const MainContent: React.FC<MainContentProps> = ({ 
    posts, 
    heroTitle,
    heroSubtitle,
    locationsList
}) => {
  return (
      <>
        {/* Hero is Eager loaded to ensure fastest LCP */}
        <Hero title={heroTitle} subtitle={heroSubtitle} />
        
        {/* Below the fold content is lazy loaded */}
        <Suspense fallback={<SectionLoader />}>
            <Services />
            <About />
            <Locations locations={locationsList} />
            <Pricing />
            <Testimonials />
            <InstagramFeed />
            <BlogSection posts={posts} />
            <FAQ />
            <Contact />
        </Suspense>
      </>
  );
};

// External Store subscription for Hash Navigation
const subscribeToHash = (callback: () => void) => {
    window.addEventListener('hashchange', callback);
    return () => window.removeEventListener('hashchange', callback);
};

const getHashSnapshot = () => window.location.hash;
const getServerHashSnapshot = () => '';

const App: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>(BLOG_POSTS_DATA);
  const [notification, setNotification] = useState<string | null>(null);
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  
  // React 19 / Modern: Use SyncExternalStore for hash navigation
  const rawHash = useSyncExternalStore(subscribeToHash, getHashSnapshot, getServerHashSnapshot);
  const hash = rawHash.replace('#', '');

  // Derived State (Render-as-you-fetch pattern for routing)
  let currentPage = 'main';
  let currentLocationConfig: LocationConfig | null = null;

  if (LOCATION_CONFIGS[hash]) {
      currentLocationConfig = LOCATION_CONFIGS[hash];
      currentPage = 'location';
  } else if (hash === 'privacy-policy' || hash === 'terms-of-service' || hash === 'manicure') {
      currentPage = hash;
  }
  
  // Side Effect: Scroll to top only when hash changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hash]);

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      setShowCookieBanner(true);
    }
  }, []);

  const handleAddPost = (newPost: BlogPost) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
  };

  const handleCloseNotification = () => {
    setNotification(null);
  };
  
  const handleAcceptCookies = () => {
    localStorage.setItem('cookie_consent', 'true');
    setShowCookieBanner(false);
  };

  // Helper to determine current SEO tags
  const getSeoData = () => {
    if (currentLocationConfig) {
        return { 
            title: currentLocationConfig.seoTitle, 
            desc: currentLocationConfig.seoDesc 
        };
    }
    if (currentPage === 'privacy-policy' || currentPage === 'terms-of-service') {
        return { 
            title: "Podologia Sandra Barreto | Área Legal", 
            desc: "Informações legais e administrativas. Política de Privacidade e Termos de Serviço." 
        };
    }
    if (currentPage === 'manicure') {
        // Optimized Local SEO for Manicure
        return { 
            title: "Manicure e Unhas de Gel em Campo Belo • Sandra Barreto • Agende seu Horário", 
            desc: "Unhas de gel, blindagem e esmaltação premium com biossegurança total. Atendimento especializado no Campo Belo, Moema e Brooklin. Clique para agendar!" 
        };
    }
    // Default Home SEO - High-CTR alignment with Google Search Console
    return { 
        title: "Podóloga Perto de Mim em Campo Belo SP • Dra. Sandra Barreto", 
        desc: "⭐ 5.0 no Google. Podóloga perto de você no Campo Belo e Zona Sul SP. Atendimento no consultório e a domicílio para unha encravada, micose e verruga. Fale no WhatsApp!" 
    };
  };

  const seoData = getSeoData();

  const renderCurrentPage = () => {
    switch (currentPage) {
        case 'privacy-policy':
            return <PrivacyPolicy />;
        case 'terms-of-service':
            return <TermsOfService />;
        case 'manicure':
            return <ManicurePage />;
        case 'location':
            // Renders the main content but with injected props from the location config
            return <MainContent 
                      posts={posts} 
                      heroTitle={currentLocationConfig?.heroTitle}
                      heroSubtitle={currentLocationConfig?.heroSubtitle}
                      locationsList={currentLocationConfig?.locationsList}
                    />;
        default:
            // Default Home Content - High-Intent "Podóloga Perto de Mim" + Campo Belo
            return <MainContent 
                      posts={posts} 
                      heroTitle={<>Sua <span className="text-brand-primary">Podóloga Perto de Mim</span> no Campo Belo SP</>}
                      heroSubtitle={<p>Procurando <strong>"podóloga perto de mim"</strong> ou <strong>"podólogo no Campo Belo"</strong>? A <strong>Dra. Sandra Barreto</strong> atende a poucos metros de você na <strong>Rua Vieira de Morais, 1466</strong> (a menos de 800m no coração do Campo Belo, Moema e Brooklin). Atendimento clínico no consultório e <strong>podologia a domicílio</strong> com alívio imediato para unhas encravadas, micoses a laser e verrugas plantares.</p>}
                    />;
    }
  }

  // Determine if we should show the standard public layout (Header, Footer, Floating Buttons)
  const isFullPageLayout = false;

  return (
    <div className="bg-brand-light font-sans text-brand-dark">
      {/* React 19 Document Metadata: Automatically hoisted to <head> */}
      <title>{seoData.title}</title>
      <meta name="description" content={seoData.desc} />

      {!isFullPageLayout && <Header />}
      <main className={isFullPageLayout ? "min-h-screen" : ""}>
        <Suspense fallback={<PageLoader />}>
            {renderCurrentPage()}
        </Suspense>
      </main>
      
      {!isFullPageLayout && (
          <Suspense fallback={null}>
             <Footer />
          </Suspense>
      )}

      {!isFullPageLayout && (
          <Suspense fallback={null}>
            <WhatsAppButton />
            <Notification message={notification} onClose={handleCloseNotification} />
            {showCookieBanner && <CookieConsentBanner onAccept={handleAcceptCookies} />}
          </Suspense>
      )}
    </div>
  );
};

export default App;
