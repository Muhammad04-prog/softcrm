import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Mail, 
  Lock, 
  Info, 
  Landmark, 
  User, 
  Loader2, 
  ArrowRight, 
  CheckCircle2, 
  DollarSign, 
  Layers, 
  Users, 
  Activity, 
  Database, 
  Sparkles, 
  HelpCircle, 
  ChevronDown, 
  Play, 
  FileText,
  ShieldCheck,
  Zap,
  Star,
  TrendingUp,
  Shield,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { UserProfile } from '../types';
import LoginView from './LoginView';
import SignupView from './SignupView';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';

interface LandingViewProps {
  onLoginSuccess: (user: UserProfile) => void;
}

// Deep 3D Tilt Card — aggressive perspective with inner depth layers
function Card3D({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [22, -22]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-22, 22]);
  const shadowX = useTransform(x, [-0.5, 0.5], ['-30px', '30px']);
  const shadowY = useTransform(y, [-0.5, 0.5], ['-20px', '20px']);
  const springRotateX = useSpring(rotateX, { stiffness: 200, damping: 25 });
  const springRotateY = useSpring(rotateY, { stiffness: 200, damping: 25 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [x, y]);

  const handleMouseLeave = useCallback(() => { x.set(0); y.set(0); }, [x, y]);

  return (
    <div style={{ perspective: '1200px' }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          transformStyle: 'preserve-3d',
          filter: `drop-shadow(${shadowX.get()} ${shadowY.get()} 60px rgba(52,211,153,0.35))`
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

// Glowing Orb
function GlowOrb({ size, color, x, y, delay, duration }: { size: number; color: string; x: string; y: string; delay: number; duration: number }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size, height: size, left: x, top: y,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: 'blur(1px)'
      }}
      animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

// 3D Floating Ring
function Ring3D({ size, color, rotateStart, delay }: { size: number; color: string; rotateStart: number; delay: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none rounded-full"
      style={{
        width: size, height: size,
        border: `1.5px solid ${color}`,
        left: '50%', top: '50%',
        marginLeft: -size / 2, marginTop: -size / 2,
        transformStyle: 'preserve-3d',
        boxShadow: `0 0 20px ${color}40, inset 0 0 20px ${color}20`
      }}
      animate={{ rotateX: [rotateStart, rotateStart + 360], rotateY: [0, 180] }}
      transition={{ duration: 12 + delay, delay, repeat: Infinity, ease: 'linear' }}
    />
  );
}

// Animated Grid Line Background
function AnimatedGrid() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ opacity: 0.07 }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid3d" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#34d399" strokeWidth="0.5" />
          </pattern>
          <linearGradient id="gridFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="80%" stopColor="white" stopOpacity="0.2" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="gridMask">
            <rect width="100%" height="100%" fill="url(#gridFade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid3d)" mask="url(#gridMask)" />
      </svg>
    </div>
  );
}

