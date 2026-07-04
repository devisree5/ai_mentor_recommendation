"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { Compass, BookOpen, MessageSquare, Shield, ArrowRight, Sun, Moon, Sparkles, CheckCircle, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { token, user } = useAuthStore();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.body.classList.contains("dark-theme"));
  }, []);

  const toggleTheme = () => {
    if (document.body.classList.contains("dark-theme")) {
      document.body.classList.remove("dark-theme");
      localStorage.setItem("careeros_theme", "light");
      setIsDark(false);
    } else {
      document.body.classList.add("dark-theme");
      localStorage.setItem("careeros_theme", "dark");
      setIsDark(true);
    }
  };

  return (
    <div className="min-h-screen bg-grid-pattern relative overflow-hidden bg-background text-foreground transition-colors duration-300">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/10 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-accent/10 blur-[120px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "3s" }} />

      {/* Navigation Header */}
      <header className="glass sticky top-0 z-50 w-full border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
            <GraduationCap className="h-6 w-6" />
            <span>Career<span className="text-foreground">OS</span></span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium opacity-80">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#onboarding" className="hover:text-primary transition-colors">Process</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full border border-border bg-card/50 hover:bg-card hover:text-primary transition-colors"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {token ? (
              <Link href="/dashboard" className="px-5 py-2 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-all flex items-center gap-1.5 shadow-lg shadow-primary/25 hover:shadow-primary/35">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link href="/login" className="px-5 py-2 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-all flex items-center gap-1.5 shadow-lg shadow-primary/25 hover:shadow-primary/35">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32 flex flex-col items-center text-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold tracking-wide uppercase mb-6 neon-glow"
        >
          <Sparkles className="h-3.5 w-3.5" /> Next-Gen AI Career Mentorship
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-8 leading-[1.1]"
        >
          Navigate Your Future with <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AI Precision</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl opacity-70 max-w-2xl mb-10 leading-relaxed"
        >
          Experience hyper-personalized career recommendations, interactive milestone roadmaps, adaptive learning tracks, and custom schedules built around your personal strengths.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-sm mb-16"
        >
          <Link href="/login" className="px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-base hover:opacity-95 transition-all text-center shadow-lg shadow-primary/30">
            Start Free Assessment
          </Link>
          <a href="#features" className="px-8 py-3.5 rounded-full border border-border bg-card/40 backdrop-blur-sm font-semibold text-base hover:bg-card transition-all text-center">
            Explore Features
          </a>
        </motion.div>

        {/* Floating Mock UI Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-4xl glass rounded-2xl overflow-hidden shadow-2xl animate-float border border-border relative"
        >
          <div className="h-10 border-b border-border bg-card/60 flex items-center px-4 gap-2">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-yellow-400" />
            <span className="h-3 w-3 rounded-full bg-green-400" />
            <span className="text-xs opacity-40 ml-4 font-mono">dashboard.careeros.com</span>
          </div>
          <div className="p-6 md:p-8 bg-card/20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="glass p-5 rounded-xl border border-border flex flex-col justify-between">
              <div>
                <Compass className="h-8 w-8 text-primary mb-3" />
                <h4 className="font-display font-bold text-lg mb-1">Recommended Pathway</h4>
                <p className="text-xs opacity-60">AI generated career suggestions tailored to your interests and weak subjects.</p>
              </div>
              <span className="text-xs font-semibold text-primary mt-4 flex items-center gap-1">Machine Learning Engineer <ArrowRight className="h-3 w-3" /></span>
            </div>
            <div className="glass p-5 rounded-xl border border-border flex flex-col justify-between">
              <div>
                <BookOpen className="h-8 w-8 text-accent mb-3" />
                <h4 className="font-display font-bold text-lg mb-1">Adaptive Learning Roadmap</h4>
                <p className="text-xs opacity-60">Custom Class 11/12 Physics, Math, Chemistry notes, videos, and quizzes.</p>
              </div>
              <div className="w-full bg-border h-1.5 rounded-full overflow-hidden mt-4">
                <div className="bg-accent h-full w-[65%]" />
              </div>
            </div>
            <div className="glass p-5 rounded-xl border border-border flex flex-col justify-between">
              <div>
                <MessageSquare className="h-8 w-8 text-indigo-500 mb-3" />
                <h4 className="font-display font-bold text-lg mb-1">AI Career Mentor</h4>
                <p className="text-xs opacity-60">Real-time study planner, resource suggestion, and interactive homework help.</p>
              </div>
              <div className="flex gap-2 items-center bg-card/60 border border-border p-2 rounded-lg text-xs mt-4">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="opacity-70 truncate font-mono">Create 7-day Calculus schedule...</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 border-t border-border relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-4">Empowering Every Step of Your Career journey</h2>
          <p className="opacity-70 leading-relaxed">Unlike traditional platforms that give static advice, CareerOS adapts in real time to your learning progress, grades, and profile.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="glass p-6 rounded-2xl border border-border hover:neon-glow transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Dynamic Recommendation</h3>
            <p className="text-sm opacity-70 leading-relaxed">Continuous career indexing evaluating international salary, local colleges, exams, and AI impact.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-border hover:neon-glow-accent transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Adaptive Syllabus</h3>
            <p className="text-sm opacity-70 leading-relaxed">Complete resource tree customized by stream (PCM, Commerce) with mock tests and revision cards.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-border hover:neon-glow transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">AI Career Mentor</h3>
            <p className="text-sm opacity-70 leading-relaxed">Always available. Creates personalized study schedules and answers subject queries instantenously.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-border hover:neon-glow-accent transition-all duration-300">
            <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-xl mb-2">Secure Admin Control</h3>
            <p className="text-sm opacity-70 leading-relaxed">Comprehensive dashboard for managing resources, uploading videos, and reviewing detailed AI log telemetry.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 border-t border-border text-center relative z-10">
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-4">Simple, Transparent Pricing</h2>
          <p className="opacity-70">Begin for free. Upgrade as you unlock advanced AI features, personalized mock tests, and mentor hours.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto text-left">
          <div className="glass p-8 rounded-2xl border border-border flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-2xl mb-2">Free Starter</h3>
              <p className="text-sm opacity-60 mb-6">Perfect for high school students exploring career interests.</p>
              <div className="font-display text-4xl font-extrabold mb-8">$0 <span className="text-sm opacity-55 font-normal">/ month</span></div>
              <ul className="space-y-3.5 text-sm mb-8 opacity-80">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Standard Personality Assessment</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Basic Career suggestions (3 limit)</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Adaptive Learning syllabus view</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> 10 AI chatbot queries per day</li>
              </ul>
            </div>
            <Link href="/login" className="w-full py-3 rounded-full border border-border hover:bg-card/50 text-center font-semibold text-sm transition-all">
              Sign Up Free
            </Link>
          </div>
          <div className="glass p-8 rounded-2xl border-2 border-primary hover:neon-glow relative flex flex-col justify-between">
            <span className="absolute top-4 right-4 bg-primary text-primary-foreground text-xs font-bold uppercase px-3 py-1 rounded-full">POPULAR</span>
            <div>
              <h3 className="font-display font-bold text-2xl mb-2">Career Pro</h3>
              <p className="text-sm opacity-60 mb-6">Fully-powered adaptive learning and unlimited AI guidance.</p>
              <div className="font-display text-4xl font-extrabold mb-8">$29 <span className="text-sm opacity-55 font-normal">/ month</span></div>
              <ul className="space-y-3.5 text-sm mb-8 opacity-80">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Comprehensive Personality, Interest, & Skill quiz</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Unlimited Dynamic AI suggestions</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Interactive Roadmap generation with node clicks</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Unlimited AI mentor chatbot sessions</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Weak subject study schedule creator</li>
              </ul>
            </div>
            <Link href="/login" className="w-full py-3 rounded-full bg-primary text-primary-foreground text-center font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20">
              Upgrade to Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs opacity-60">
        <div>&copy; {new Date().getFullYear()} CareerOS. All rights reserved.</div>
        <div className="flex gap-6 mt-4 sm:mt-0">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Support</a>
        </div>
      </footer>
    </div>
  );
}
