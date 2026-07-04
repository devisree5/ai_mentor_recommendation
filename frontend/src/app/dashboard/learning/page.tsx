"use client";

import { useEffect, useState, useRef } from "react";
import { useLearningStore } from "@/lib/store";
import { 
  BookOpen, Video, FileText, CheckCircle2, ChevronRight, Loader2, 
  HelpCircle, Eye, ArrowRight, Award, Trophy, Play, CheckCircle,
  Clock, Pause, ExternalLink, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function LearningCenter() {
  const { subjects, loading, fetchLearningRoadmap, toggleResourceCompletion } = useLearningStore();
  const [selectedResource, setSelectedResource] = useState<any>(null);
  
  // Stopwatch state
  const [studySeconds, setStudySeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const studySecondsRef = useRef(0);
  studySecondsRef.current = studySeconds;

  // Quiz Engine state
  const [quizAnswers, setQuizAnswers] = useState<Dict<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    fetchLearningRoadmap();
  }, []);

  // Timer interval loop
  useEffect(() => {
    let interval: any = null;
    if (selectedResource && timerActive) {
      interval = setInterval(() => {
        setStudySeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedResource, timerActive]);

  // Sync study time to backend
  const syncStudyTime = async (resId: string, seconds: number, forceComplete?: boolean) => {
    if (seconds < 5 && forceComplete === undefined) return; // Skip minor lookups
    const minutes = Math.max(1, Math.round(seconds / 60));
    
    // Retrieve current completion status
    const resObj = findResourceById(resId);
    const isCompleted = forceComplete !== undefined ? forceComplete : (resObj?.completed || false);
    
    await toggleResourceCompletion(resId, isCompleted, minutes);
  };

  const findResourceById = (resId: string) => {
    for (const sub of subjects) {
      for (const ch of sub.chapters) {
        const found = ch.resources.find((r: any) => r.id === resId);
        if (found) return found;
      }
    }
    return null;
  };

  const handleOpenResource = (res: any) => {
    // Sync time spent on previously active resource before switching
    if (selectedResource) {
      syncStudyTime(selectedResource.id, studySecondsRef.current);
    }
    
    setSelectedResource(res);
    setStudySeconds(0);
    setTimerActive(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  const handleQuizAnswer = (qId: string, choice: string) => {
    setQuizAnswers({ ...quizAnswers, [qId]: choice });
  };

  const handleQuizSubmit = async (questions: any) => {
    let score = 0;
    Object.keys(questions).forEach((key) => {
      if (quizAnswers[key] === questions[key].ans) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
    
    // Sync quiz completion with elapsed study time and score
    await syncStudyTime(selectedResource.id, studySeconds, true);
    
    // Reload subjects roadmap to show progress updates
    fetchLearningRoadmap();
  };

  const handleMarkAsCompleted = async (res: any) => {
    const completed = !res.completed;
    
    // Sync progress and clear stopwatch buffer
    await syncStudyTime(res.id, studySeconds, completed);
    setStudySeconds(0);
    
    // Update local resource state
    setSelectedResource({ ...res, completed });
    fetchLearningRoadmap();
  };

  // Helper to parse practice quiz content JSON
  const parseQuizContent = (contentStr: string) => {
    try {
      const parsed = JSON.parse(contentStr);
      return [
        {
          id: "q1",
          question: parsed.q1 || "Sample question",
          options: parsed.options || ["A", "B", "C", "D"],
          ans: parsed.ans
        }
      ];
    } catch (e) {
      return [
        {
          id: "q1",
          question: "Which of the following describes Newton's first law?",
          options: ["F = ma", "Every action has reaction", "Inertia of body", "Universal gravitation"],
          ans: "Inertia of body"
        }
      ];
    }
  };

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Helper to resolve resource domains
  const getResourceDomainLabel = (url: string) => {
    if (!url) return null;
    if (url.includes("w3schools.com")) return "W3Schools Docs";
    if (url.includes("geeksforgeeks.org")) return "GeeksforGeeks Tutorial";
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube Video";
    if (url.includes("arxiv.org")) return "arXiv Research Paper";
    return "External Reference Link";
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      
      {/* Syllabus Tree Navigator */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-base flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" /> Learning Roadmap
          </h3>
          <button 
            onClick={() => fetchLearningRoadmap()}
            className="p-1.5 rounded-lg border border-border bg-card/45 hover:bg-card hover:text-primary transition-all"
            title="Refresh Syllabus"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          {subjects.map((sub) => (
            <div key={sub.id} className="glass p-5 rounded-2xl border border-border space-y-4 text-left">
              <div>
                <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold uppercase">{sub.grade_level}</span>
                <h4 className="font-display font-extrabold text-sm mt-1">{sub.name}</h4>
                <p className="text-[10px] opacity-60 mt-0.5">{sub.description}</p>
              </div>

              {/* Chapters List */}
              <div className="space-y-4 pt-2 border-t border-border/20">
                {sub.chapters.map((ch: any) => (
                  <div key={ch.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold truncate max-w-[65%]">{ch.name}</span>
                      <span className="text-[9px] opacity-50 font-medium whitespace-nowrap">{ch.difficulty} • {ch.estimated_time}m</span>
                    </div>

                    {/* Resources List */}
                    <div className="space-y-1.5 pl-2">
                      {ch.resources.map((res: any) => {
                        const isVideo = res.type === "video";
                        const isQuiz = res.type === "mock_test";
                        const completed = res.completed;
                        const active = selectedResource?.id === res.id;
                        
                        return (
                          <button
                            key={res.id}
                            onClick={() => handleOpenResource(res)}
                            className={`w-full text-left flex items-center justify-between p-2 rounded-lg border text-[11px] font-medium transition-all ${
                              active 
                                ? "border-primary bg-primary/5 text-primary" 
                                : "border-border/40 bg-card/25 hover:border-primary/30"
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              {isVideo ? <Video className="h-3.5 w-3.5 shrink-0" /> : <FileText className="h-3.5 w-3.5 shrink-0" />}
                              <span className="truncate">{res.title}</span>
                            </div>
                            
                            <div className="flex items-center gap-1.5 shrink-0">
                              {res.time_spent > 0 && (
                                <span className="text-[9px] opacity-55 font-mono">{res.time_spent}m</span>
                              )}
                              {completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 fill-green-500/10" />
                              ) : (
                                <ChevronRight className="h-3 w-3 opacity-40" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resource Content Viewer */}
      <div className="xl:col-span-2 space-y-6">
        {selectedResource ? (
          <div className="glass p-6 md:p-8 rounded-2xl border border-border space-y-6 text-left relative overflow-hidden">
            
            {/* Stopwatch & Action Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/40 pb-4">
              <div>
                <span className="text-[9px] bg-primary/10 text-primary px-2.5 py-0.5 rounded font-bold uppercase">{selectedResource.type}</span>
                <h2 className="font-display font-extrabold text-lg mt-1.5">{selectedResource.title}</h2>
              </div>
              
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Active Study Timer */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-bold font-mono">
                  <Clock className={`h-4 w-4 ${timerActive ? "animate-pulse" : ""}`} />
                  <span>{formatTime(studySeconds)}</span>
                  <button 
                    onClick={() => setTimerActive(!timerActive)}
                    className="p-0.5 hover:bg-primary/20 rounded transition-colors ml-1"
                    title={timerActive ? "Pause Timer" : "Start Timer"}
                  >
                    {timerActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                </div>

                {selectedResource.type !== "mock_test" && (
                  <button
                    onClick={() => handleMarkAsCompleted(selectedResource)}
                    className={`px-4 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      selectedResource.completed 
                        ? "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400" 
                        : "border-border hover:bg-card"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {selectedResource.completed ? "Completed" : "Mark Complete"}
                  </button>
                )}
              </div>
            </div>

            {/* Time spent tracking indicator */}
            {selectedResource.time_spent > 0 && (
              <div className="p-3 bg-card border border-border rounded-xl text-xs flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>You have studied this resource for <strong>{selectedResource.time_spent} minutes</strong> in total.</span>
              </div>
            )}

            {/* Video Player */}
            {selectedResource.type === "video" && (
              <div className="space-y-4">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black relative border border-border">
                  {selectedResource.url ? (
                    <iframe
                      src={selectedResource.url}
                      title={selectedResource.title}
                      className="w-full h-full border-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white/60 text-xs">
                      <Play className="h-12 w-12 mb-2 opacity-50" />
                      <span>Video tutorial URL not configured.</span>
                    </div>
                  )}
                </div>
                {selectedResource.url && (
                  <a 
                    href={selectedResource.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary font-bold hover:underline"
                  >
                    Watch directly on YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* Notes/Text viewer */}
            {selectedResource.type === "note" && (
              <div className="space-y-4">
                <div className="p-5 bg-card/60 border border-border rounded-xl font-sans text-sm leading-relaxed whitespace-pre-wrap space-y-4">
                  {selectedResource.content || "Notes content is loading..."}
                </div>
                
                {selectedResource.url && (
                  <div className="pt-2">
                    <a
                      href={selectedResource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-border hover:border-primary hover:text-primary rounded-xl bg-card text-xs font-bold transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open {getResourceDomainLabel(selectedResource.url)}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Assignments viewer */}
            {selectedResource.type === "assignment" && (
              <div className="space-y-4">
                <div className="p-5 border border-dashed border-border rounded-xl space-y-3">
                  <div className="text-xs font-bold">Assignment Instructions:</div>
                  <p className="text-sm opacity-85 leading-relaxed whitespace-pre-wrap">
                    {selectedResource.content || "Implement a small project compiling these algorithms."}
                  </p>
                </div>
                {selectedResource.url && (
                  <div>
                    <a
                      href={selectedResource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-border hover:border-primary hover:text-primary rounded-xl bg-card text-xs font-bold transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View Project Guidelines
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Mock Test Quiz Engine */}
            {selectedResource.type === "mock_test" && (
              <div className="space-y-6">
                {quizSubmitted ? (
                  <div className="flex flex-col items-center py-8 text-center space-y-4">
                    <Trophy className="h-16 w-16 text-yellow-500 animate-bounce" />
                    <h3 className="font-display font-extrabold text-lg">Practice Quiz Submitted!</h3>
                    <div className="text-sm opacity-70">
                      You scored {quizScore} out of {parseQuizContent(selectedResource.content).length} correct.
                    </div>
                    
                    <div className="flex gap-3 mt-4">
                      <button 
                        onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                        className="px-4 py-2 border border-border bg-card/50 text-xs font-semibold rounded-lg hover:bg-card"
                      >
                        Retake Quiz
                      </button>
                      <button 
                        onClick={() => { setSelectedResource(null); fetchLearningRoadmap(); }}
                        className="px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:opacity-90 shadow-md shadow-primary/20"
                      >
                        Return to Syllabus
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {parseQuizContent(selectedResource.content).map((q) => (
                      <div key={q.id} className="space-y-3">
                        <div className="text-sm font-bold leading-normal">{q.question}</div>
                        <div className="grid grid-cols-1 gap-2 mt-3">
                          {q.options.map((opt: string) => {
                            const selected = quizAnswers[q.id] === opt;

                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleQuizAnswer(q.id, opt)}
                                className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between ${
                                  selected 
                                    ? "border-primary bg-primary/5 text-primary" 
                                    : "border-border/40 bg-card/20 hover:border-primary/45"
                                }`}
                              >
                                <span>{opt}</span>
                                {selected && <CheckCircle className="h-4 w-4 text-primary" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    
                    <div className="border-t border-border/40 pt-4 flex justify-end">
                      <button
                        onClick={() => handleQuizSubmit(parseQuizContent(selectedResource.content))}
                        disabled={Object.keys(quizAnswers).length < parseQuizContent(selectedResource.content).length}
                        className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 disabled:opacity-55 transition-all shadow-md shadow-primary/20"
                      >
                        Submit Test Answers
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[50vh] border border-dashed border-border rounded-2xl opacity-60 text-xs">
            <Eye className="h-6 w-6 mr-2 text-primary" /> Select any sub-chapter resource (Video, Notes, Test) on the left side to start studying.
          </div>
        )}
      </div>

    </div>
  );
}

interface Dict<TKey extends string | number | symbol, TValue> {
  [key: string]: TValue;
}
