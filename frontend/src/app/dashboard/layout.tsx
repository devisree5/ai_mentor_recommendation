"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { 
  GraduationCap, LayoutDashboard, Compass, BookOpen, Calendar, MessageSquare, 
  Settings, LogOut, Sun, Moon, Sparkles, User, ShieldAlert, AlignLeft, X 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, initialize } = useAuthStore();
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    // Auth guard
    if (typeof window !== "undefined" && !localStorage.getItem("careeros_token")) {
      router.push("/login");
    }
    setIsDark(document.body.classList.contains("dark-theme"));
  }, [router]);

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

  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "AI Assessments", icon: Sparkles, path: "/dashboard/assessment" },
    { label: "Career Explorer", icon: Compass, path: "/dashboard/career" },
    { label: "Learning Center", icon: BookOpen, path: "/dashboard/learning" },
    { label: "Study Planner", icon: Calendar, path: "/dashboard/planner" },
  ];


  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isAdmin = user?.is_admin === true;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex">
      {/* Background SVG Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.3] pointer-events-none z-0" />
      <div className="absolute top-[20%] right-[10%] w-[35vw] h-[35vw] rounded-full bg-primary/5 blur-[90px] pointer-events-none z-0" />

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 glass border-r border-border shrink-0 z-20 relative">
        <div className="h-16 flex items-center px-6 border-b border-border gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-lg tracking-tight text-primary">Career<span className="text-foreground">OS</span></span>
        </div>

        <nav className="flex-grow p-4 space-y-1.5 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <Link 
                key={item.label} 
                href={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  active 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/15" 
                    : "hover:bg-card text-foreground/80 hover:text-primary"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link 
              href="/dashboard/admin"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold text-red-500 hover:bg-red-500/5 transition-all mt-4 border border-red-500/10 ${
                pathname === "/dashboard/admin" ? "bg-red-500/10 border-red-500/30" : ""
              }`}
            >
              <ShieldAlert className="h-4.5 w-4.5" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        {/* User Card & Log out */}
        <div className="p-4 border-t border-border bg-card/25 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.email?.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-grow">
              <div className="text-xs font-bold truncate">{user?.email?.split("@")[0]}</div>
              <div className="text-[10px] opacity-50 truncate">{user?.email}</div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full py-2 rounded-lg border border-border bg-card/50 hover:bg-card hover:text-red-500 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
          >
            <LogOut className="h-3.5 w-3.5" /> Log Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-30 lg:hidden"
            />
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-card border-r border-border z-40 p-4 flex flex-col justify-between lg:hidden shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-border/40 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <span className="font-display font-bold text-sm text-primary">CareerOS</span>
                  </div>
                  <button onClick={() => setMobileOpen(false)} className="p-1 rounded-full hover:bg-border"><X className="h-4.5 w-4.5" /></button>
                </div>
                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.path;
                    return (
                      <Link 
                        key={item.label} 
                        href={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                          active 
                            ? "bg-primary text-primary-foreground" 
                            : "hover:bg-border/30 text-foreground/80"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  {isAdmin && (
                    <Link 
                      href="/dashboard/admin"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/5 transition-all mt-4 border border-red-500/10`}
                    >
                      <ShieldAlert className="h-4 w-4" />
                      <span>Admin Console</span>
                    </Link>
                  )}
                </nav>
              </div>

              <div className="border-t border-border/40 pt-4 flex flex-col gap-3">
                <div className="flex items-center gap-2.5 px-1.5">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">{user?.email?.charAt(0).toUpperCase()}</div>
                  <div className="truncate text-xs font-bold">{user?.email}</div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full py-2 rounded-lg border border-border bg-card/60 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" /> Log Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-grow flex flex-col min-w-0 z-10 relative">
        {/* Workspace Header */}
        <header className="glass h-16 border-b border-border px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-border hover:bg-card"
            >
              <AlignLeft className="h-4.5 w-4.5" />
            </button>
            <h1 className="font-display font-bold text-sm tracking-tight capitalize hidden sm:block">
              {pathname.split("/").pop() || "Hub"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full border border-border bg-card/50 hover:bg-card transition-colors"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4 text-primary" />}
            </button>

            {/* Quick Profile Icon */}
            <Link href="/onboarding" className="p-2 rounded-full border border-border bg-card/50 hover:bg-card flex items-center justify-center text-foreground hover:text-primary transition-colors" title="Edit Profile Details">
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Dynamic Inner Dashboard Page */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
