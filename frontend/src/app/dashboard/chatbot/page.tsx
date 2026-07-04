"use client";

import { useEffect, useState, useRef } from "react";
import { useChatStore, useAuthStore } from "@/lib/store";
import { 
  Send, Loader2, Sparkles, MessageSquare, Trash2, 
  User, CheckCircle2, ChevronRight, AlertCircle, Compass, HelpCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatbotPage() {
  const { messages, loading, recommendedTasks, fetchHistory, sendMessage, clearHistory } = useChatStore();
  const { user } = useAuthStore();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const msg = input;
    setInput("");
    await sendMessage(msg);
  };

  const handleTaskClick = async (taskText: string) => {
    if (loading) return;
    await sendMessage(`Can you help me with: ${taskText}`);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-stretch h-[80vh]">
      
      {/* Conversation Area */}
      <div className="xl:col-span-3 glass rounded-2xl border border-border flex flex-col justify-between overflow-hidden h-full">
        {/* Chat Header */}
        <div className="h-14 border-b border-border bg-card/45 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="font-display font-extrabold text-sm flex items-center gap-1.5">
              <MessageSquare className="h-4.5 w-4.5 text-primary" /> AI Career Mentor
            </span>
          </div>
          <button 
            onClick={clearHistory}
            className="p-1.5 rounded-lg border border-border bg-card/50 text-xs font-semibold text-red-500 hover:bg-red-500/5 transition-all flex items-center gap-1"
            title="Clear Chat Logs"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Logs
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-grow p-6 overflow-y-auto space-y-4 max-h-[60vh]">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center opacity-60 space-y-3">
              <Sparkles className="h-10 w-10 text-primary animate-pulse" />
              <div className="text-xs font-semibold">Your AI Career Mentor is ready</div>
              <p className="text-[10px] max-w-sm leading-relaxed">
                Ask about career suggestions, entrance exams, or request a customized study schedule for subjects you find challenging!
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isUser = m.sender === "user";
              return (
                <div 
                  key={m.id}
                  className={`flex items-start gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  <div className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser 
                      ? "bg-primary/10 border-primary/20 text-primary" 
                      : "bg-accent/10 border-accent/20 text-accent"
                  }`}>
                    {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  </div>
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed border ${
                    isUser 
                      ? "bg-primary text-primary-foreground border-primary rounded-tr-none" 
                      : "bg-card/75 border-border rounded-tl-none whitespace-pre-wrap text-left"
                  }`}>
                    {m.message}
                  </div>
                </div>
              );
            })
          )}
          {loading && (
            <div className="flex items-start gap-3 max-w-[80%] mr-auto">
              <div className="h-8 w-8 rounded-full border bg-accent/10 border-accent/20 text-accent flex items-center justify-center shrink-0">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="p-3.5 rounded-2xl bg-card border border-border text-xs italic opacity-60">
                AI Mentor is structuring schedule...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form onSubmit={handleSend} className="p-4 border-t border-border bg-card/25 flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message or ask for a weekly physics study plan..."
            className="flex-grow bg-card/50 border border-border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary transition-all"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="px-4 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-55 shadow-md shadow-primary/20"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Recommended Tasks and Profile Context panel */}
      <div className="glass rounded-2xl border border-border p-5 flex flex-col justify-between space-y-4 h-full overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold border-b border-border pb-2.5">
            <Compass className="h-4.5 w-4.5 text-primary" /> Cognitive Context
          </div>
          
          <div className="space-y-3.5 text-xs">
            <div>
              <span className="opacity-55 block">Target Stream:</span>
              <span className="font-bold text-primary">{user?.profile?.favorite_subjects?.[0] || "Science"}</span>
            </div>
            <div>
              <span className="opacity-55 block">Study Weaknesses:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                <span className="px-2 py-0.5 bg-red-500/10 text-red-500 rounded font-semibold text-[10px]">Physics</span>
                <span className="px-2 py-0.5 bg-red-500/10 text-red-500 rounded font-semibold text-[10px]">Calculus</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold border-b border-border pb-2.5">
            <Sparkles className="h-4.5 w-4.5 text-primary" /> Suggested AI Tasks
          </div>
          
          {recommendedTasks.length > 0 ? (
            <div className="space-y-2">
              {recommendedTasks.map((task) => (
                <button
                  key={task}
                  onClick={() => handleTaskClick(task)}
                  className="w-full text-left p-2.5 bg-card/60 hover:bg-card border border-border hover:border-primary/50 text-[10px] font-semibold rounded-xl flex items-center justify-between group transition-all"
                >
                  <span className="truncate pr-2 group-hover:text-primary">{task}</span>
                  <ChevronRight className="h-3 w-3 shrink-0 opacity-40 group-hover:text-primary group-hover:opacity-100" />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <button 
                onClick={() => handleTaskClick("Create a 7-day study plan for Physics")}
                className="w-full text-left p-2.5 bg-card/40 border border-border hover:border-primary/50 text-[10px] font-semibold rounded-xl flex items-center justify-between group transition-all"
              >
                <span className="truncate pr-2">Create Physics Study Plan</span>
                <ChevronRight className="h-3 w-3 shrink-0 opacity-40" />
              </button>
              <button 
                onClick={() => handleTaskClick("Explain Calculus limits in simple terms")}
                className="w-full text-left p-2.5 bg-card/40 border border-border hover:border-primary/50 text-[10px] font-semibold rounded-xl flex items-center justify-between group transition-all"
              >
                <span className="truncate pr-2">Explain Limits simply</span>
                <ChevronRight className="h-3 w-3 shrink-0 opacity-40" />
              </button>
            </div>
          )}
        </div>

        <div className="p-3 bg-primary/5 border border-primary/20 rounded-xl text-[9px] opacity-60 leading-normal flex items-start gap-1.5">
          <HelpCircle className="h-4 w-4 shrink-0 text-primary" />
          <span>Ask questions like: 'What jobs fit PCM?' or 'How do I study for JEE?' to train your career advisor.</span>
        </div>
      </div>

    </div>
  );
}
