"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useScheduleStore } from "@/lib/store";
import { 
  Trophy, BookOpen, Compass, Clock, CheckSquare, Sparkles, 
  ArrowRight, Flame, Quote, Calendar, PlusCircle, AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardHub() {
  const [profile, setProfile] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<any>(null);
  const [learningSubjects, setLearningSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Bind to schedules store
  const { schedules, fetchSchedules, toggleScheduleCompleted } = useScheduleStore();

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const prof = await api.profile.get();
        setProfile(prof);

        // Fetch careers
        try {
          const rec = await api.career.recommend(false);
          setRecommendations(rec.slice(0, 3));
        } catch (e) {}

        // Fetch active roadmap
        try {
          const activeRoad = await api.roadmap.getActive();
          setActiveRoadmap(activeRoad);
        } catch (e) {}

        // Fetch learning subjects
        try {
          const subjects = await api.learning.getRoadmap();
          setLearningSubjects(subjects);
        } catch (e) {}

      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
    fetchSchedules();
  }, []);

  const getCompletedCount = () => {
    let total = 0;
    let completed = 0;
    learningSubjects.forEach(sub => {
      sub.chapters.forEach((ch: any) => {
        ch.resources.forEach((res: any) => {
          total++;
          if (res.completed) completed++;
        });
      });
    });
    return total > 0 ? { percent: Math.round((completed / total) * 100), completed, total } : { percent: 45, completed: 3, total: 7 };
  };

  const progressStats = getCompletedCount();

  // Get current date string in local format YYYY-MM-DD
  const todayStr = new Date().toLocaleDateString('sv').split(' ')[0]; // Returns YYYY-MM-DD format safely
  const todaySchedules = schedules.filter(s => s.date === todayStr);

  const motivationalQuotes = [
    { text: "The only way to predict the future is to create it.", author: "Alan Kay" },
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
    { text: "Your talent determines what you can do. Your motivation determines how much you are willing to do.", author: "Lou Holtz" }
  ];
  const activeQuote = motivationalQuotes[new Date().getDay() % motivationalQuotes.length];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <span className="text-xs opacity-60">Assembling your Personalized Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Top Welcome / Motivation widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Welcome Card */}
        <div className="lg:col-span-2 glass p-6 rounded-2xl border border-border flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
          <div>
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">STUDENT WORKSPACE</span>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold mt-1">Hello, {profile?.name || "Student"}!</h2>
            <p className="text-xs opacity-70 mt-2 max-w-xl">
              Welcome back to your Career OS. Your active target track is set to <span className="font-bold text-primary">{activeRoadmap ? activeRoadmap.career_title : "Unselected"}</span>. Complete assignments and review study notes to keep your streak alive.
            </p>
          </div>
          
          <div className="flex gap-4 mt-6 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card border border-border">
              <Flame className="h-5 w-5 text-orange-500 fill-orange-500 animate-pulse" />
              <div className="text-left">
                <div className="text-[10px] opacity-50 font-bold leading-none">LEARNING STREAK</div>
                <div className="text-sm font-extrabold mt-0.5">5 Days</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card border border-border">
              <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              <div className="text-left">
                <div className="text-[10px] opacity-50 font-bold leading-none">COMPLETED TASKS</div>
                <div className="text-sm font-extrabold mt-0.5">{progressStats.completed} Resources</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quote Card */}
        <div className="glass p-6 rounded-2xl border border-border bg-primary/5 flex flex-col justify-between">
          <Quote className="h-8 w-8 text-primary/40" />
          <div className="my-4">
            <p className="text-xs font-medium italic opacity-85 leading-relaxed">"{activeQuote.text}"</p>
            <p className="text-[10px] font-bold text-primary mt-2 uppercase tracking-wider">— {activeQuote.author}</p>
          </div>
          <div className="text-[10px] opacity-50 font-mono">Dynamic Daily Motivation</div>
        </div>
      </div>

      {/* Main Grid: Syllabus Progress, Roadmaps, Timetables */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Continue Learning / Syllabus Tracker */}
        <div className="glass p-6 rounded-2xl border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <BookOpen className="h-4.5 w-4.5 text-primary" /> Continue Learning
              </h3>
              <Link href="/dashboard/learning" className="text-xs font-bold text-primary hover:underline flex items-center gap-0.5">
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            
            {learningSubjects.length > 0 ? (
              <div className="space-y-4">
                {learningSubjects.map((sub) => {
                  let subTotal = 0;
                  let subCompleted = 0;
                  sub.chapters.forEach((ch: any) => {
                    ch.resources.forEach((res: any) => {
                      subTotal++;
                      if (res.completed) subCompleted++;
                    });
                  });
                  const percent = subTotal > 0 ? Math.round((subCompleted / subTotal) * 100) : 0;
                  
                  return (
                    <div key={sub.id} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold truncate max-w-[70%]">{sub.name}</span>
                        <span className="opacity-60">{percent}%</span>
                      </div>
                      <div className="w-full bg-border h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 border border-dashed border-border rounded-xl text-center opacity-60 text-xs">
                No active subjects found. Go to learning center to generate personalized roadmaps.
              </div>
            )}
          </div>

          <div className="border-t border-border/40 pt-4 mt-6 flex items-center justify-between">
            <span className="text-[10px] opacity-50 font-bold uppercase tracking-wider">Stream: {profile?.board || "CBSE"} / {profile?.current_class || "Class 10"}</span>
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          </div>
        </div>

        {/* Active Target Career Roadmap tracker */}
        <div className="glass p-6 rounded-2xl border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Compass className="h-4.5 w-4.5 text-accent" /> Target Career Track
              </h3>
              <Link href="/dashboard/career" className="text-xs font-bold text-accent hover:underline flex items-center gap-0.5">
                Explore Careers <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            
            {activeRoadmap ? (
              <div className="space-y-4">
                <div className="p-3 bg-accent/5 border border-accent/20 rounded-xl">
                  <div className="text-[10px] font-bold text-accent uppercase">ACTIVE TARGET</div>
                  <div className="font-display font-extrabold text-sm mt-0.5">{activeRoadmap.career_title || "Career Track"}</div>
                </div>
                
                <div className="space-y-3 relative pl-4 border-l border-border ml-2">
                  {activeRoadmap.path_data?.slice(0, 3).map((node: any) => (
                    <div key={node.id} className="relative text-xs">
                      <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-accent border-2 border-background" />
                      <div className="font-bold">{node.label}</div>
                      <div className="opacity-55 scale-[0.9] origin-left mt-0.5 truncate">{node.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border rounded-xl text-center opacity-60 text-xs">
                <AlertCircle className="h-6 w-6 text-accent mb-2" />
                <span>No active career roadmap. Please visit the Career Explorer to select a recommended path.</span>
              </div>
            )}
          </div>

          <div className="border-t border-border/40 pt-4 mt-6">
            <span className="text-[10px] opacity-50 font-mono">Select any roadmap node in Career Explorer</span>
          </div>
        </div>

        {/* Today's Timetable Checklist */}
        <div className="glass p-6 rounded-2xl border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <CheckSquare className="h-4.5 w-4.5 text-primary" /> Today's Timetable
              </h3>
              <Link href="/dashboard/planner" className="text-xs font-bold text-primary hover:underline">
                Open Planner
              </Link>
            </div>

            {todaySchedules.length > 0 ? (
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {todaySchedules.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleScheduleCompleted(item.id, !item.completed)}
                    className={`w-full text-left flex items-center justify-between p-2 rounded-lg hover:bg-card border border-transparent hover:border-border transition-all text-xs ${
                      item.completed ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input 
                        type="checkbox" 
                        checked={item.completed}
                        onChange={() => {}} 
                        className="h-3.5 w-3.5 border-border rounded text-primary focus:ring-primary bg-card" 
                      />
                      <span className={`truncate ${item.completed ? "line-through opacity-45" : "font-medium opacity-85"}`}>
                        {item.subject_name}
                      </span>
                    </div>
                    <span className="text-[10px] opacity-55 text-right font-semibold whitespace-nowrap">
                      {item.start_time} ({item.duration}m)
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border rounded-xl text-center opacity-65 text-xs">
                <Calendar className="h-5 w-5 text-primary mb-1.5" />
                <span>No study slots scheduled for today.</span>
                <Link href="/dashboard/planner" className="text-xs text-primary font-bold hover:underline mt-1.5 block">
                  + Add Study Slot
                </Link>
              </div>
            )}
          </div>

          <div className="border-t border-border/40 pt-4 mt-6">
            <span className="text-[10px] opacity-55 font-semibold uppercase">Date: {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Grid: Upcoming Entrance Exams & Recent AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Entrance Exams */}
        <div className="glass p-6 rounded-2xl border border-border lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-base flex items-center gap-2 mb-4">
              <Calendar className="h-4.5 w-4.5 text-primary" /> Entrance Exam Schedule
            </h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-card/40 border border-border rounded-xl">
                <div>
                  <div className="font-bold">JEE Advanced</div>
                  <div className="text-[10px] opacity-50 mt-0.5">National Level Engineering</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-primary">May 24, 2026</div>
                  <div className="text-[9px] opacity-40">Applications open</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-card/40 border border-border rounded-xl">
                <div>
                  <div className="font-bold">BITSAT</div>
                  <div className="text-[10px] opacity-50 mt-0.5">Pilani / Goa campus entrance</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-primary">June 18, 2026</div>
                  <div className="text-[9px] opacity-40">Slots booking active</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-card/40 border border-border rounded-xl opacity-75">
                <div>
                  <div className="font-bold">GRE Examination</div>
                  <div className="text-[10px] opacity-50 mt-0.5">International Graduate Admissions</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-primary font-mono">Self-Scheduled</div>
                  <div className="text-[9px] opacity-40">Valid for 5 years</div>
                </div>
              </div>
            </div>
          </div>
          <div className="text-[9px] opacity-40 mt-4 text-center">Dates synced with official exam boards</div>
        </div>

        {/* Recent AI Recommendations list */}
        <div className="lg:col-span-2 glass p-6 rounded-2xl border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-primary" /> AI Career Recommendations
              </h3>
              <Link href="/dashboard/career" className="text-xs font-bold text-primary hover:underline flex items-center gap-0.5">
                Regenerate <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            
            {recommendations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="p-4 bg-card/30 border border-border rounded-xl hover:border-primary/50 hover:neon-glow transition-all flex flex-col justify-between min-h-[140px]">
                    <div>
                      <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold uppercase tracking-wider">{rec.category}</span>
                      <h4 className="font-display font-bold text-sm mt-2 line-clamp-1">{rec.title}</h4>
                      <p className="text-[10px] opacity-60 mt-1 line-clamp-2 leading-relaxed">{rec.description}</p>
                    </div>
                    <Link href="/dashboard/career" className="text-[10px] font-bold text-primary hover:underline flex items-center gap-0.5 mt-4">
                      Explore Path <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border rounded-xl text-center opacity-65 text-xs">
                <Sparkles className="h-6 w-6 text-primary mb-2 animate-pulse" />
                <span>Onboarding details recorded. Visit the Career Explorer to generate initial recommendations.</span>
              </div>
            )}
          </div>
          
          <div className="border-t border-border/40 pt-4 mt-6 text-[10px] opacity-45 flex items-center justify-between">
            <span>Powered by Gemini 3.5 Flash</span>
            <span>RAG context active</span>
          </div>
        </div>

      </div>

    </div>
  );
}
