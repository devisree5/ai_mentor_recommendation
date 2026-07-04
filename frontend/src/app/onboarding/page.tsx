"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOnboardingStore, useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";
import { GraduationCap, ArrowLeft, ArrowRight, Sparkles, Check, School, Lightbulb, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OnboardingPage() {
  const router = useRouter();
  const { token, initialize } = useAuthStore();
  const { step, profileData, nextStep, prevStep, updateProfileData } = useOnboardingStore();
  const [loading, setLoading] = useState(false);
  
  // Local states for tag fields
  const [interestInput, setInterestInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [favSubInput, setFavSubInput] = useState("");
  const [weakSubInput, setWeakSubInput] = useState("");
  const [companyInput, setCompanyInput] = useState("");

  useEffect(() => {
    // Require authentication
    if (typeof window !== "undefined" && !localStorage.getItem("careeros_token")) {
      router.push("/login");
    }
  }, [token, router]);

  const handleFinish = async () => {
    setLoading(true);
    try {
      // Save onboarding profile
      await api.profile.update({
        ...profileData,
        onboarding_completed: true
      });
      // Redirect to dashboard
      router.push("/dashboard");
    } catch (e) {
      console.error("Onboarding submission failed", e);
    } finally {
      setLoading(false);
    }
  };

  const addTag = (field: "interests" | "skills" | "favorite_subjects" | "weak_subjects" | "dream_companies", value: string) => {
    if (!value.trim()) return;
    const currentTags = profileData[field] as string[];
    if (!currentTags.includes(value.trim())) {
      updateProfileData({ [field]: [...currentTags, value.trim()] });
    }
  };

  const removeTag = (field: "interests" | "skills" | "favorite_subjects" | "weak_subjects" | "dream_companies", index: number) => {
    const currentTags = profileData[field] as string[];
    updateProfileData({ [field]: currentTags.filter((_, i) => i !== index) });
  };

  const academicStages = [
    { label: "After Class 10", desc: "Select options for Class 11 & 12 streams" },
    { label: "After Class 12", desc: "Select options for college degrees and majors" },
    { label: "Graduation", desc: "Explore Master programs and industry entry roles" },
    { label: "Masters", desc: "Explore PhD options or senior specialist job profiles" },
    { label: "PG", desc: "Post graduate research and industry leadership roles" }
  ];

  return (
    <div className="min-h-screen bg-grid-pattern py-12 px-6 bg-background text-foreground transition-colors duration-300 flex items-center justify-center relative">
      <div className="absolute top-[10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[20%] w-[40vw] h-[40vw] rounded-full bg-accent/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-2xl glass rounded-2xl border border-border shadow-2xl overflow-hidden relative z-10 flex flex-col min-h-[600px] justify-between">
        
        {/* Stepper Header */}
        <div className="border-b border-border bg-card/45 p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display font-bold text-sm">Onboarding Wizard</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div 
                key={s} 
                className={`h-2 w-10 rounded-full transition-all duration-300 ${
                  s <= step ? "bg-primary" : "bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Wizard Panel Content */}
        <div className="p-8 flex-grow">
          <AnimatePresence mode="wait">
            
            {/* Step 1: Academic Stage Selection */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 mb-2 text-primary font-display font-semibold text-xs uppercase tracking-wider">
                  <School className="h-4 w-4" /> Academic Stage
                </div>
                <h3 className="font-display text-2xl font-extrabold">Where are you in your academic lifecycle?</h3>
                <p className="text-xs opacity-65">This sets the foundational level of recommendations and subjects.</p>
                
                <div className="space-y-3.5 mt-6">
                  {academicStages.map((stage) => (
                    <button
                      key={stage.label}
                      onClick={() => updateProfileData({ current_class: stage.label })}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                        profileData.current_class === stage.label 
                          ? "border-primary bg-primary/5 text-primary shadow-sm" 
                          : "border-border bg-card/25 hover:border-primary/50"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{stage.label}</div>
                        <div className="text-xs opacity-60 mt-0.5">{stage.desc}</div>
                      </div>
                      {profileData.current_class === stage.label && (
                        <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><Check className="h-3.5 w-3.5" /></div>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Profile details */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 mb-2 text-primary font-display font-semibold text-xs uppercase tracking-wider">
                  <Sparkles className="h-4 w-4" /> Personal Metrics
                </div>
                <h3 className="font-display text-2xl font-extrabold">Help us build your dashboard profile</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Full Name</label>
                    <input 
                      type="text" 
                      value={profileData.name}
                      onChange={(e) => updateProfileData({ name: e.target.value })}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Age</label>
                    <input 
                      type="number" 
                      value={profileData.age}
                      onChange={(e) => updateProfileData({ age: parseInt(e.target.value) || 16 })}
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Country</label>
                    <input 
                      type="text" 
                      value={profileData.country}
                      onChange={(e) => updateProfileData({ country: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">State / Province</label>
                    <input 
                      type="text" 
                      value={profileData.state}
                      onChange={(e) => updateProfileData({ state: e.target.value })}
                      placeholder="E.g., Maharashtra"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Academic Board</label>
                    <select 
                      value={profileData.board}
                      onChange={(e) => updateProfileData({ board: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm text-foreground"
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE / ISC</option>
                      <option value="State Board">State Board</option>
                      <option value="IB">IB / Cambridge</option>
                      <option value="University">University Syllabus</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Current GPA / Percentage</label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={profileData.gpa}
                      onChange={(e) => updateProfileData({ gpa: parseFloat(e.target.value) || 0 })}
                      placeholder="E.g. 9.2 or 88"
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-semibold opacity-70">Learning Style Preference</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Visual", "Auditory", "Practical"].map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => updateProfileData({ learning_style: style })}
                          className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                            profileData.learning_style === style
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-card/25"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Academic Interests & Weaknesses */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 mb-1 text-primary font-display font-semibold text-xs uppercase tracking-wider">
                  <Lightbulb className="h-4 w-4" /> Cognitive Profile
                </div>
                <h3 className="font-display text-2xl font-extrabold">Interests, Skills, & Subject preferences</h3>
                
                {/* Interest Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold opacity-70">Interests / Fields of Interest</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      placeholder="E.g. Artificial Intelligence, Marketing"
                      className="flex-grow px-3 py-2 rounded-lg border border-border bg-card/40 text-xs"
                    />
                    <button 
                      type="button"
                      onClick={() => { addTag("interests", interestInput); setInterestInput(""); }}
                      className="px-4 bg-primary text-primary-foreground text-xs rounded-lg font-semibold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {profileData.interests.map((t, i) => (
                      <span key={i} className="px-2.5 py-1 bg-primary/5 border border-primary/20 text-primary text-[10px] font-semibold rounded-full flex items-center gap-1">
                        {t} <button type="button" onClick={() => removeTag("interests", i)} className="hover:text-red-500 font-bold ml-1">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Skills Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold opacity-70">Current Skills</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="E.g. Python, Public Speaking"
                      className="flex-grow px-3 py-2 rounded-lg border border-border bg-card/40 text-xs"
                    />
                    <button 
                      type="button"
                      onClick={() => { addTag("skills", skillInput); setSkillInput(""); }}
                      className="px-4 bg-primary text-primary-foreground text-xs rounded-lg font-semibold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {profileData.skills.map((t, i) => (
                      <span key={i} className="px-2.5 py-1 bg-accent/5 border border-accent/25 text-accent text-[10px] font-semibold rounded-full flex items-center gap-1">
                        {t} <button type="button" onClick={() => removeTag("skills", i)} className="hover:text-red-500 font-bold ml-1">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Favorites & Weaknesses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-green-600 dark:text-green-400">Favorite Subjects</label>
                    <div className="flex gap-1.5">
                      <input 
                        type="text" 
                        value={favSubInput}
                        onChange={(e) => setFavSubInput(e.target.value)}
                        placeholder="E.g., Mathematics"
                        className="flex-grow px-2 py-1.5 rounded-lg border border-border bg-card/40 text-xs"
                      />
                      <button type="button" onClick={() => { addTag("favorite_subjects", favSubInput); setFavSubInput(""); }} className="px-2.5 bg-green-600 text-white text-xs rounded-lg font-bold">+</button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {profileData.favorite_subjects.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 bg-green-500/10 border border-green-500/30 text-green-600 dark:text-green-400 text-[10px] font-semibold rounded flex items-center gap-1">
                          {t} <button type="button" onClick={() => removeTag("favorite_subjects", i)} className="font-bold ml-0.5">×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-red-500">Weak Subjects (Critical for RAG)</label>
                    <div className="flex gap-1.5">
                      <input 
                        type="text" 
                        value={weakSubInput}
                        onChange={(e) => setWeakSubInput(e.target.value)}
                        placeholder="E.g., Physics"
                        className="flex-grow px-2 py-1.5 rounded-lg border border-border bg-card/40 text-xs"
                      />
                      <button type="button" onClick={() => { addTag("weak_subjects", weakSubInput); setWeakSubInput(""); }} className="px-2.5 bg-red-500 text-white text-xs rounded-lg font-bold">+</button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {profileData.weak_subjects.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 bg-red-500/10 border border-red-500/30 text-red-500 text-[10px] font-semibold rounded flex items-center gap-1">
                          {t} <button type="button" onClick={() => removeTag("weak_subjects", i)} className="font-bold ml-0.5">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Goals & Options */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 mb-1 text-primary font-display font-semibold text-xs uppercase tracking-wider">
                  <Target className="h-4 w-4" /> Career Targets
                </div>
                <h3 className="font-display text-2xl font-extrabold">Aspirations, Budget & Dream targets</h3>
                
                <div className="space-y-4 mt-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Describe your Career Goals / Dream Role</label>
                    <textarea 
                      value={profileData.career_goals}
                      onChange={(e) => updateProfileData({ career_goals: e.target.value })}
                      placeholder="E.g. I want to build a startup in space technology or work as a deep learning engineer..."
                      className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 focus:outline-none focus:border-primary text-xs h-20 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold opacity-70">Annual Education Budget (INR)</label>
                      <input 
                        type="number" 
                        value={profileData.budget}
                        onChange={(e) => updateProfileData({ budget: parseInt(e.target.value) || 50000 })}
                        className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold opacity-70">Preferred Language</label>
                      <input 
                        type="text" 
                        value={profileData.preferred_language}
                        onChange={(e) => updateProfileData({ preferred_language: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-border bg-card/40 text-xs"
                      />
                    </div>
                  </div>

                  {/* Toggle Fields */}
                  <div className="glass p-4 rounded-xl border border-border space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold opacity-85">Plans to Study / Work Abroad?</span>
                      <input 
                        type="checkbox" 
                        checked={profileData.abroad_plans}
                        onChange={(e) => updateProfileData({ abroad_plans: e.target.checked })}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-card/50"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-border/40 pt-2">
                      <span className="font-semibold opacity-85">Interested in Government Examinations? (UPSC, etc.)</span>
                      <input 
                        type="checkbox" 
                        checked={profileData.government_job_interest}
                        onChange={(e) => updateProfileData({ government_job_interest: e.target.checked })}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-card/50"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-border/40 pt-2">
                      <span className="font-semibold opacity-85">Interested in Entrepreneurship / Startups?</span>
                      <input 
                        type="checkbox" 
                        checked={profileData.entrepreneurship_interest}
                        onChange={(e) => updateProfileData({ entrepreneurship_interest: e.target.checked })}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-card/50"
                      />
                    </div>
                  </div>

                  {/* Dream Companies Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold opacity-70">Dream Hiring Companies</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={companyInput}
                        onChange={(e) => setCompanyInput(e.target.value)}
                        placeholder="E.g. SpaceX, Google, ISRO"
                        className="flex-grow px-3 py-2 rounded-lg border border-border bg-card/40 text-xs"
                      />
                      <button type="button" onClick={() => { addTag("dream_companies", companyInput); setCompanyInput(""); }} className="px-4 bg-primary text-primary-foreground text-xs rounded-lg font-semibold">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {profileData.dream_companies.map((t, i) => (
                        <span key={i} className="px-2.5 py-1 bg-primary/5 border border-primary/20 text-primary text-[10px] font-semibold rounded flex items-center gap-1">
                          {t} <button type="button" onClick={() => removeTag("dream_companies", i)} className="font-bold ml-1">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Control Footer */}
        <div className="border-t border-border bg-card/45 p-6 flex items-center justify-between">
          <button 
            onClick={prevStep}
            disabled={step === 1 || loading}
            className="px-4 py-2 rounded-lg border border-border bg-card/50 text-xs font-semibold flex items-center gap-1 hover:bg-card disabled:opacity-40 transition-all"
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </button>
          
          {step < 4 ? (
            <button 
              onClick={nextStep}
              className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1 hover:opacity-95 shadow-md shadow-primary/25 transition-all"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button 
              onClick={handleFinish}
              disabled={loading || !profileData.name.trim()}
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center gap-1.5 hover:opacity-95 shadow-lg shadow-primary/25 disabled:opacity-55 transition-all"
            >
              {loading ? "Analyzing profile..." : "Build My Learning OS"}
              <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
