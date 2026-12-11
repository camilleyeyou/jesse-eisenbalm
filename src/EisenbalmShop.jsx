import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShoppingCart, Menu, X, ChevronRight, CheckCircle, FlaskConical, HeartHandshake, Gem, Hexagon, Sun, Feather, Hash, Octagon, Wind } from 'lucide-react';
import LipBalmIcon from './LipBalmIcon';
import { Honeycomb, DesertScene, NightDesert, DuneEdge } from './DesertArt';

const navLinkClass = "font-mono text-xs tracking-[0.18em] text-ink/60 hover:text-ink transition-all duration-300 luxury-focus relative group";
const navUnderlineClass = "absolute -bottom-1 left-0 w-0 h-px bg-ink transition-all duration-300 group-hover:w-full";

/* Hexagonal outline that frames a small icon. */
const HexBadge = ({ children, className = '' }) => (
  <span className={`relative inline-flex items-center justify-center w-14 h-16 ${className}`}>
    <svg viewBox="0 0 56 64" className="absolute inset-0 w-full h-full" aria-hidden="true" focusable="false">
      <polygon points="28,1 55,16.5 55,47.5 28,63 1,47.5 1,16.5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
    <span className="relative inline-flex">{children}</span>
  </span>
);

export default function EisenbalmShop() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedImage, setSelectedImage] = useState({});
  const scrollYRef = useRef(0);
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [isVerifying, setIsVerifying] = useState(false);
  const [isPageReady, setIsPageReady] = useState(true);
  const [latestPosts, setLatestPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);


  const verifyPayment = useCallback(async (sessionId) => {
    setIsVerifying(true);
    try {
      const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'https://jesse-eisenbalm-server.vercel.app';
      
      const response = await fetch(`${SERVER_URL}/verify-session/${sessionId}`);
      
      if (!response.ok) {
        throw new Error('Failed to verify payment');
      }
      
      const data = await response.json();
      
      if (data.status === 'paid') {
        setOrderDetails(data);
        setShowSuccessModal(true);
        setCart([]);
        setIsPageReady(true); // Dismiss loading screen when payment is verified
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      setIsPageReady(true); // Also dismiss on error so user isn't stuck
    } finally {
      setIsVerifying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for successful payment on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      verifyPayment(sessionId);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [verifyPayment]);


  // Start section animations only once the section is on screen, so they are seen from the beginning.
  useEffect(() => {
    const targets = document.querySelectorAll('[data-je-live]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('je-live'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.classList.toggle('je-live', entry.isIntersecting)),
      { threshold: 0.2 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('js-reveal');
    return () => html.classList.remove('js-reveal');
  }, []);

  useEffect(() => {
    const scaleEl = document.querySelector('.scale-on-scroll');
    const parallaxEl = document.querySelector('.parallax-slow');
    const parallaxImg = parallaxEl?.querySelector('img');
    const ghostTube = document.querySelector('.je-scroll-tube');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleScroll = () => {
      const y = window.scrollY;
      scrollYRef.current = y;

      // Progress bar
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = windowHeight > 0 ? (y / windowHeight) * 100 : 0;
      const progressBar = document.getElementById('scroll-progress');
      if (progressBar) progressBar.style.width = `${scrolled}%`;

      // Giant tube that tumbles across its section as the page scrolls
      if (ghostTube && !reduceMotion) {
        const rect = ghostTube.parentElement.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        ghostTube.style.transform = `translate(${(-p * 78).toFixed(1)}vw, ${(p * 55).toFixed(1)}%) rotate(${(p * 640).toFixed(0)}deg)`;
      }

      // Scale-on-scroll (product image)
      if (scaleEl) {
        scaleEl.style.transform = `scale(${0.95 + Math.min(y * 0.0001, 0.05)})`;
      }

      // Parallax (philosophy section)
      if (parallaxEl) {
        parallaxEl.style.transform = `translateY(${y * 0.2}px)`;
      }
      if (parallaxImg) {
        parallaxImg.style.transform = `scale(${1.1 + Math.min(y * 0.00005, 0.1)})`;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const all = Array.from(document.querySelectorAll('.scroll-reveal'));
    all.forEach((el) => {
      const isSection = el.tagName === 'SECTION' || el.classList.contains('scroll-snap-section');
      const hasChildReveals = el.querySelector('.scroll-reveal') && el.querySelector('.scroll-reveal') !== el;
      if (isSection || hasChildReveals) {
        el.classList.add('skip-reveal');
      } else {
        el.classList.add('reveal-target');
      }
    });

    let ticking = false;
    const threshold = 0.15;
    const check = () => {
      ticking = false;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const nodes = document.querySelectorAll('.reveal-target:not(.visible)');
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const height = rect.height || 1;
        const visiblePx = Math.min(vh, Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0)));
        const visibleRatio = visiblePx / Math.min(vh, height);
        if (visibleRatio >= threshold) {
          el.classList.add('visible');
        }
      });
    };
    const onScrollOrResize = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    requestAnimationFrame(check);

    const safety = setTimeout(() => {
      document.querySelectorAll('.reveal-target:not(.visible)').forEach((el) => {
        el.classList.add('visible');
      });
    }, 2000);

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      clearTimeout(safety);
    };
  }, []);

  useEffect(() => {
    const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'https://jesse-eisenbalm-server.vercel.app';
    fetch(`${SERVER_URL}/api/posts`)
      .then(r => r.json())
      .then(data => setLatestPosts((data.posts || []).slice(0, 3)))
      .catch(() => {})
      .finally(() => setPostsLoading(false));
  }, []);

  const products = [
    {
      id: 1,
      name: "JESSE A. EISENBALM",
      subtitle: "The Original",
      price: 14.99,
      images: [
       "/images/products/tubes-trio.webp",
       "/images/products/eisenbalm-1.webp",
       "/images/products/eisenbalm-2.webp"
      ],
      description: "Limited Edition. Release 001. Hand numbered. Clinically formulated for Hyper-Arid Social Desiccation.",
      features: ["Petrolatum-free epidermal lipid repair", "Clinically dry humor, clinically moist lips", "Prescribed by no doctors whatsoever", "May cause involuntary self-awareness", "100% of proceeds go to charity"],
      volume: "4.5g / 0.15 oz"
    }
  ];

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1, image: product.images[0] }]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    
    setIsProcessing(true);
    try {
      const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'https://jesse-eisenbalm-server.vercel.app';
      
      const response = await fetch(`${SERVER_URL}/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart }),
      });
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setNewsletterStatus('success');
      setEmail('');
      setTimeout(() => setNewsletterStatus(''), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-white scroll-snap-container" style={{
      '--je-spacing-unit': '16px',
      '--je-spacing': 'calc(var(--je-spacing-unit) * 1)',
      '--je-spacing-half': 'calc(var(--je-spacing) / 2)',
      '--je-primary-rgb': '0, 0, 0',
      '--je-secondary-rgb': '255, 255, 255',
      '--je-muted-rgb': '128, 128, 128',
      '--je-transition-speed': '0.25s',
      '--je-transition-ease': 'cubic-bezier(0.4, 0, 0.2, 1)',
      scrollBehavior: 'smooth'
    }}>

      <Helmet>
        <title>Jesse A. Eisenbalm | Premium Natural Beeswax Lip Balm</title>
        <meta name="description" content="Premium beeswax lip balm. Petrolatum-free barrier restoration for business professionals. Limited Edition Release 001. $14.99. 100% proceeds to charity." />
        <meta name="author" content="Jesse A. Eisenbalm" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://jesseaeisenbalm.com/" />

        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://jesseaeisenbalm.com/" />
        <meta property="og:title" content="Jesse A. Eisenbalm - Premium Natural Beeswax Lip Balm" />
        <meta property="og:description" content="Premium beeswax lip balm designed as a neurocosmetic cognitive reset. Limited Edition Release 001. Petrolatum-free barrier restoration. $14.99. Stop. Breathe. Balm. 100% charity proceeds." />
        <meta property="og:image" content="https://jesseaeisenbalm.com/images/products/eisenbalm-1.webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="Jesse A. Eisenbalm" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Jesse A. Eisenbalm - Premium Natural Beeswax Lip Balm" />
        <meta name="twitter:description" content="Digital wellness tool for business professionals. Petrolatum-free barrier repair. Limited Edition. $14.99. Stop. Breathe. Balm." />
        <meta name="twitter:image" content="https://jesseaeisenbalm.com/images/products/eisenbalm-1.webp" />

        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "@id": "https://jesseaeisenbalm.com/#product",
          "name": "Jesse A. Eisenbalm - The Original",
          "image": [
            "https://jesseaeisenbalm.com/images/products/eisenbalm-1.webp",
            "https://jesseaeisenbalm.com/images/products/eisenbalm-2.webp",
            "https://jesseaeisenbalm.com/images/products/eisenbalm-3.webp"
          ],
          "description": "Premium beeswax lip balm designed as a digital wellness ritual for business professionals. Provides petrolatum-free barrier restoration and all-day protection against transepidermal water loss (TEWL) during extended screen time. Limited Edition Release 001. Hand numbered. 4.5g / 0.15 oz.",
          "material": "Premium Natural Beeswax",
          "additionalProperty": [{"@type": "PropertyValue", "name": "Edition", "value": "Release 001 - Hand Numbered"}, {"@type": "PropertyValue", "name": "Charitable Model", "value": "100% of proceeds benefit charitable causes"}, {"@type": "PropertyValue", "name": "Target Audience", "value": "Business Professionals & Executives"}, {"@type": "PropertyValue", "name": "Primary Use", "value": "Digital wellness ritual and cognitive reset"}],
          "brand": { "@type": "Brand", "name": "Jesse A. Eisenbalm" },
          "sku": "JAE-001",
          "offers": {
            "@type": "Offer",
            "url": "https://jesseaeisenbalm.com/#product",
            "priceCurrency": "USD",
            "price": "14.99",
            "priceValidUntil": "2026-12-31",
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "shippingDetails": {
              "@type": "OfferShippingDetails",
              "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "USD" },
              "shippingDestination": { "@type": "DefinedRegion", "addressCountry": ["US", "CA", "GB", "AU", "DE", "FR", "IT", "ES", "NL", "BE"] },
              "deliveryTime": { "@type": "ShippingDeliveryTime", "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" }, "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" } }
            },
            "seller": { "@type": "Organization", "@id": "https://jesseaeisenbalm.com/#organization" }
          }
        })}</script>

        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": "https://jesseaeisenbalm.com/#organization",
          "name": "Jesse A. Eisenbalm",
          "url": "https://jesseaeisenbalm.com",
          "logo": { "@type": "ImageObject", "url": "https://jesseaeisenbalm.com/logo192.png", "width": 192, "height": 192 },
          "description": "Premium natural beeswax lip balm. Limited edition, hand-numbered. All proceeds go to charity. Stop. Breathe. Balm.",
          "email": "contact@jesseaeisenbalm.com",
          "sameAs": ["https://www.linkedin.com/company/108396769/"],
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "customer service",
            "email": "contact@jesseaeisenbalm.com",
            "availableLanguage": "English"
          }
        })}</script>

        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": "https://jesseaeisenbalm.com/#website",
          "name": "Jesse A. Eisenbalm",
          "url": "https://jesseaeisenbalm.com",
          "publisher": { "@type": "Organization", "@id": "https://jesseaeisenbalm.com/#organization" },
          "inLanguage": "en-US"
        })}</script>

        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://jesseaeisenbalm.com/" }
          ]
        })}</script>
      </Helmet>

      {!isPageReady && (
        <div className="fixed inset-0 bg-black z-[10000] flex items-center justify-center">
          <div className="text-center">
            <div className="flex justify-center mb-6 loader-icon">
              <LipBalmIcon size={96} color="white" />
            </div>
            <div className="text-white text-xl font-bold tracking-[0.3em] mb-2">
              JESSE A. EISENBALM
            </div>
            <p className="text-gray-500 text-xs tracking-widest">STOP. BREATHE. BALM.</p>
          </div>
        </div>
      )}

      <div id="scroll-progress" className="scroll-progress"></div>

      <style>{`
        html { scroll-behavior: smooth; overflow-x: hidden; }
        body { overflow-x: hidden; }

        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
        }

        * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }

        .luxury-hover { transition: all var(--je-transition-speed) var(--je-transition-ease); }
        .luxury-hover:hover { transform: translateY(-2px); }
        .luxury-focus:focus-visible { outline: 2px solid rgba(var(--je-primary-rgb), 1); outline-offset: 2px; }

        .luxury-button { position: relative; overflow: hidden; }
        .luxury-button::before {
          content: ''; position: absolute; top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }
        .luxury-button:hover::before { left: 100%; }

        .fade-in { animation: fadeIn 0.6s var(--je-transition-ease) forwards; opacity: 1 !important; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .scroll-reveal {
          opacity: 1;
          transform: none;
          transition: opacity 0.8s var(--je-transition-ease), transform 0.8s var(--je-transition-ease);
        }
        .js-reveal .reveal-target {
          opacity: 0;
          transform: translateY(30px);
        }
        .js-reveal .reveal-target.visible {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        .skip-reveal { opacity: 1 !important; transform: none !important; }

        .parallax-slow, .parallax-medium, .parallax-fast {
          transition: transform 0.1s linear;
          will-change: transform;
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }

        .scroll-snap-container { scroll-snap-type: y proximity; scroll-padding-top: 80px; -webkit-overflow-scrolling: touch; }
        .scroll-snap-section { scroll-snap-align: start; scroll-snap-stop: normal; }

        .scale-on-scroll {
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }

        .text-split { display: inline-block; overflow: visible; }
        .text-split span {
          display: inline-block; opacity: 1; transform: translateY(0);
          -webkit-transform: translateY(0);
          animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(100%); -webkit-transform: translateY(100%); }
          to { opacity: 1; transform: translateY(0); -webkit-transform: translateY(0); }
        }

        .image-reveal { position: relative; overflow: hidden; }
        .image-reveal::after {
          content: '';
          position: absolute; inset: 0;
          background: #F3ECE0;
          transform: scaleX(1);
          -webkit-transform: scaleX(1);
          transform-origin: left;
          -webkit-transform-origin: left;
          transition: transform 1.2s cubic-bezier(0.76, 0, 0.24, 1);
          -webkit-transition: -webkit-transform 1.2s cubic-bezier(0.76, 0, 0.24, 1);
          z-index: 10;
        }
        .js-reveal .image-reveal.reveal-target.visible::after {
          transform: scaleX(0);
          -webkit-transform: scaleX(0);
          transform-origin: right;
          -webkit-transform-origin: right;
        }
        .image-reveal img { position: relative; z-index: 1; }

        .horizontal-scroll { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none; }
        .horizontal-scroll::-webkit-scrollbar { display: none; }
        .horizontal-scroll-item { flex: 0 0 80vw; scroll-snap-align: center; margin-right: 2rem; }

        .clip-reveal { transition: clip-path 1s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.8s ease; }
        .js-reveal .clip-reveal.reveal-target { opacity: 0; clip-path: inset(0 100% 0 0); -webkit-clip-path: inset(0 100% 0 0); }
        .js-reveal .clip-reveal.reveal-target.visible { opacity: 1; clip-path: inset(0 0 0 0); -webkit-clip-path: inset(0 0 0 0); }

        .magnetic { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }

        /* Hexagonal Grid */
        .hex-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          max-width: 1000px;
          margin: 0 auto;
        }
        .hex-item {
          opacity: 0;
          animation: hexFadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        @keyframes hexFadeIn {
          from { opacity: 0; transform: scale(0.85); }
          to { opacity: 1; transform: scale(1); }
        }
        .hex-shape {
          width: 100%;
          aspect-ratio: 1;
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          -webkit-clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          overflow: hidden;
          background: #f3f4f6;
        }
        .hex-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .hex-grid .hex-item:nth-child(4n+3),
        .hex-grid .hex-item:nth-child(4n+4) {
          transform: translateY(50%);
        }
        @media (max-width: 768px) {
          .hex-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }
          .hex-grid .hex-item:nth-child(4n+3),
          .hex-grid .hex-item:nth-child(4n+4) {
            transform: none;
          }
          .hex-grid .hex-item:nth-child(3n+2),
          .hex-grid .hex-item:nth-child(3n+3) {
            transform: translateY(50%);
          }
        }
        @media (max-width: 480px) {
          .hex-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 6px;
          }
          .hex-grid .hex-item:nth-child(3n+2),
          .hex-grid .hex-item:nth-child(3n+3) {
            transform: none;
          }
          .hex-grid .hex-item:nth-child(2n+2) {
            transform: translateY(50%);
          }
        }

        .scroll-progress {
          position: fixed; top: 0; left: 0; height: 2px;
          background: linear-gradient(90deg, #00BCD4 0%, #1EA87A 100%);
          z-index: 9999; transform-origin: left; -webkit-transform-origin: left;
          transition: width 0.1s linear;
        }

        .loader-icon {
          animation: loaderFloat 2s ease-in-out infinite;
        }
        @keyframes loaderFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.05); }
        }

        .cart-bounce {
          animation: cartBounce 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        @keyframes cartBounce {
          0%, 100% { transform: scale(1); }
          40% { transform: scale(1.25); }
          60% { transform: scale(0.95); }
        }

        .hero-video {
          opacity: 0;
          transition: opacity 0.5s ease-in;
        }
        .hero-video.loaded {
          opacity: 1;
        }

        @media screen and (-webkit-min-device-pixel-ratio:0) {
          .parallax-slow, .parallax-medium, .parallax-fast {
            backface-visibility: hidden; -webkit-backface-visibility: hidden;
            perspective: 1000px; -webkit-perspective: 1000px;
          }
          .scroll-reveal { -webkit-font-smoothing: antialiased; }
        }

        p, h1, h2, h3, h4, h5, h6, span, a, button, div { opacity: 1; visibility: visible; }

        .success-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 10001;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          animation: fadeIn 0.3s ease;
        }

        .success-modal {
          background: white;
          max-width: 500px;
          width: 100%;
          border-radius: 0;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .success-checkmark {
          width: 80px;
          height: 80px;
          margin: 0 auto 1.5rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #10b981;
          animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .success-checkmark svg {
          animation: drawCheck 0.5s ease 0.5s both;
        }

        @keyframes drawCheck {
          from {
            stroke-dashoffset: 100;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      {showSuccessModal && (
        <div className="success-modal-overlay" onClick={() => setShowSuccessModal(false)}>
          <div className="success-modal" onClick={(e) => e.stopPropagation()}>
            <div className="p-8 text-center">
              <div className="success-checkmark">
                <CheckCircle size={48} className="text-white" strokeWidth={2} />
              </div>
              
              <h2 className="text-3xl font-black mb-3 tracking-tight">Relief is on the way.</h2>

              <p className="text-base text-gray-600 mb-2">
                Thanks{orderDetails?.customerName ? `, ${orderDetails.customerName.split(' ')[0]}` : ''}. Your lips will thank you shortly.
              </p>

              {orderDetails && (
                <div className="mt-6 p-6 bg-brand-beige/40 text-left">
                  <div className="space-y-3 text-sm">
                    {orderDetails.customerEmail && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-gray-500 tracking-wide">EMAIL</span>
                        <span className="font-medium text-right">{orderDetails.customerEmail}</span>
                      </div>
                    )}
                    {orderDetails.shippingAddress && (
                      <div className="flex justify-between items-start gap-4">
                        <span className="text-gray-500 tracking-wide">SHIPPING TO</span>
                        <span className="font-medium text-right">
                          {orderDetails.shippingName && <>{orderDetails.shippingName}<br/></>}
                          {orderDetails.shippingAddress.line1}
                          {orderDetails.shippingAddress.line2 && <>, {orderDetails.shippingAddress.line2}</>}
                          <br/>
                          {orderDetails.shippingAddress.city}, {orderDetails.shippingAddress.state} {orderDetails.shippingAddress.postal_code}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-2 border-t border-black/10">
                      <span className="text-gray-500 tracking-wide">TOTAL</span>
                      <span className="font-black text-lg">
                        ${orderDetails.amountTotal?.toFixed(2)} {orderDetails.currency?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-500 mt-6 mb-8 leading-relaxed">
                A confirmation email is already in your inbox. Ships in 2–3 business days.
              </p>

              <button
                onClick={() => setShowSuccessModal(false)}
                className="luxury-button w-full bg-black text-white py-4 text-sm font-bold tracking-[0.2em] hover:bg-brand-cyan transition-all"
              >
                BACK TO THE SITE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="border-b border-ink/10 sticky top-0 z-50 backdrop-blur-md bg-cream/90" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-12">
              <Link to="/" className="font-mono text-sm sm:text-lg font-bold tracking-[0.08em] sm:tracking-[0.12em] whitespace-nowrap text-ink transition-opacity duration-300 hover:opacity-70">
                JESSE A. EISENBALM
              </Link>
              <div className="hidden lg:flex space-x-8">
                <a href="#product" className={navLinkClass}>
                  PRODUCT
                  <span className={navUnderlineClass}></span>
                </a>
                <Link to="/about" className={navLinkClass}>
                  ABOUT
                  <span className={navUnderlineClass}></span>
                </Link>
                <a href="#philosophy" className={navLinkClass}>
                  PHILOSOPHY
                  <span className={navUnderlineClass}></span>
                </a>
                <a href="/blog" className={navLinkClass}>
                  JOURNAL
                  <span className={navUnderlineClass}></span>
                </a>
                <a href="#contact" className={navLinkClass}>
                  CONTACT
                  <span className={navUnderlineClass}></span>
                </a>
                <Link to="/faq" className={navLinkClass}>
                  FAQ
                  <span className={navUnderlineClass}></span>
                </Link>
                <Link to="/privacy-policy" className={navLinkClass}>
                  PRIVACY
                  <span className={navUnderlineClass}></span>
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <button
                onClick={() => setIsCartOpen(!isCartOpen)}
                className="relative p-3 -mr-3 text-ink/70 hover:text-ink transition-all duration-300 luxury-focus"
                aria-label="Shopping cart"
              >
                <ShoppingCart size={20} strokeWidth={1.5} />
                {cartItemCount > 0 && (
                  <span className="absolute top-1 right-1 bg-ink text-cream text-xs rounded-full w-5 h-5 flex items-center justify-center font-light">
                    {cartItemCount}
                  </span>
                )}
              </button>

              <button
                className="lg:hidden p-3 -mr-3 luxury-focus"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle mobile menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-cream border-t border-ink/10 fade-in">
            <div className="px-6 py-6 space-y-6 font-mono">
              <a href="#product" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>PRODUCT</a>
              <Link to="/about" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>ABOUT</Link>
              <a href="#philosophy" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>PHILOSOPHY</a>
              <a href="/blog" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>JOURNAL</a>
              <a href="#contact" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>CONTACT</a>
              <Link to="/faq" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
              <Link to="/privacy-policy" className="block text-sm tracking-[0.15em] text-ink/70 hover:text-ink transition-colors" onClick={() => setIsMobileMenuOpen(false)}>PRIVACY</Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-cream" role="banner">
        <Honeycomb cols={7} rows={6} r={44} className="pointer-events-none absolute -left-28 -bottom-32 w-[620px] text-ink/[0.07]" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center lg:min-h-[calc(100vh-5rem)] pt-14 pb-20 lg:py-12">
          <div className="lg:col-span-6 relative z-10">
            <h1 className="je-rise text-[clamp(2.9rem,6vw,5.75rem)] leading-[0.95] text-ink mb-8">
              Are These<br />
              <span className="italic whitespace-nowrap">My Real Lips?</span>
            </h1>

            <h2 className="je-plain je-rise text-xl md:text-2xl text-ink/80 mb-7 font-medium tracking-tight leading-tight" style={{ animationDelay: '0.1s' }}>
              Premium Beeswax Lip Balm — Release 001
            </h2>

            <div className="je-rise flex items-center gap-4 mb-8" style={{ animationDelay: '0.2s' }}>
              <span className="h-px w-10 bg-ink/40"></span>
              <p className="font-mono text-sm md:text-base text-ink font-bold tracking-[0.25em]">
                STOP. BREATHE. BALM.
              </p>
              <span className="h-px w-10 bg-ink/40"></span>
            </div>

            <p className="je-rise text-lg md:text-xl text-ink/80 mb-10 max-w-lg font-normal leading-relaxed" style={{ animationDelay: '0.3s' }}>
              We aren't selling chapstick. We're selling relief.
              <br />
              <span className="text-base text-ink/55">Limited Edition. Hand Numbered. 100% of proceeds go to charity.</span>
            </p>

            <div className="je-rise flex flex-col sm:flex-row gap-4" style={{ animationDelay: '0.4s' }}>
              <button
                onClick={() => addToCart(products[0])}
                className="luxury-button je-btn bg-ink text-cream px-10 py-4 text-sm font-bold tracking-[0.2em] hover:bg-brand-cyan hover:text-white transition-all inline-flex items-center justify-center group"
              >
                BUY NOW — $14.99
                <ChevronRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </button>
              <a href="#philosophy" className="je-btn px-10 py-4 text-sm font-bold tracking-[0.2em] text-ink border border-ink/30 hover:border-ink hover:bg-ink hover:text-cream transition-all inline-flex items-center justify-center">
                THE RITUAL
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="je-rise relative mx-auto w-full max-w-[460px] lg:max-w-[620px] aspect-square" style={{ animationDelay: '0.25s' }}>
              <div className="absolute inset-[3%]" aria-hidden="true">
                <div className="je-porthole absolute inset-0 rounded-full overflow-hidden bg-gradient-to-br from-[#F8D08A] via-[#EC9F52] to-[#C8622F]">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster="/images/hero-poster.jpg"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: '66% 50%' }}
                  >
                    <source src="/videos/hero-background.mp4" type="video/mp4" />
                  </video>
                  <div className="absolute inset-0 rounded-full shadow-[inset_0_0_60px_rgba(200,98,47,0.55)]"></div>
                </div>
                <svg viewBox="0 0 200 200" className="je-sun-rays absolute -inset-[13%] w-[126%] h-[126%] text-terracotta/50">
                  <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="1 6" />
                  <circle cx="100" cy="100" r="89" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="8 10" />
                </svg>
              </div>

              <Honeycomb cols={3} rows={3} r={26} filled={[0, 4]} strokeWidth={1.5} className="absolute -top-4 -right-4 w-24 lg:w-32 text-honey-deep" />

              {/* Mini tubes in orbit around the porthole */}
              {[
                { duration: '26s', delay: '-4s', size: 'w-[18%]', reverse: false },
                { duration: '38s', delay: '-19s', size: 'w-[14%]', reverse: true },
                { duration: '31s', delay: '-11s', size: 'w-[10%]', reverse: false },
              ].map((orbit, idx) => (
                <div
                  key={idx}
                  className="je-orbit absolute inset-[-7%] pointer-events-none"
                  style={{ animationDuration: orbit.duration, animationDelay: orbit.delay, animationDirection: orbit.reverse ? 'reverse' : 'normal' }}
                  aria-hidden="true"
                >
                  <img
                    src="/images/products/tube-cutout.webp"
                    alt=""
                    width={1100}
                    height={1199}
                    className={`je-tumble absolute left-1/2 top-0 -ml-[6%] -mt-[6%] ${orbit.size}`}
                    style={{ animationDuration: `${7 + idx * 3}s` }}
                  />
                </div>
              ))}

              <div className="je-spin-hover absolute left-[-5%] lg:left-[-12%] bottom-[-14%] w-[62%] lg:w-[64%]">
                <img
                  src="/images/products/tube-cutout.webp"
                  alt="Jesse A. Eisenbalm premium beeswax lip balm tube - Limited Edition Release 001"
                  width={1100}
                  height={1199}
                  fetchPriority="high"
                  className="je-float je-tube-shadow w-full h-auto"
                />
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Product Section */}
      <section id="product" className="relative py-24 lg:py-32 px-6 bg-paper scroll-reveal scroll-snap-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            {products.map((product) => {
              const currentImage = selectedImage[product.id] || product.images[0];
              return (
                <React.Fragment key={product.id}>
                  <div className="order-2 md:order-1">
                    <div className="flex flex-col-reverse lg:flex-row gap-4">
                      <div className="flex lg:flex-col gap-3">
                        {product.images.map((img, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedImage({ ...selectedImage, [product.id]: img })}
                            className={`w-20 h-20 bg-cream overflow-hidden border transition-all duration-300 luxury-focus ${
                              currentImage === img ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'
                            }`}
                            aria-label={`View product image ${idx + 1}`}
                          >
                            <img src={img} alt={`Jesse A. Eisenbalm lip balm - angle ${idx + 1} of 3`} width={80} height={80} loading="lazy" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>

                      <div className="relative flex-1 aspect-square bg-cream overflow-hidden image-reveal scroll-reveal">
                        <img
                          src={currentImage}
                          alt="Jesse A. Eisenbalm premium beeswax lip balm tube - Limited Edition Release 001"
                          width={1024}
                          height={1024}
                          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="order-1 md:order-2">
                    <div className="relative bg-white border border-ink/15 p-8 lg:p-12 shadow-[0_40px_70px_-50px_rgba(21,18,14,0.45)]">
                      <div className="mb-8 pb-8 border-b border-dashed border-ink/25">
                        <p className="je-eyebrow mb-5">LIP CARE</p>
                        <h2 className="je-label text-2xl lg:text-3xl text-ink mb-2">{product.name}</h2>
                        <p className="font-display italic text-2xl text-ink/70 mb-6">{product.subtitle}</p>
                        <div className="flex items-end justify-between gap-6">
                          <p className="font-mono text-xs tracking-[0.12em] text-ink/60">{product.volume}</p>
                          <p className="font-display text-5xl text-ink leading-none">
                            ${product.price}
                          </p>
                        </div>
                      </div>

                      <div className="mb-8">
                        <p className="text-base leading-relaxed text-ink/80 mb-6">
                          {product.description}
                        </p>
                        <div className="space-y-3">
                          {product.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center text-sm text-ink/75">
                              <span className="je-hex-dot mr-3"></span>
                              {feature}
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        className="luxury-button je-btn w-full bg-ink text-cream py-4 text-sm font-bold tracking-[0.2em] hover:bg-brand-cyan hover:text-white transition-all luxury-focus"
                      >
                        ADD TO CART
                      </button>

                      <p className="font-mono text-[11px] leading-relaxed text-center text-ink/55 mt-6 pt-6 border-t border-dashed border-ink/25">
                        Prescription: Your lips are currently as parched as a concrete balcony in July.
                      </p>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rolling tube conveyor */}
      <div className="je-conveyor bg-paper" aria-hidden="true">
        <div className="je-conveyor-track">
          {Array.from({ length: 16 }).map((_, i) => (
            <img
              key={i}
              src="/images/products/tube-cutout.webp"
              alt=""
              width={1100}
              height={1199}
              loading="lazy"
              className="je-roll"
              style={{ animationDelay: `${-(i % 8) * 0.45}s` }}
            />
          ))}
        </div>
      </div>

      {/* From the Journal Section */}
      <section id="journal" className="py-24 lg:py-32 px-6 bg-cream scroll-snap-section scroll-reveal">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-14">
            <div>
              <p className="je-eyebrow mb-5">FROM THE JOURNAL</p>
              <h2 className="text-5xl md:text-6xl text-ink">Latest Reads</h2>
              <p className="text-lg text-ink/65 mt-4 max-w-xl">Thoughts on staying human in an increasingly automated world</p>
            </div>
            <Link
              to="/blog"
              className="hidden md:inline-flex items-center font-mono text-xs tracking-[0.2em] text-ink/70 hover:text-ink transition-colors gap-1.5 border-b border-ink/30 pb-1"
            >
              ALL POSTS <ChevronRight size={14} />
            </Link>
          </div>

          {postsLoading ? (
            /* Skeleton */
            <div className="grid md:grid-cols-3 gap-10">
              {[0,1,2].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-ink/10 mb-6" />
                  <div className="h-3 bg-ink/10 rounded w-1/3 mb-3" />
                  <div className="h-5 bg-ink/10 rounded w-3/4 mb-3" />
                  <div className="h-3 bg-ink/10 rounded w-full mb-2" />
                  <div className="h-3 bg-ink/10 rounded w-4/5" />
                </div>
              ))}
            </div>
          ) : latestPosts.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-10">
              {latestPosts.map((post, idx) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group clip-reveal scroll-reveal"
                  style={{ transitionDelay: `${idx * 0.15}s` }}
                >
                  <div className="relative aspect-[4/3] mb-6 overflow-hidden bg-sand/40">
                    {post.cover_image ? (
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sand/40 to-sand flex items-center justify-center">
                        <span className="font-mono text-xs tracking-[0.2em] text-ink/50 uppercase">Journal</span>
                      </div>
                    )}
                  </div>
                  {post.tags?.length > 0 && (
                    <p className="font-mono text-[11px] tracking-[0.2em] text-honey-deep mb-3 uppercase">{post.tags[0]}</p>
                  )}
                  <h3 className="font-display text-2xl text-ink mb-3 leading-snug underline-offset-4 decoration-1 group-hover:underline">{post.title}</h3>
                  {post.excerpt && (
                    <p className="text-sm text-ink/65 leading-relaxed mb-4 line-clamp-3">{post.excerpt}</p>
                  )}
                  <p className="font-mono text-[11px] tracking-wide text-ink/45">
                    {new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            /* No posts yet — keep visible placeholder */
            <div className="grid md:grid-cols-3 gap-10">
              {[
                { scene: "saguaro", category: "PHILOSOPHY", title: "Why Rituals Matter in a Digital Age", excerpt: "In an era of automation and AI-generated everything, small acts of self-care become revolutionary." },
                { scene: "night", category: "INGREDIENTS OF LIFE", title: "The Modern Memento Mori", excerpt: "Let's face it, you're going to die some day. Lip balm is the small ritual that walks you back home." },
                { scene: "dawn", category: "CULTURE", title: "Stop. Breathe. Balm.", excerpt: "Three words. One ritual. A daily reminder that being human is enough." }
              ].map((post, idx) => (
                <article key={idx} className="group clip-reveal scroll-reveal" style={{ transitionDelay: `${idx * 0.15}s` }}>
                  <div className="relative aspect-[4/3] mb-6 overflow-hidden bg-sand/40">
                    <DesertScene name={post.scene} className="w-full h-full transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="font-mono text-[11px] tracking-[0.2em] text-honey-deep mb-3">{post.category}</p>
                  <h3 className="font-display text-2xl text-ink mb-3 leading-snug">{post.title}</h3>
                  <p className="text-sm text-ink/65 leading-relaxed mb-4">{post.excerpt}</p>
                </article>
              ))}
            </div>
          )}

          <div className="text-center mt-12 lg:hidden">
            <Link to="/blog" className="font-mono text-xs tracking-[0.2em] text-ink/70 hover:text-ink transition-colors">
              VIEW ALL POSTS →
            </Link>
          </div>
        </div>
      </section>

      {/* Product Benefits Section */}
      <section className="relative py-24 lg:py-32 px-6 bg-ink text-cream scroll-snap-section scroll-reveal overflow-hidden">
        <Honeycomb cols={6} rows={5} r={46} className="pointer-events-none absolute -right-24 -top-24 w-[560px] text-cream/[0.06]" />
        <img
          src="/images/products/tube-cutout.webp"
          alt=""
          aria-hidden="true"
          width={1100}
          height={1199}
          loading="lazy"
          className="je-scroll-tube pointer-events-none absolute right-[-6%] top-[2%] w-[58vw] max-w-[520px] opacity-30 lg:opacity-40"
        />
        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-16 lg:mb-20">
            <p className="je-eyebrow je-eyebrow--light mb-5">WHY JESSE A. EISENBALM</p>
            <h2 className="text-5xl md:text-6xl mb-6">What Sets Us Apart</h2>
            <p className="text-lg text-cream/60 max-w-2xl mx-auto">Dry heat. Moist lips. We solved the equation so you don't have to.</p>
          </div>

          <div className="grid md:grid-cols-3 border-t border-cream/15">
            {[
              {
                title: "Epidermal Lipid Repair",
                description: "Petrolatum-free. Paraben-free. Petroleum-free. Existential-dread-free. Our beeswax formula forms a bio-compatible barrier against transepidermal water loss — and the cold, dry air of corporate indifference.",
                detail: "The Science",
                Icon: FlaskConical
              },
              {
                title: "100% Charity Proceeds",
                description: "We removed profit incentives entirely. Every dollar goes to charity. This means every formulation decision prioritizes your lip health over shareholder anxiety. You're welcome.",
                detail: "The Mission",
                Icon: HeartHandshake
              },
              {
                title: "Hand Numbered. Collectible.",
                description: "Release 001 is individually numbered for verifiable authenticity. You're not buying commodity product — you're acquiring a numbered edition of thoughtfully over-engineered lip care.",
                detail: "The Flex",
                Icon: Gem
              }
            ].map((benefit, idx) => (
              <div
                key={idx}
                className="scroll-reveal pt-10 pb-4 md:px-10 md:first:pl-0 md:last:pr-0 border-b md:border-b-0 md:border-l md:first:border-l-0 border-cream/15"
                style={{ transitionDelay: `${idx * 0.1}s` }}
              >
                <HexBadge className="text-honey mb-8">
                  <benefit.Icon size={20} strokeWidth={1.4} aria-hidden="true" />
                </HexBadge>
                <p className="font-mono text-[11px] tracking-[0.24em] text-honey mb-4">{benefit.detail}</p>
                <h3 className="font-display text-3xl leading-tight mb-5">{benefit.title}</h3>
                <p className="text-base font-normal leading-relaxed text-cream/70">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section data-je-live className="relative pt-24 lg:pt-32 pb-40 lg:pb-48 px-6 bg-sand scroll-snap-section scroll-reveal overflow-hidden">
        <img
          src="/images/products/tube-cutout.webp"
          alt=""
          aria-hidden="true"
          width={1100}
          height={1199}
          loading="lazy"
          className="je-periscope pointer-events-none absolute bottom-0 right-[4%] lg:right-[10%] w-44 lg:w-72"
        />
        <img
          src="/images/products/tube-cutout.webp"
          alt=""
          aria-hidden="true"
          width={1100}
          height={1199}
          loading="lazy"
          className="je-periscope je-periscope--b pointer-events-none absolute bottom-0 left-[3%] lg:left-[9%] w-32 lg:w-52"
        />
        <DuneEdge className="pointer-events-none absolute bottom-0 left-0 w-full h-24 lg:h-32 text-[#D9B37E]" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="mb-10">
            <p className="je-eyebrow mb-5">STAY HUMAN</p>
            <h2 className="text-5xl md:text-7xl text-ink mb-6">Get Diagnosed</h2>
            <p className="text-lg text-ink/75 leading-relaxed max-w-2xl mx-auto mb-4">
               Subscribe for early access to new releases, unsolicited lip care advice, and the occasional existential dispatch from the desert.
            </p>
            <p className="text-base text-ink/60">
              Your lips are currently as parched as your last attempt at small talk. We can help with one of those.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="max-w-lg mx-auto mb-6">
            <div className="flex gap-3 flex-col sm:flex-row">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="je-btn flex-1 px-7 py-4 bg-paper border border-ink/20 focus:border-ink focus:outline-none transition-colors text-sm tracking-wide luxury-focus placeholder:text-ink/45"
              />
              <button
                type="submit"
                className="luxury-button je-btn bg-ink text-cream px-9 py-4 text-sm font-bold tracking-[0.2em] hover:bg-brand-cyan hover:text-white transition-all luxury-focus whitespace-nowrap"
              >
                SUBSCRIBE
              </button>
            </div>
            {newsletterStatus === 'success' && (
              <p className="text-sm text-green-800 mt-4 fade-in">✓ Welcome to the movement. Check your inbox for confirmation.</p>
            )}
          </form>

          <p className="text-xs text-ink/55 leading-relaxed">
            By subscribing, you agree to receive marketing emails. Unsubscribe anytime with one click.
          </p>
        </div>
      </section>

      {/* Hexagonal Campaign Grid */}
      <section className="py-24 lg:py-32 px-6 bg-paper scroll-snap-section scroll-reveal overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="je-eyebrow mb-5">THE CAMPAIGN</p>
            <h2 className="text-5xl md:text-6xl text-ink mb-6">Official Sponsor of the Desert.</h2>
            <p className="text-lg text-ink/65 max-w-2xl mx-auto">We took the driest brand on earth to the thirstiest place on earth. From 12 units to 120,000.</p>
          </div>

          <div className="hex-grid scroll-reveal">
            {["dawn", "tube", "mesa", "bee", "comb", "heat", "saguaro", "night"].map((scene, idx) => (
              <div
                key={scene}
                className="hex-item group"
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                <div className="hex-shape">
                  <DesertScene name={scene} className="hex-img transition-transform duration-700 group-hover:scale-110" />
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <a
              href="https://www.linkedin.com/company/108396769/"
              target="_blank"
              rel="noopener noreferrer"
              className="luxury-button je-btn inline-block border border-ink text-ink px-10 py-4 text-sm font-bold tracking-[0.2em] hover:bg-brand-cyan hover:text-white hover:border-brand-cyan transition-all luxury-focus"
            >
              FOLLOW US
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 lg:py-32 px-6 bg-cream scroll-snap-section scroll-reveal">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <LipBalmIcon size={64} className="opacity-90" />
            </div>
            <p className="je-eyebrow mb-5">WHY CHOOSE US</p>
            <h2 className="text-5xl md:text-6xl text-ink mb-6">Engineered for Biology.</h2>
            <p className="text-lg text-ink/65 max-w-2xl mx-auto">Humans design for vibes. We designed for your actual lips.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-ink/15">
            {[
              { Icon: Hexagon, title: "Pure Beeswax", desc: "No petroleum. No parabens. No synthetic fragrances. Just beeswax and the faint scent of moral superiority." },
              { Icon: Sun, title: "Desert Tested", desc: "Formulated for xeric environments. Also works in offices with aggressive air conditioning." },
              { Icon: Feather, title: "Ethically Made", desc: "100% cruelty-free. No animals were harmed. Several marketing interns were mildly inconvenienced." },
              { Icon: Hash, title: "Hand Numbered", desc: "Each tube is individually numbered. Because your lips deserve a serial number, apparently." }
            ].map((feature, idx) => (
              <div
                key={idx}
                className="group p-8 lg:p-10 border-r border-b border-ink/15 bg-cream hover:bg-white transition-colors duration-500 scroll-reveal"
                style={{ transitionDelay: `${idx * 0.1}s` }}
              >
                <HexBadge className="text-ink mb-8 transition-colors duration-500 group-hover:text-honey">
                  <feature.Icon size={20} strokeWidth={1.4} aria-hidden="true" />
                </HexBadge>
                <h3 className="font-display text-2xl text-ink mb-3">{feature.title}</h3>
                <p className="text-sm text-ink/65 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section id="philosophy" data-je-live className="py-28 lg:py-36 px-6 relative overflow-hidden scroll-snap-section min-h-screen flex items-center bg-dusk">
        <NightDesert className="absolute inset-0 w-full h-full" />
        <img
          src="/images/products/tube-cutout.webp"
          alt=""
          aria-hidden="true"
          width={1100}
          height={1199}
          loading="lazy"
          className="je-comet pointer-events-none absolute w-28 lg:w-48"
        />
        <img
          src="/images/products/tube-cutout.webp"
          alt=""
          aria-hidden="true"
          width={1100}
          height={1199}
          loading="lazy"
          className="je-comet je-comet--b pointer-events-none absolute w-20 lg:w-32"
        />

        <div className="relative z-10 max-w-6xl mx-auto text-cream w-full">
          <div className="text-center mb-16 lg:mb-20">
            <p className="je-eyebrow je-eyebrow--light mb-5">PHILOSOPHY</p>
            <h2 className="text-6xl md:text-7xl">The Human Ritual</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-cream/15 border border-cream/15 mb-20">
            <div className="text-center px-8 py-12 bg-[#151228]/80 backdrop-blur-sm">
              <HexBadge className="text-honey mb-6">
                <Octagon size={22} strokeWidth={1.4} aria-hidden="true" />
              </HexBadge>
              <h3 className="font-mono text-xl font-bold mb-4 tracking-[0.3em]">STOP</h3>
              <p className="text-sm text-cream/75 leading-relaxed max-w-xs mx-auto">
                Close the tab. Put down the phone. Your Slack messages will survive without you for ten seconds. Probably.
              </p>
            </div>

            <div className="text-center px-8 py-12 bg-[#151228]/80 backdrop-blur-sm">
              <HexBadge className="text-honey mb-6">
                <Wind size={22} strokeWidth={1.4} aria-hidden="true" />
              </HexBadge>
              <h3 className="font-mono text-xl font-bold mb-4 tracking-[0.3em]">BREATHE</h3>
              <p className="text-sm text-cream/75 leading-relaxed max-w-xs mx-auto">
                Inhale. Exhale. Feel your heart rate drop from "quarterly review" to "merely overwhelmed." Progress.
              </p>
            </div>

            <div className="text-center px-8 py-12 bg-[#151228]/80 backdrop-blur-sm">
              <HexBadge className="text-honey mb-6">
                <LipBalmIcon size={30} color="white" />
              </HexBadge>
              <h3 className="font-mono text-xl font-bold mb-4 tracking-[0.3em]">BALM</h3>
              <p className="text-sm text-cream/75 leading-relaxed max-w-xs mx-auto">
                Apply with the gravitas of a scientific procedure. This isn't a filter. It's a diagnosis. And also lip balm.
              </p>
            </div>
          </div>

          <div className="max-w-5xl mx-auto text-center">
            <div className="flex justify-center mb-8">
              <LipBalmIcon size={48} color="white" className="opacity-70" />
            </div>
            <p className="text-3xl md:text-4xl lg:text-5xl font-normal italic text-cream leading-tight font-display">
              "We aren't selling chapstick. We're selling relief."
            </p>
            <p className="font-mono text-xs text-cream/50 mt-8 tracking-wide">(An AI wrote this line. We kept it because it was right.)</p>
          </div>
        </div>
      </section>

      {/* Cart Sidebar */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setIsCartOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 z-10">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold tracking-wide">SHOPPING CART</h2>
                <button onClick={() => setIsCartOpen(false)} className="hover:text-gray-600 transition" aria-label="Close cart">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="p-12 text-center">
                <ShoppingCart size={48} strokeWidth={1} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Your cart is empty</p>
              </div>
            ) : (
              <>
                <div className="p-6 space-y-6">
                  {cart.map((item) => (
                    <div key={item.id} className="flex space-x-4 pb-6 border-b border-gray-200">
                      <img src={item.image} alt={item.name} className="w-24 h-24 object-cover bg-gray-50" />
                      <div className="flex-1">
                        <h3 className="font-medium text-sm mb-1">{item.name}</h3>
                        <p className="text-sm text-gray-600 mb-3">${item.price}</p>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-12 h-12 border border-gray-300 hover:border-black transition text-sm"
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="text-sm w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-12 h-12 border border-gray-300 hover:border-black transition text-sm"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-black transition"
                        aria-label="Remove item"
                      >
                        <X size={18} strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span className="text-green-600">Free</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleCheckout}
                    disabled={isProcessing}
                    className="w-full bg-black text-white py-4 text-sm tracking-widest hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? 'PROCESSING...' : 'CHECKOUT'}
                  </button>
                  <p className="text-xs text-center text-gray-500 mt-3">Secure payment</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="contact" className="bg-ink text-cream py-16 px-6" role="contentinfo">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <h3 className="text-sm tracking-widest mb-6">CONTACT</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                For inquiries, please reach out through our LinkedIn page or email us.
              </p>
            </div>

            <div>
              <h3 className="text-sm tracking-widest mb-6">FOLLOW OR TALK TO US</h3>
              <div className="space-y-2">
                <a href="https://www.linkedin.com/company/108396769/" target="_blank" rel="noopener noreferrer" className="block text-sm text-gray-300 hover:text-white transition py-1">LinkedIn</a>
                <a href="mailto:contact@jesseaeisenbalm.com?subject=Inquiry&body=Hello, I would like to..." className="block text-sm text-gray-300 hover:text-white transition py-1">Email Us</a>
              </div>
            </div>

            <div>
              <h3 className="text-sm tracking-widest mb-6">PHILOSOPHY</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Premium natural lip care for humans. Stay present, stay human, stay moisturized.
              </p>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400 tracking-widest">&copy; 2026 JESSE A. EISENBALM. ALL RIGHTS RESERVED.</p>
            <div className="flex gap-4">
              <Link to="/about" className="text-sm text-gray-400 hover:text-white transition tracking-widest px-2 py-3">
                ABOUT
              </Link>
              <Link to="/faq" className="text-sm text-gray-400 hover:text-white transition tracking-widest px-2 py-3">
                FAQ
              </Link>
              <Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-white transition tracking-widest px-2 py-3">
                PRIVACY POLICY
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}