"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { 
  Sparkles, CheckCircle2, ChevronRight, Loader2, ArrowRight,
  BrainCircuit, Compass, Award, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";


export default function AssessmentPage() {
  const [activeTab, setActiveTab] = useState<"personality" | "interest" | "skill">("personality");
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Dict<string, string>>({});
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [submittedResult, setSubmittedResult] = useState<any>(null);
  
  const donePrevious = getCompletedResult(activeTab);
  
  useEffect(() => {
    loadQuestions(activeTab);
    loadPreviousResults();
  }, [activeTab]);

  async function loadQuestions(type: string) {
    setLoadingQuestions(true);
    setAnswers({});
    setSubmittedResult(null);
    try {
      const qList = await api.assessment.getQuestions(type);
      setQuestions(qList);
    } catch (e) {
      console.error("Error loading questions", e);
    } finally {
      setLoadingQuestions(false);
    }
  }

  async function loadPreviousResults() {
    try {
      const res = await api.assessment.getResults();
      setResults(res);
    } catch (e) {
      console.error("Error loading results", e);
    }
  }

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) return;
    
    setSubmitting(true);
    try {
      const res = await api.assessment.submit(activeTab, answers);
      setSubmittedResult(res.result);
      // Reload previous list
      loadPreviousResults();
    } catch (e) {
      console.error("Submission failed", e);
    } finally {
      setSubmitting(false);
    }
  };

  function getCompletedResult(type: string) {
    return results.find((r) => r.type === type);
  }

  const renderResultSummary = (type: string, resultData: any) => {
    if (type === "personality") {
      return (
        <div className="space-y-4">
          <div className="flex gap-2 items-center flex-wrap">
            {resultData.dominant_traits?.map((trait: string) => (
              <span key={trait} className="px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-xs font-bold rounded-full">{trait}</span>
            ))}
          </div>
          <p className="text-xs opacity-75 leading-relaxed">{resultData.summary}</p>
          <div className="grid grid-cols-2 gap-4 mt-2">
            {Object.entries(resultData.scores || {}).map(([key, val]: any) => (
              <div key={key} className="p-3 bg-card border border-border rounded-xl">
                <div className="text-[10px] uppercase font-bold opacity-50">{key}</div>
                <div className="font-display font-extrabold text-lg mt-0.5">{val}/5</div>
              </div>
            ))}
          </div>
        </div>
      );
    } else if (type === "interest") {
      return (
        <div className="space-y-3">
          <div className="p-4 bg-accent/5 border border-accent/20 rounded-xl">
            <div className="text-[10px] font-bold text-accent uppercase">PRIMARY PREFERENCE</div>
            <div className="font-display font-extrabold text-base mt-0.5">{resultData.primary_interest_domain}</div>
          </div>
          <p className="text-xs opacity-75">{resultData.choices_summary}</p>
        </div>
      );
    } else if (type === "skill") {
      return (
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-card border border-border rounded-xl">
            <div>
              <div className="text-[10px] font-bold opacity-50 uppercase">QUIZ SCORE</div>
              <div className="font-display font-extrabold text-base mt-0.5">{resultData.score} / {resultData.max_score}</div>
            </div>
            <span className="px-2.5 py-1 bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-bold rounded-full">{resultData.level}</span>
          </div>
          <p className="text-xs opacity-75 italic">"{resultData.message}"</p>
        </div>
      );
    }
    return null;
  };

  const tabs = [
    { id: "personality", label: "Personality", icon: BrainCircuit, desc: "Big Five / RIASEC traits" },
    { id: "interest", label: "Interests", icon: Compass, desc: "Dynamic fields affinity" },
    { id: "skill", label: "Skills Check", icon: Award, desc: "Aptitude & quantitative check" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Assessment Tabs selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const done = getCompletedResult(tab.id);
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between min-h-[120px] ${
                active 
                  ? "border-primary bg-primary/5 text-foreground neon-glow shadow-sm" 
                  : "border-border bg-card/40 hover:border-primary/40"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Icon className={`h-6 w-6 ${active ? "text-primary" : "opacity-60"}`} />
                {done && (
                  <span className="text-[9px] bg-green-500/10 border border-green-500/30 text-green-600 dark:text-green-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    Completed <CheckCircle2 className="h-3 w-3" />
                  </span>
                )}
              </div>
              
              <div className="mt-4">
                <div className="font-display font-extrabold text-sm">{tab.label}</div>
                <div className="text-[10px] opacity-60 mt-0.5">{tab.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Panel - Active Questionnaire or Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Questionnaire Form */}
        <div className="lg:col-span-2 glass p-6 md:p-8 rounded-2xl border border-border">
          <AnimatePresence mode="wait">
            {submittedResult ? (
              <motion.div
                key="results-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-display font-bold text-lg">
                  <CheckCircle2 className="h-6 w-6" /> Assessment Analysis Complete!
                </div>
                <p className="text-xs opacity-75">
                  Your responses have been processed and integrated into your Career OS profile. The recommendation engine and AI chatbot have been customized based on these settings.
                </p>
                
                <div className="p-5 border border-border bg-card/60 rounded-xl mt-4">
                  <h4 className="font-display font-extrabold text-sm mb-4 capitalize">{activeTab} Findings</h4>
                  {renderResultSummary(activeTab, submittedResult)}
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setSubmittedResult(null)}
                    className="px-5 py-2 border border-border bg-card/50 text-xs font-semibold rounded-lg hover:bg-card"
                  >
                    Retake Assessment
                  </button>
                  <Link 
                    href="/dashboard/career" 
                    className="px-5 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-95 flex items-center gap-1 shadow-md shadow-primary/20"
                  >
                    Explore Career Recommendations <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            ) : donePrevious ? (
              <motion.div
                key="previous-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-lg flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-500" /> Previous {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Report

                  </h3>
                  <button 
                    onClick={() => {
                      setSubmittedResult(null);
                      setAnswers({});
                    }}
                    className="text-xs text-primary font-bold hover:underline"
                  >
                    Retake Quiz
                  </button>
                </div>
                
                <div className="p-5 border border-border bg-card/50 rounded-xl">
                  {renderResultSummary(activeTab, donePrevious.result)}
                </div>
                
                <div className="text-[10px] opacity-40">
                  Completed on: {new Date(donePrevious.created_at).toLocaleDateString()}
                </div>
              </motion.div>
            ) : (
              <motion.form 
                key="questions-form"
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div>
                  <h3 className="font-display font-extrabold text-lg capitalize">{activeTab} Assessment</h3>
                  <p className="text-xs opacity-65 mt-0.5">Please answer all questions honestly. Answers affect AI career paths.</p>
                </div>

                {loadingQuestions ? (
                  <div className="flex flex-col items-center py-10 gap-2">
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                    <span className="text-xs opacity-60">Loading questions...</span>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {questions.map((q) => (
                      <div key={q.id} className="space-y-2 border-b border-border/30 pb-4 last:border-b-0">
                        <div className="text-xs font-bold leading-relaxed">{q.question}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                          {q.options.map((opt: string) => {
                            const selected = answers[q.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleSelectOption(q.id, opt)}
                                className={`py-2 px-3 rounded-lg border text-[11px] font-semibold text-center transition-all ${
                                  selected 
                                    ? "border-primary bg-primary/5 text-primary shadow-sm" 
                                    : "border-border bg-card/25 hover:border-primary/45"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-border/40 pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || Object.keys(answers).length < questions.length}
                    className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center gap-1.5 hover:opacity-95 disabled:opacity-55 transition-all shadow-lg shadow-primary/20"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                      <>
                        Evaluate Answers <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Side summary details card */}
        <div className="glass p-6 rounded-2xl border border-border space-y-4">
          <h4 className="font-display font-extrabold text-sm">Why take assessments?</h4>
          <div className="space-y-3.5 text-xs opacity-80 leading-relaxed">
            <div className="flex gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <span>**Customized Learning**: Tells the AI Mentor whether you prefer visual videos, written summaries, or practical tasks.</span>
            </div>
            <div className="flex gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <span>**Precise Salaries**: Helps the recommendation engine map career options to your aptitude.</span>
            </div>
            <div className="flex gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <span>**Weekly Schedules**: Recommends study timelines targeting weak subjects.</span>
            </div>
          </div>
          
          <div className="p-3 bg-card border border-border rounded-xl text-[10px] opacity-60 leading-normal">
            <AlertCircle className="h-4.5 w-4.5 mb-1.5 text-primary" />
            For best performance, complete the Personality and Interest quizzes before exploring careers.
          </div>
        </div>

      </div>

    </div>
  );
}

interface Dict<TKey extends string | number | symbol, TValue> {
  [key: string]: TValue;
}