// Floating Particle Component
function FloatingParticle({ delay, x, y, size, color }: { delay: number; x: string; y: string; size: number; color: string }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{ left: x, top: y, width: size, height: size, background: color, boxShadow: `0 0 ${size * 3}px ${color}` }}
      animate={{ y: [0, -40, 0], x: [0, 15, -8, 0], opacity: [0.4, 1, 0.4], scale: [1, 1.3, 1] }}
      transition={{ duration: 5 + delay, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export default function LandingView({ onLoginSuccess }: LandingViewProps) {
  const { t } = useTranslation();
  // Views: 'landing' allows exploring features; 'login'/'register' handles auth
  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'register'>('landing');
  


  // Health check state to check if Render API is awake
  const [apiHealth, setApiHealth] = useState<'online' | 'probing' | 'waking'>('probing');
  const [apiPing, setApiPing] = useState<number | null>(null);

  // Interactive sandbox tool state
  const [sandboxBill, setSandboxBill] = useState(120);
  const [sandboxContributors, setSandboxContributors] = useState(3);
  const [sandboxLender, setSandboxLender] = useState<'you' | 'other'>('you');
  const [sandboxCustomName, setSandboxCustomName] = useState('Sarah Davis');
  const [sandboxTab, setSandboxTab] = useState<'calculator' | 'preview'>('calculator');

  // Interactive Mock Dashboard state
  const [mockLendings, setMockLendings] = useState([
    { id: 1, contact: 'Emma Stone', description: 'Cozy Dinner Shared', amount: 45, date: 'Today', paid: false },
    { id: 2, contact: 'James Cole', description: 'Concert Tickets', amount: 95, date: 'Yesterday', paid: false },
    { id: 3, contact: 'Sophia Miller', description: 'Office Coffee Run', amount: 12.5, date: '2 days ago', paid: true }
  ]);

  // General FAQ expanded state
  const [faqExpanded, setFaqExpanded] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: false
  });

  // Calculate sandbox outputs
  const calculatedSplitShare = sandboxBill / Math.max(sandboxContributors, 1);

  // Fetch API Health on load
  useEffect(() => {
    const checkHealth = async () => {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout
        
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'https://debt-ggcq.onrender.com'}/health`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (res.status === 200) {
          setApiPing(Date.now() - startTime);
          setApiHealth('online');
        } else {
          setApiHealth('waking');
        }
      } catch (err) {
        // Fallback checks or server cold starting
        setApiHealth('waking');
      }
    };
    checkHealth();
  }, [viewMode]);

  const toggleFaq = (index: number) => {
    setFaqExpanded(prev => ({ ...prev, [index]: !prev[index] }));
  };



  const selectSandboxPreset = (amount: number, friends: number, name: string) => {
    setSandboxBill(amount);
    setSandboxContributors(friends);
    setSandboxCustomName(name);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary selection:bg-success-emerald/20 font-sans overflow-x-hidden relative transition-colors duration-300" id="softcrm-landing-page">
      
      {/* Animated mesh gradient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[700px] bg-gradient-radial from-success-emerald/12 via-transparent to-transparent"
        />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -20, 0], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute top-[200px] right-[-100px] w-[600px] h-[600px] bg-indigo-500/10 blur-[100px] rounded-full"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 25, 0], opacity: [0.04, 0.08, 0.04] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          className="absolute bottom-[200px] left-[-50px] w-[500px] h-[500px] bg-blue-500/8 blur-[120px] rounded-full"
        />
        {/* Floating particles */}
        <FloatingParticle delay={0} x="10%" y="15%" size={4} color="rgba(52,211,153,0.5)" />
        <FloatingParticle delay={1} x="85%" y="10%" size={3} color="rgba(99,102,241,0.5)" />
        <FloatingParticle delay={2} x="5%" y="60%" size={5} color="rgba(52,211,153,0.3)" />
        <FloatingParticle delay={0.5} x="90%" y="40%" size={3} color="rgba(99,102,241,0.4)" />
        <FloatingParticle delay={3} x="50%" y="5%" size={2} color="rgba(52,211,153,0.4)" />
        <FloatingParticle delay={1.5} x="70%" y="70%" size={4} color="rgba(96,165,250,0.4)" />
        <FloatingParticle delay={2.5} x="20%" y="80%" size={3} color="rgba(52,211,153,0.35)" />
        <FloatingParticle delay={0.8} x="60%" y="20%" size={2} color="rgba(251,191,36,0.3)" />
      </div>

      {/* Dynamic Fixed Premium Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-primary/95 border-b border-border-subtle/85 backdrop-blur-md px-4 sm:px-8 py-3 flex items-center justify-between transition-colors duration-200">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
          
          {/* Brand Logo & Server Status Pill */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => {
              setViewMode('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
              <span className="w-8 h-8 rounded-lg bg-success-emerald/15 border border-success-emerald/30 flex items-center justify-center text-success-emerald font-heading font-black text-sm tracking-tighter">
                S
              </span>
              <span className="font-display font-extrabold text-sm tracking-wide bg-gradient-to-r from-success-emerald via-success-emerald-light to-info-blue bg-clip-text text-transparent uppercase select-none">
                Softcrm
              </span>
            </div>
            
            {/* Health Indicator Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-bg-raised/75 border border-border-subtle/45">
              <span className="flex h-1.5 w-1.5 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  apiHealth === 'online' ? 'bg-success-emerald' : 'bg-amber-400'
                }`} />
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                  apiHealth === 'online' ? 'bg-success-emerald' : 'bg-amber-400'
                }`} />
              </span>
              <span className="text-[10px] font-mono font-medium text-text-muted select-none">
                {apiHealth === 'online' ? `${t('landing.dbStatus')}: Active (${apiPing || 45}ms)` : `${t('landing.dbStatus')}: Off`}
              </span>
            </div>
          </div>

          {/* Center Navigation Links - Desktop Only */}
          <div className="hidden lg:flex items-center gap-6">
            <button 
              onClick={() => {
                setViewMode('landing');
                setTimeout(() => {
                  const targetEl = document.getElementById('sandbox-estimator-tool');
                  if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              className="text-xs font-semibold text-text-muted hover:text-text-primary transition-colors cursor-pointer bg-transparent border-none outline-none"
            >
              {t('landing.estimator')}
            </button>
            <button 
              onClick={() => {
                const targetEl = document.getElementById('auth-card-anchor');
                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-semibold text-text-muted hover:text-text-primary transition-colors cursor-pointer bg-transparent border-none outline-none"
            >
              {t('landing.signUpForm')}
            </button>
          </div>

          {/* Right Action Stack: Language, Theme, & Authentication CTAs */}
          <div className="flex items-center gap-3">
            
            {/* Language Switcher Button (Zustand Global State integrated) */}
            <LanguageSwitcher />

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* Divider lines */}
            <span className="h-4 w-px bg-border-subtle/70 hidden sm:inline" />

            {/* Authentication buttons */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setViewMode('login');
                  const targetEl = document.getElementById('auth-card-anchor');
                  if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs font-bold text-text-muted hover:text-text-primary transition-colors cursor-pointer px-2 py-1.5 bg-transparent border-none outline-none"
              >
                {t('landing.signIn')}
              </button>
              <button 
                onClick={() => {
                  setViewMode('register');
                  const targetEl = document.getElementById('auth-card-anchor');
                  if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hidden sm:inline-block px-3 py-1.5 bg-success-emerald text-white hover:bg-success-emerald/90 text-xs font-bold rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-success-emerald/40 cursor-pointer border-none outline-none"
              >
                {t('landing.signUp')}
              </button>
            </div>

          </div>

        </div>
      </nav>
      
      {/* Space buffer to prevent fixed navbar from covering the hero upper boundaries */}
      <div className="h-16" />

      {/* Primary Landing Page Container */}
      <AnimatePresence mode="wait">
        {viewMode === 'landing' ? (
          <motion.div 
            key="landing-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="pb-24"
          >
             {/* HER0 AREA */}
            <motion.header 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.12 }
                }
              }}
              className="max-w-6xl mx-auto px-4 pt-16 md:pt-24 text-center select-none"
            >
              <motion.div 
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 15 },
                  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 160, damping: 15 } }
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-emerald/10 border border-success-emerald/20 text-success-emerald text-xs font-semibold mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>{t('landing.sqlDbTag')}</span>
              </motion.div>

              <motion.h1 
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 14 } }
                }}
                className="font-heading font-extrabold text-4xl sm:text-5xl md:text-6xl text-text-primary tracking-tight max-w-4xl mx-auto leading-[1.1] mb-6"
              >
                {t('landing.heroHeading')} <br/>
                <span className="bg-gradient-to-r from-success-emerald via-success-emerald-light to-info-blue bg-clip-text text-transparent">
                  {t('landing.heroSubheading')}
                </span>
              </motion.h1>

              <motion.p 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 16 } }
                }}
                className="text-sm sm:text-base md:text-lg text-text-muted max-w-2xl mx-auto leading-relaxed mb-10"
              >
                {t('landing.heroDesc')}
              </motion.p>

              {/* Call to Actions */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 16 } }
                }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-12"
              >
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(52,211,153,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setViewMode('register')}
                  className="w-full sm:w-auto px-8 py-3.5 bg-success-emerald text-white dark:text-[#141414] hover:bg-success-emerald-light rounded-xl font-heading font-bold text-sm transition-all shadow-lg shadow-success-emerald/20 flex items-center justify-center gap-2 group cursor-pointer border-none outline-none"
                >
                  <span>{t('landing.buildFree')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  href="#sandbox-estimator-tool"
                  className="w-full sm:w-auto px-8 py-3.5 bg-bg-card border border-border-subtle hover:border-text-primary text-text-primary rounded-xl font-heading font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-bg-raised"
                >
                  <Play className="w-3.5 h-3.5 text-success-emerald fill-success-emerald" />
                  <span>{t('landing.trySandbox')}</span>
                </motion.a>
              </motion.div>

              {/* CINEMATIC 3D HERO SCENE */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 60, scale: 0.9 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 70, damping: 18, delay: 0.4 } }
                }}
                className="mb-16 relative px-2 sm:px-4"
              >
                {/* Perspective scene wrapper */}
                <div className="relative max-w-4xl mx-auto" style={{ perspective: '2000px', perspectiveOrigin: '50% 30%' }}>
                  
                  {/* Animated rings behind the card */}
                  <div className="absolute inset-0 pointer-events-none" style={{ transform: 'translateZ(-200px)', transformStyle: 'preserve-3d' }}>
                    <Ring3D size={480} color="rgba(52,211,153,0.35)" rotateStart={30} delay={0} />
                    <Ring3D size={580} color="rgba(99,102,241,0.25)" rotateStart={-20} delay={2} />
                    <Ring3D size={360} color="rgba(96,165,250,0.2)" rotateStart={60} delay={4} />
                  </div>

                  {/* Floating glowing orbs */}
                  <div className="absolute inset-0 pointer-events-none overflow-visible">
                    <GlowOrb size={80} color="rgba(52,211,153,0.8)" x="-5%" y="10%" delay={0} duration={4} />
                    <GlowOrb size={60} color="rgba(99,102,241,0.8)" x="95%" y="20%" delay={1.5} duration={5} />
                    <GlowOrb size={50} color="rgba(96,165,250,0.7)" x="85%" y="70%" delay={3} duration={3.5} />
                    <GlowOrb size={40} color="rgba(52,211,153,0.6)" x="5%" y="75%" delay={2} duration={6} />
                  </div>

                  {/* THE MAIN 3D CARD */}
                  <Card3D className="w-full">
                    <div
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative rounded-2xl overflow-visible"
                    >
                      {/* Card shadow plane (behind) */}
                      <div
                        style={{ transform: 'translateZ(-60px) scale(0.92)', filter: 'blur(30px)' }}
                        className="absolute inset-0 bg-success-emerald/40 rounded-2xl pointer-events-none"
                      />

                      {/* Back layer — accent glow */}
                      <div
                        style={{ transform: 'translateZ(-20px)' }}
                        className="absolute inset-2 bg-gradient-to-br from-success-emerald/20 via-indigo-500/10 to-blue-500/20 rounded-2xl blur-sm pointer-events-none"
                      />

                      {/* Main card face */}
                      <div
                        style={{ transform: 'translateZ(0px)', transformStyle: 'preserve-3d' }}
                        className="relative bg-[#0d1117] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                      >
                        {/* Top neon line */}
                        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-success-emerald to-transparent" />
                        {/* Right neon line */}
                        <div className="absolute top-0 bottom-0 right-0 w-[1px] bg-gradient-to-b from-success-emerald/80 via-transparent to-indigo-500/60" />

                        {/* Grid background inside card */}
                        <AnimatedGrid />

                        <div className="relative z-10 p-5 md:p-7">
                          {/* Window chrome */}
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                              <div className="flex gap-1.5">
                                <motion.div whileHover={{ scale: 1.3 }} className="w-3 h-3 rounded-full bg-[#FF5F57] shadow-[0_0_8px_#FF5F57]" />
                                <motion.div whileHover={{ scale: 1.3 }} className="w-3 h-3 rounded-full bg-[#FFBD2E] shadow-[0_0_8px_#FFBD2E]" />
                                <motion.div whileHover={{ scale: 1.3 }} className="w-3 h-3 rounded-full bg-[#28CA41] shadow-[0_0_8px_#28CA41]" />
                              </div>
                              <span className="text-[10px] font-mono text-white/40 select-none">softcrm.app · Dashboard</span>
                            </div>
                            <motion.div
                              animate={{ opacity: [1, 0.4, 1] }}
                              transition={{ duration: 1.8, repeat: Infinity }}
                              className="flex items-center gap-1.5 px-2.5 py-1 bg-success-emerald/15 rounded-full border border-success-emerald/40"
                              style={{ transform: 'translateZ(30px)', boxShadow: '0 0 12px rgba(52,211,153,0.4)' }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-success-emerald shadow-[0_0_6px_#34d399]" />
                              <span className="text-[9px] text-success-emerald font-mono font-bold tracking-wide">LIVE</span>
                            </motion.div>
                          </div>

                          {/* Stat cards with depth */}
                          <div className="grid grid-cols-3 gap-3 mb-5">
                            {[
                              { label: 'TOTAL OWED', value: '$1,240', color: '#34d399', icon: TrendingUp, glow: 'rgba(52,211,153,0.5)' },
                              { label: 'CONTACTS', value: '24', color: '#60a5fa', icon: Users, glow: 'rgba(96,165,250,0.5)' },
                              { label: 'SETTLED', value: '89%', color: '#a78bfa', icon: Shield, glow: 'rgba(167,139,250,0.5)' }
                            ].map((stat, i) => (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 + i * 0.15, type: 'spring', stiffness: 200 }}
                                style={{
                                  transform: 'translateZ(25px)',
                                  background: `linear-gradient(135deg, ${stat.glow}15 0%, transparent 100%)`,
                                  border: `1px solid ${stat.glow}40`,
                                  boxShadow: `0 0 20px ${stat.glow}20, inset 0 1px 0 ${stat.glow}20`
                                }}
                                className="rounded-xl p-3 text-left backdrop-blur-sm"
                              >
                                <stat.icon style={{ color: stat.color, width: 14, height: 14, marginBottom: 8, filter: `drop-shadow(0 0 4px ${stat.glow})` }} />
                                <div style={{ color: stat.color, textShadow: `0 0 12px ${stat.glow}` }} className="text-lg font-bold font-mono">{stat.value}</div>
                                <div className="text-[8px] text-white/30 uppercase tracking-widest mt-0.5 font-semibold">{stat.label}</div>
                              </motion.div>
                            ))}
                          </div>

                          {/* Transaction rows */}
                          <div className="space-y-2">
                            {[
                              { name: 'Alex Johnson', amount: '+$45.00', tag: 'Dinner Split', color: '#34d399', glow: 'rgba(52,211,153,0.6)' },
                              { name: 'Maria Garcia', amount: '-$28.50', tag: 'Coffee Run', color: '#f87171', glow: 'rgba(248,113,113,0.5)' },
                              { name: 'Sam Williams', amount: '+$120.00', tag: 'Concert Tickets', color: '#34d399', glow: 'rgba(52,211,153,0.6)' }
                            ].map((row, i) => (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.9 + i * 0.15, type: 'spring', stiffness: 180 }}
                                style={{ transform: 'translateZ(15px)' }}
                                className="flex items-center justify-between p-3 rounded-xl"
                                whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)', translateZ: 30 }}
                                // @ts-ignore
                                css={{ border: '1px solid rgba(255,255,255,0.06)' }}
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    style={{ background: `linear-gradient(135deg, ${row.glow}50, ${row.glow}20)`, border: `1px solid ${row.glow}60`, boxShadow: `0 0 10px ${row.glow}40` }}
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold"
                                  >
                                    <span style={{ color: row.color }}>{row.name[0]}</span>
                                  </div>
                                  <div>
                                    <div className="text-[11px] font-semibold text-white/80">{row.name}</div>
                                    <div className="text-[8px] text-white/30">{row.tag}</div>
                                  </div>
                                </div>
                                <span style={{ color: row.color, textShadow: `0 0 10px ${row.glow}` }} className="text-xs font-mono font-bold">{row.amount}</span>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        {/* Bottom neon bar */}
                        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                      </div>

                      {/* Floating badge: top right — ELEVATED with translateZ */}
                      <motion.div
                        animate={{ y: [0, -12, 0], rotateZ: [-2, 2, -2] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                        style={{
                          transform: 'translateZ(80px)',
                          position: 'absolute',
                          top: '-24px',
                          right: '-20px',
                          background: 'linear-gradient(135deg, #0d1117 0%, #1a2332 100%)',
                          border: '1px solid rgba(52,211,153,0.6)',
                          boxShadow: '0 0 20px rgba(52,211,153,0.5), 0 0 40px rgba(52,211,153,0.2)',
                          borderRadius: '12px',
                          padding: '8px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          zIndex: 20
                        }}
                      >
                        <CheckCircle2 style={{ width: 14, height: 14, color: '#34d399', filter: 'drop-shadow(0 0 4px #34d399)' }} />
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#34d399', letterSpacing: '0.05em' }}>Debt Cleared!</span>
                      </motion.div>

                      {/* Floating badge: bottom left */}
                      <motion.div
                        animate={{ y: [0, 10, 0], rotateZ: [1, -1, 1] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                        style={{
                          transform: 'translateZ(70px)',
                          position: 'absolute',
                          bottom: '-20px',
                          left: '-20px',
                          background: 'linear-gradient(135deg, #0d1117 0%, #1a1a2e 100%)',
                          border: '1px solid rgba(99,102,241,0.6)',
                          boxShadow: '0 0 20px rgba(99,102,241,0.5), 0 0 40px rgba(99,102,241,0.2)',
                          borderRadius: '12px',
                          padding: '8px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          zIndex: 20
                        }}
                      >
                        <Globe style={{ width: 14, height: 14, color: '#818cf8', filter: 'drop-shadow(0 0 4px #818cf8)' }} />
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#818cf8', letterSpacing: '0.05em' }}>Real-time sync</span>
                      </motion.div>

                      {/* Floating badge: bottom right */}
                      <motion.div
                        animate={{ y: [0, -8, 5, 0], rotateZ: [-1, 2, -1] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }}
                        style={{
                          transform: 'translateZ(60px)',
                          position: 'absolute',
                          bottom: '-16px',
                          right: '15%',
                          background: 'linear-gradient(135deg, #0d1117 0%, #1a2332 100%)',
                          border: '1px solid rgba(251,191,36,0.5)',
                          boxShadow: '0 0 16px rgba(251,191,36,0.4)',
                          borderRadius: '10px',
                          padding: '6px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          zIndex: 20
                        }}
                      >
                        <Zap style={{ width: 12, height: 12, color: '#fbbf24', filter: 'drop-shadow(0 0 4px #fbbf24)' }} />
                        <span style={{ fontSize: 9, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.05em' }}>Instant Updates</span>
                      </motion.div>
                    </div>
                  </Card3D>
                </div>

                {/* Massive glow bloom beneath the scene */}
                <div
                  className="absolute pointer-events-none"
                  style={{
                    inset: '-60px',
                    zIndex: -1,
                    background: 'radial-gradient(ellipse at 50% 60%, rgba(52,211,153,0.18) 0%, rgba(99,102,241,0.12) 35%, transparent 70%)',
                    filter: 'blur(40px)'
                  }}
                />
              </motion.div>

              {/* Real-time statistics strip */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 90, damping: 18 } }
                }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-border-subtle/50"
              >
                {[
                  { value: '$200K+', label: t('landing.statsLendings'), color: 'text-text-primary' },
                  { value: '100%', label: t('landing.statsPersistence'), color: 'text-text-primary' },
                  { value: '0.0s', label: t('landing.statsDisputes'), color: 'text-success-emerald' },
                  { value: 'Premium', label: t('landing.statsPremium'), color: 'text-info-blue' }
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.04, borderColor: 'rgba(52,211,153,0.4)' }}
                    className="p-4 bg-bg-card border border-border-subtle/60 rounded-xl text-left shadow-sm transition-all duration-300"
                  >
                    <span className={`block text-2xl font-bold font-heading ${stat.color}`}>{stat.value}</span>
                    <span className="text-[11px] text-text-muted font-medium uppercase tracking-wider">{stat.label}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.header>

            {/* INTERACTIVE DEMO ACCORDION DESIGN */}
            <motion.section 
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
              className="max-w-6xl mx-auto px-4 pt-20"
            >
              <div className="text-center mb-12">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-success-emerald mb-3">{t('landing.demoTitle')}</h2>
                <h3 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight">{t('landing.demoSubtitle')}</h3>
                <p className="text-xs text-text-muted max-w-lg mx-auto mt-2">
                  {t('landing.demoDesc')}
                </p>
              </div>

              <div className="bg-bg-card border border-border-subtle rounded-2xl p-5 md:p-8 shadow-2xl overflow-hidden relative max-w-4xl mx-auto">
                {/* Simulated Header and Stats Area */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-border-subtle/50 mb-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-success-emerald">{t('landing.activeLedger')}</span>
                    <h4 className="font-heading font-semibold text-lg text-text-primary">{t('landing.outstandingBalances')}</h4>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-right">
                      <span className="block text-[10px] uppercase font-extrabold text-text-muted">{t('landing.youAreOwed')}</span>
                      <span className="text-lg font-bold font-mono text-success-emerald">
                        ${mockLendings.filter(i => !i.paid).reduce((sum, item) => sum + item.amount, 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated table */}
                <div className="space-y-3">
                  {mockLendings.map((item) => (
                    <div 
                      key={item.id}
                      className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                        item.paid 
                          ? 'bg-bg-raised/40 border-border-subtle/30 opacity-65' 
                          : 'bg-bg-primary border border-border-subtle hover:border-success-emerald/30 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Sim button checked */}
                        <button
                          onClick={() => {
                            setMockLendings(prev => 
                              prev.map(p => p.id === item.id ? { ...p, paid: !p.paid } : p)
                            );
                          }}
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all cursor-pointer ${
                            item.paid 
                              ? 'bg-success-emerald border-success-emerald text-white dark:text-bg-primary' 
                              : 'border-text-muted/50 hover:border-success-emerald'
                          }`}
                        >
                          {item.paid && <CheckCircle2 className="w-4 h-4 stroke-[3px]" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold ${item.paid ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                              {item.contact}
                            </span>
                            <span className="text-[9px] bg-bg-card text-text-muted px-1.5 py-0.5 rounded border border-border-subtle/40">
                              {item.date}
                            </span>
                          </div>
                          <span className="text-[11px] text-text-muted block mt-0.5">{item.description}</span>
                        </div>
                      </div>

                      <div className="text-right flex items-center gap-4">
                        <div>
                          <span className={`font-mono text-xs font-bold ${item.paid ? 'text-text-muted line-through' : 'text-success-emerald'}`}>
                            ${item.amount.toFixed(2)}
                          </span>
                          <span className="block text-[9px] text-text-muted">
                            {item.paid ? 'Settled Complete' : 'Lent (They Owe)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live notice */}
                <div className="mt-5 p-3 rounded-xl bg-success-emerald/5 border border-success-emerald/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[11px] text-success-emerald/90">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{t('landing.demoSyncNotice')}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setMockLendings([
                        { id: 1, contact: 'Emma Stone', description: 'Cozy Dinner Shared', amount: 45, date: 'Today', paid: false },
                        { id: 2, contact: 'James Cole', description: 'Concert Tickets', amount: 95, date: 'Yesterday', paid: false },
                        { id: 3, contact: 'Sophia Miller', description: 'Office Coffee Run', amount: 12.5, date: '2 days ago', paid: false }
                      ]);
                    }}
                    className="text-[10px] uppercase font-heading font-extrabold text-success-emerald hover:underline cursor-pointer"
                  >
                    {t('landing.resetDemoSim')}
                  </button>
                </div>
              </div>
            </motion.section>

            {/* LIVE INTERACTIVE BILL SPLITTER/SANDBOX SECTION */}
            <motion.section 
              id="sandbox-estimator-tool"
              initial={{ opacity: 0, scale: 0.98, y: 35 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ type: "spring", stiffness: 70, damping: 16 }}
              className="max-w-6xl mx-auto px-4 pt-24 scroll-mt-20"
            >
              <div className="bg-gradient-to-b from-bg-card to-bg-raised border border-border-subtle rounded-3xl p-6 md:p-10 shadow-xl max-w-5xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Left Parameter Panel */}
                  <div className="lg:col-span-5 space-y-6">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-success-emerald">{t('landing.simulatorTitle')}</span>
                      <h3 className="font-heading font-bold text-2xl text-text-primary mt-1">{t('landing.simulatorSubtitle')}</h3>
                      <p className="text-xs text-text-muted mt-2 leading-relaxed">
                        {t('landing.simulatorDesc')}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* Presets Row */}
                      <div>
                        <span className="block text-[10px] font-extrabold uppercase tracking-wide text-text-muted mb-2">{t('landing.presets')}</span>
                        <div className="flex flex-wrap gap-2">
                          <button 
                            onClick={() => selectSandboxPreset(150, 3, 'Sarah Davis')}
                            className="px-2.5 py-1 text-[10px] font-heading font-bold bg-bg-primary border border-border-subtle/80 hover:border-success-emerald/50 hover:bg-bg-card rounded-md transition-all text-text-primary cursor-pointer"
                          >
                            $150 {t('landing.pizzaSplit')} / 3
                          </button>
                          <button 
                            onClick={() => selectSandboxPreset(60, 2, 'David Chen')}
                            className="px-2.5 py-1 text-[10px] font-heading font-bold bg-bg-primary border border-border-subtle/80 hover:border-success-emerald/50 hover:bg-bg-card rounded-md transition-all text-text-primary cursor-pointer"
                          >
                            $60 {t('landing.lunchRun')} / 2
                          </button>
                          <button 
                            onClick={() => selectSandboxPreset(1200, 4, 'Flat Rent Pool')}
                            className="px-2.5 py-1 text-[10px] font-heading font-bold bg-bg-primary border border-border-subtle/80 hover:border-success-emerald/50 hover:bg-bg-card rounded-md transition-all text-text-primary cursor-pointer"
                          >
                            $1200 {t('landing.rentPool')} / 4
                          </button>
                        </div>
                      </div>

                      {/* Bill Size Slider */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{t('landing.totalBill')}</label>
                          <span className="text-sm font-mono font-bold text-success-emerald">${sandboxBill}</span>
                        </div>
                        <input 
                          type="range"
                          min="10"
                          max="2000"
                          step="5"
                          value={sandboxBill}
                          onChange={(e) => setSandboxBill(Number(e.target.value))}
                          className="w-full accent-success-emerald h-1.5 bg-bg-primary rounded-lg cursor-pointer"
                        />
                      </div>

                      {/* Number of Contributors */}
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{t('landing.numContributors')}</label>
                          <span className="text-sm font-mono font-semibold text-text-primary">{sandboxContributors}</span>
                        </div>
                        <input 
                          type="range"
                          min="2"
                          max="12"
                          value={sandboxContributors}
                          onChange={(e) => setSandboxContributors(Number(e.target.value))}
                          className="w-full accent-success-emerald h-1.5 bg-bg-primary rounded-lg cursor-pointer"
                        />
                      </div>

                      {/* Custom Friend Name */}
                      <div>
                        <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1.5">{t('landing.selectCreditor')}</label>
                        <input 
                          type="text"
                          value={sandboxCustomName}
                          onChange={(e) => setSandboxCustomName(e.target.value)}
                          placeholder="Name of contact"
                          className="w-full bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-xs text-text-primary focus:border-success-emerald focus:bg-bg-card outline-none"
                        />
                      </div>

                      {/* Direction Toggler */}
                      <div>
                        <span className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">{t('landing.whoPaid')}</span>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setSandboxLender('you')}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              sandboxLender === 'you'
                                ? 'bg-success-emerald/10 border-success-emerald text-success-emerald'
                                : 'bg-bg-primary border-border-subtle text-text-muted hover:text-text-primary hover:bg-bg-card'
                            }`}
                          >
                            {t('landing.iPaid')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSandboxLender('other')}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              sandboxLender === 'other'
                                ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                                : 'bg-bg-primary border-border-subtle text-text-muted hover:text-text-primary hover:bg-bg-card'
                            }`}
                          >
                            {t('landing.someoneElsePaid')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Output Panel */}
                  <div className="lg:col-span-7 bg-bg-primary/50 border border-border-subtle rounded-2xl p-6 md:p-8 space-y-6">
                    {/* Inner tab selectors */}
                    <div className="flex border-b border-border-subtle/50 pb-2.5">
                      <button 
                        onClick={() => setSandboxTab('calculator')}
                        className={`text-text-primary text-xs font-semibold pb-1.5 px-3 relative cursor-pointer ${
                          sandboxTab === 'calculator' ? 'text-success-emerald font-bold' : 'text-text-muted'
                        }`}
                      >
                        {t('landing.estimator')}
                        {sandboxTab === 'calculator' && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-success-emerald" />
                        )}
                      </button>
                      <button 
                        onClick={() => setSandboxTab('preview')}
                        className={`text-text-primary text-xs font-semibold pb-1.5 px-3 relative cursor-pointer ${
                          sandboxTab === 'preview' ? 'text-success-emerald font-bold' : 'text-text-muted'
                        }`}
                      >
                        {t('landing.jsonRestTitle')}
                        {sandboxTab === 'preview' && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-success-emerald" />
                        )}
                      </button>
                    </div>

                    {sandboxTab === 'calculator' ? (
                      <div className="space-y-6 animate-fade-in">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-bg-card p-4 rounded-xl border border-border-subtle/50">
                            <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">{t('landing.perPersonShare')}</span>
                            <span className="block text-xl font-mono font-bold text-text-primary mt-1">
                              ${calculatedSplitShare.toFixed(2)}
                            </span>
                          </div>

                          <div className="bg-bg-card p-4 rounded-xl border border-border-subtle/50">
                            <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">{t('landing.sandboxBalance')}</span>
                            <span className={`block text-xl font-mono font-bold mt-1 ${
                              sandboxLender === 'you' ? 'text-success-emerald' : 'text-destructive-red'
                            }`}>
                              {sandboxLender === 'you' ? '+' : '-'}${(calculatedSplitShare * (sandboxContributors - 1)).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Interactive flow breakdown */}
                        <div className="space-y-3.5">
                          <span className="text-xs font-heading font-semibold text-text-muted block">{t('landing.estimatedLedger')}</span>
                          
                          <div className="p-3.5 bg-bg-card/50 border border-border-subtle/50 rounded-xl flex items-start gap-3">
                            <CheckCircle2 className="w-4 h-4 text-success-emerald shrink-0 mt-0.5" />
                            <div className="text-xs text-text-primary">
                              {sandboxLender === 'you' ? (
                                <span>
                                  {t('landing.sandboxBreakdown1You')} <strong>{sandboxCustomName || 'Sarah'}</strong> — <strong>${(calculatedSplitShare * (sandboxContributors - 1)).toFixed(2)}</strong>
                                </span>
                              ) : (
                                <span>
                                  {t('landing.sandboxBreakdown1Other')} <strong>{sandboxCustomName || 'Sarah'}</strong> — <strong>-${calculatedSplitShare.toFixed(2)}</strong>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-3.5 bg-bg-card/50 border border-border-subtle/50 rounded-xl flex items-start gap-3">
                            <Info className="w-4 h-4 text-info-blue shrink-0 mt-0.5" />
                            <span className="text-xs text-text-muted leading-relaxed">
                              {t('landing.sandboxNote')}
                            </span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-border-subtle/50">
                          <button 
                            onClick={() => {
                              setViewMode('register');
                              const targetEl = document.getElementById('auth-card-anchor');
                              if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="w-full py-3 bg-success-emerald/15 text-success-emerald border border-success-emerald/20 hover:bg-success-emerald/25 rounded-xl font-heading font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>{t('landing.buildFree')}</span>
                            <Zap className="w-4 h-4 text-success-emerald animate-pulse" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 animate-fade-in">
                        <p className="text-xs text-text-muted leading-relaxed">
                          Our Node.js / PostgreSQL system receives client JSON payloads adhering strictly to the Swagger REST specifications:
                        </p>

                        <div className="bg-[#1C1C1E] p-4 rounded-xl border border-border-subtle/50 outline-none overflow-x-auto font-mono text-[11px] text-[#A6E22E] leading-relaxed max-h-[220px]">
{`POST /api/debts HTTP/1.1
Host: debt-ggcq.onrender.com
Content-Type: application/json
Authorization: Bearer <accessToken>

{
  "contact_id": "3b29dbf1-9c3f-4e01-8bf8-d46db983ef9a",
  "direction": "${sandboxLender === 'you' ? 'they_owe_me' : 'i_owe_them'}",
  "amount": ${Math.abs(calculatedSplitShare * (sandboxContributors - 1))},
  "description": "Split ${sandboxBill} with ${sandboxContributors} friends",
  "due_date": "${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}"
}`}
                        </div>

                        <span className="block text-[10px] text-text-muted font-mono">
                          Response codes: 201 Created containing full object schema definitions.
                        </span>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </motion.section>

            {/* BENTO GRID KEY FEATURES */}
            <motion.section 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.15 }
                }
              }}
              className="max-w-6xl mx-auto px-4 pt-24"
            >
              <div className="text-center mb-16">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#61AFFE]">{t('landing.capabilities')}</span>
                <h3 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight mt-1">{t('landing.featuresSubtitle')}</h3>
                <p className="text-xs sm:text-sm text-text-muted max-w-lg mx-auto mt-2">
                  {t('landing.featuresDesc')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {[
                  {
                    icon: Database, color: 'success-emerald', label: t('landing.feat1Title'),
                    desc: t('landing.feat1Desc'), footer: t('landing.feat1Footer'),
                    bg: 'bg-success-emerald/10', border: 'border-success-emerald/20', hover: 'hover:border-success-emerald/40',
                    glow: 'shadow-success-emerald/10'
                  },
                  {
                    icon: Layers, color: 'info-blue', label: t('landing.feat2Title'),
                    desc: t('landing.feat2Desc'), footer: t('landing.feat2Footer'),
                    bg: 'bg-info-blue/10', border: 'border-info-blue/20', hover: 'hover:border-info-blue/40',
                    glow: 'shadow-blue-500/10'
                  },
                  {
                    icon: Activity, color: 'indigo-400', label: t('landing.feat3Title'),
                    desc: t('landing.feat3Desc'), footer: t('landing.feat3Footer'),
                    bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', hover: 'hover:border-indigo-500/40',
                    glow: 'shadow-indigo-500/10'
                  }
                ].map((feat, i) => (
                  <motion.div
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15, delay: i * 0.1 } }
                    }}
                    whileHover={{ y: -8, boxShadow: `0 20px 40px var(--tw-shadow-color)` }}
                    className={`bg-bg-card border border-border-subtle ${feat.hover} rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between shadow-xl ${feat.glow} relative overflow-hidden group`}
                  >
                    {/* Animated background gradient on hover */}
                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${feat.bg.replace('/10', '/5')} to-transparent pointer-events-none`} />
                    <div>
                      <motion.div
                        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                        transition={{ duration: 0.4 }}
                        className={`w-10 h-10 ${feat.bg} border ${feat.border} rounded-xl flex items-center justify-center mb-5`}
                      >
                        <feat.icon className={`w-5 h-5 text-${feat.color}`} />
                      </motion.div>
                      <h4 className="font-heading font-bold text-base text-text-primary mb-2">{feat.label}</h4>
                      <p className="text-xs text-text-muted leading-relaxed">{feat.desc}</p>
                    </div>
                    <span className="text-[10px] font-mono text-text-muted mt-6 block border-t border-border-subtle/30 pt-4">
                      {feat.footer}
                    </span>
                  </motion.div>
                ))}

              </div>
            </motion.section>

            {/* PRICING PLANS */}
            <motion.section 
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
              className="max-w-6xl mx-auto px-4 pt-24"
            >
              <div className="text-center mb-12">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#69e9aa]">{t('landing.pricingLabel')}</span>
                <h3 className="font-heading font-bold text-2xl sm:text-3xl tracking-tight mt-1">{t('landing.pricingTitle')}</h3>
                <p className="text-xs text-text-muted max-w-sm mx-auto mt-2">
                  {t('landing.pricingDesc')}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                {/* Plan 1 */}
                <div className="p-6 md:p-8 bg-bg-card rounded-2xl border border-border-subtle relative flex flex-col justify-between hover:border-border-subtle/80 transition-all">
                  <div>
                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider block mb-1">{t('landing.standardLabel')}</span>
                    <h4 className="font-heading font-bold text-xl text-text-primary">{t('landing.standardPlan')}</h4>
                    <div className="my-4 flex items-baseline gap-1">
                      <span className="text-3xl font-heading font-extrabold">$0</span>
                      <span className="text-xs text-text-muted">{t('landing.standardForever')}</span>
                    </div>
                    <p className="text-xs text-text-muted leading-relaxed mb-6">
                      {t('landing.standardDesc')}
                    </p>
                    <ul className="space-y-3 font-medium">
                      <li className="flex items-center gap-2.5 text-xs text-text-muted">
                        <CheckCircle2 className="w-4 h-4 text-[#61AFFE] shrink-0" />
                        <span>{t('landing.standardFeat1')}</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-xs text-text-muted">
                        <CheckCircle2 className="w-4 h-4 text-[#61AFFE] shrink-0" />
                        <span>{t('landing.standardFeat2')}</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-xs text-text-muted opacity-50">
                        <span className="line-through">{t('landing.standardFeat3')}</span>
                      </li>
                    </ul>
                  </div>
                  <button 
                    disabled 
                    className="mt-8 w-full py-2.5 bg-bg-raised/70 text-text-muted border border-border-subtle/50 text-xs font-semibold rounded-xl cursor-not-allowed text-center"
                  >
                    {t('landing.standardSubscribed')}
                  </button>
                </div>

                {/* Plan 2 Premium (Highlighted) */}
                <motion.div 
                  whileHover={{ scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="p-6 md:p-8 bg-bg-card rounded-2xl border-2 border-success-emerald relative flex flex-col justify-between shadow-lg shadow-success-emerald/5"
                >
                  <div className="absolute top-4 right-4 bg-success-emerald/10 border border-success-emerald/20 text-success-emerald text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full">
                    {t('landing.premiumBadge')}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-success-emerald uppercase tracking-wider block mb-1">{t('landing.premiumLabel')}</span>
                    <h4 className="font-heading font-bold text-xl text-text-primary">{t('landing.premiumPlan')}</h4>
                    <div className="my-4 flex items-baseline gap-1">
                      <span className="text-3xl font-heading font-extrabold">$0</span>
                      <span className="text-xs text-success-emerald dark:text-success-emerald-light font-bold">{t('landing.premiumFreeAccess')}</span>
                    </div>
                    <p className="text-xs text-text-primary leading-relaxed mb-6">
                      {t('landing.premiumDesc')}
                    </p>
                    <ul className="space-y-3 font-semibold">
                      <li className="flex items-center gap-2.5 text-xs text-text-primary">
                        <CheckCircle2 className="w-4 h-4 text-success-emerald shrink-0" />
                        <span>{t('landing.premiumFeat1')}</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-xs text-text-primary">
                        <CheckCircle2 className="w-4 h-4 text-success-emerald shrink-0" />
                        <span>{t('landing.premiumFeat2')}</span>
                      </li>
                      <li className="flex items-center gap-2.5 text-xs text-text-primary">
                        <CheckCircle2 className="w-4 h-4 text-success-emerald shrink-0" />
                        <span>{t('landing.premiumFeat3')}</span>
                      </li>
                    </ul>
                  </div>
                  <button 
                    onClick={() => {
                      setViewMode('register');
                      const targetEl = document.getElementById('auth-card-anchor');
                      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-8 w-full py-2.5 bg-success-emerald text-white dark:text-[#141414] hover:bg-success-emerald-light text-xs font-bold rounded-xl cursor-pointer text-center transition-colors border-none outline-none"
                  >
                    {t('landing.premiumBuild')}
                  </button>
                </motion.div>
              </div>
            </motion.section>

            {/* QUICK FAQ ACCORDION */}
            <motion.section 
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
              className="max-w-4xl mx-auto px-4 pt-24"
            >
              <div className="text-center mb-12">
                <HelpCircle className="w-8 h-8 text-success-emerald mx-auto mb-3 animate-pulse" />
                <h3 className="font-heading font-bold text-2xl text-text-primary">{t('landing.faqSubtitle')}</h3>
                <p className="text-xs text-text-muted mt-1.5">{t('landing.support')}</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    q: t('landing.faq1Q'),
                    a: t('landing.faq1A')
                  },
                  {
                    q: t('landing.faq2Q'),
                    a: t('landing.faq2A')
                  },
                  {
                    q: t('landing.faq3Q'),
                    a: t('landing.faq3A')
                  }
                ].map((faq, idx) => (
                  <div key={idx} className="bg-bg-card border border-border-subtle rounded-xl p-4 overflow-hidden">
                    <button 
                       onClick={() => toggleFaq(idx)}
                       className="w-full flex items-center justify-between gap-3 text-left font-semibold text-xs text-text-primary cursor-pointer bg-transparent border-none outline-none"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-text-muted transition-transform duration-300 ${faqExpanded[idx] ? 'rotate-180 text-success-emerald' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {faqExpanded[idx] && (
                        <motion.div
                          key="faq-answer"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="text-xs text-text-muted mt-3 pt-3 border-t border-border-subtle/30 leading-relaxed font-normal">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* EMBEDDED DYNAMIC REVIEWS ROTATOR */}
            <motion.section 
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
              className="max-w-4xl mx-auto px-4 pt-24 text-center"
            >
              <div className="bg-bg-card/50 border border-border-subtle rounded-2xl p-6 md:p-8 hover:border-success-emerald/20 transition-all duration-300">
                <div className="flex justify-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs md:text-sm text-text-primary italic leading-relaxed">
                  "{t('landing.testimonialText')}"
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-success-emerald/20 border border-success-emerald/30 text-success-emerald text-[10px] items-center justify-center flex font-bold uppercase">
                    LH
                  </div>
                  <span className="text-xs font-bold text-text-primary">{t('landing.testimonialName')}</span>
                  <span className="text-[10px] text-text-muted">• {t('landing.testimonialRole')}</span>
                </div>
              </div>
            </motion.section>

            {/* ANCHORED REGISTRATION PROMPT */}
            <motion.section 
              id="auth-card-anchor" 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="max-w-md mx-auto px-4 pt-24 text-center"
            >
              <div className="bg-bg-card border border-border-subtle rounded-3xl p-6 md:p-8 shadow-2xl hover:border-success-emerald/15 transition-all">
                <Landmark className="w-10 h-10 text-success-emerald mx-auto mb-3" />
                <h4 className="font-heading font-bold text-xl mb-1">{t('landing.authTitle')}</h4>
                <p className="text-xs text-text-muted mb-6">{t('landing.authSubtitle')}</p>
                
                <div className="grid grid-cols-2 gap-3.5 mb-4">
                  <button 
                    onClick={() => setViewMode('register')}
                    className="py-3 bg-success-emerald text-white dark:text-[#141414] hover:bg-success-emerald-light rounded-xl text-xs font-heading font-bold transition-all cursor-pointer border-none outline-none"
                  >
                    {t('landing.signUp')}
                  </button>
                  <button 
                    onClick={() => setViewMode('login')}
                    className="py-3 bg-bg-raised/70 text-text-primary border border-border-subtle hover:bg-bg-raised rounded-xl text-xs font-heading font-bold transition-all cursor-pointer outline-none"
                  >
                    {t('landing.signIn')}
                  </button>
                </div>
                <span className="text-[10px] text-text-muted font-mono">
                  {t('landing.sqlDbTag')}
                </span>
              </div>
            </motion.section>

            {/* FOOOTER LINK SHEETS */}
            <motion.footer 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-6xl mx-auto px-4 pt-24 mt-12 border-t border-border-subtle/50 text-center text-text-muted"
            >
              <div className="flex justify-center items-center gap-3 mb-4">
                <div className="w-6 h-6 bg-success-emerald/10 rounded-md flex items-center justify-center border border-success-emerald/20">
                  <Landmark className="text-success-emerald w-3 h-3" />
                </div>
                <span className="font-heading font-extrabold text-sm text-text-primary">SoftCRM API Tech</span>
              </div>
              <p className="text-[10px] max-w-sm mx-auto leading-relaxed mb-6">
                {t('landing.brandDesc')}
              </p>
              <p className="text-[9px] font-mono select-none">
                © {new Date().getFullYear()} SoftCRM. Made by MRTAZO
              </p>
            </motion.footer>

          </motion.div>
        ) : (
          /* AUTH CARD CONTAINER FOR LOGIN/REGISTER CONSOLES */
          <motion.div 
            key="auth-tab"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="min-h-[calc(100vh-50px)] flex items-center justify-center px-4 py-12"
          >
            {viewMode === 'login' ? (
              <LoginView 
                onLoginSuccess={onLoginSuccess}
                onSwitchToSignup={() => setViewMode('register')}
                onCancel={() => setViewMode('landing')}
              />
            ) : (
              <SignupView 
                onLoginSuccess={onLoginSuccess}
                onSwitchToLogin={() => setViewMode('login')}
                onCancel={() => setViewMode('landing')}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
