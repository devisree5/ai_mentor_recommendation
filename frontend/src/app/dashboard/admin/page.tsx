"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { 
  ShieldAlert, Users, Compass, Award, BarChart3, 
  Activity, Loader2, Plus, CheckCircle, Terminal, AlertCircle 
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdminConsole() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom Career form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Technology");
  const [desc, setDesc] = useState("");
  const [skillsStr, setSkillsStr] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    setLoading(true);
    try {
      const s = await api.admin.getStats();
      setStats(s);
      
      const u = await api.admin.getUsers();
      setUsers(u);

      const l = await api.admin.getLogs();
      setLogs(l);
    } catch (e) {
      console.error("Error loading admin stats", e);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(false);
    setFormLoading(true);

    if (!title.trim() || !desc.trim()) {
      setFormError("Title and description are required.");
      setFormLoading(false);
      return;
    }

    const payload = {
      title,
      category,
      description: desc,
      required_skills: skillsStr.split(",").map(s => s.trim()).filter(Boolean),
      salary_india: { entry: "5 LPA", mid: "12 LPA", senior: "28 LPA" },
      salary_intl: { entry: "$50k", mid: "$95k", senior: "$160k" },
      colleges: ["IITs", "NITs"],
      universities: ["Stanford", "MIT"],
      exams: ["JEE", "GRE"],
      degrees: ["B.Tech", "M.S."],
      roadmap: [
        { id: "step-1", label: "Foundation", description: "Complete undergraduate degrees.", timeframe: "4 Years", difficulty: "Medium" }
      ],
      books: [],
      courses: [],
      certifications: [],
      resources: [],
      hiring_companies: [],
      work_life_balance: "Medium",
      pros: ["Intellectual satisfaction"],
      cons: ["Tight timelines"],
      trends: ["AI Acceleration"],
      ai_impact: "Generative AI improves basic code/design tasks.",
      alternatives: []
    };

    try {
      await api.admin.createCareer(payload);
      setFormSuccess(true);
      setTitle("");
      setDesc("");
      setSkillsStr("");
      // Reload stats
      const s = await api.admin.getStats();
      setStats(s);
    } catch (err: any) {
      setFormError(err.message || "Failed to create career.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <span className="text-xs opacity-60">Reading Admin database logs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Warning Badge */}
      <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 text-xs flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 shrink-0" />
        <span className="font-semibold">Superuser Mode Active. You have full access to read telemetry, edit career options, and query student rosters.</span>
      </div>

      {/* Analytics widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass p-4 rounded-xl border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold opacity-50 uppercase">Total Students</span>
            <Users className="h-4.5 w-4.5 text-primary" />
          </div>
          <div className="font-display font-extrabold text-2xl">{stats?.total_users || 0}</div>
          <div className="text-[9px] opacity-40 mt-1">Onboarded: {stats?.onboarded_users || 0} users</div>
        </div>

        <div className="glass p-4 rounded-xl border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold opacity-50 uppercase">Career Datasets</span>
            <Compass className="h-4.5 w-4.5 text-accent" />
          </div>
          <div className="font-display font-extrabold text-2xl">{stats?.total_careers || 0}</div>
          <div className="text-[9px] opacity-40 mt-1">Indexed in local vector search</div>
        </div>

        <div className="glass p-4 rounded-xl border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold opacity-50 uppercase">Completed Tests</span>
            <Award className="h-4.5 w-4.5 text-primary" />
          </div>
          <div className="font-display font-extrabold text-2xl">{stats?.total_assessments || 0}</div>
          <div className="text-[9px] opacity-40 mt-1">Personality + Interests + Aptitude</div>
        </div>

        <div className="glass p-4 rounded-xl border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold opacity-50 uppercase">Average GPA</span>
            <BarChart3 className="h-4.5 w-4.5 text-accent" />
          </div>
          <div className="font-display font-extrabold text-2xl">{stats?.average_gpa || 0.0}</div>
          <div className="text-[9px] opacity-40 mt-1">Class 10 & 12 weighted mean</div>
        </div>
      </div>

      {/* Roster & Seed panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* User Roster */}
        <div className="lg:col-span-2 glass p-6 rounded-2xl border border-border space-y-4">
          <h3 className="font-display font-extrabold text-base flex items-center gap-2">
            <Users className="h-4.5 w-4.5 text-primary" /> Registered Students Roster
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border opacity-50 font-semibold">
                  <th className="pb-2">Email Account</th>
                  <th className="pb-2">Profile Name</th>
                  <th className="pb-2">Current Class</th>
                  <th className="pb-2 text-right">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/30 last:border-b-0 py-2.5">
                    <td className="py-2.5 font-semibold">{u.email}</td>
                    <td className="py-2.5">{u.profile?.name || "Student"}</td>
                    <td className="py-2.5">{u.profile?.current_class || "Class 10"}</td>
                    <td className="py-2.5 text-right">
                      <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                        u.is_admin ? "bg-red-500/10 text-red-500" : "bg-primary/10 text-primary"
                      }`}>{u.is_admin ? "Admin" : "Student"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add custom Career Form */}
        <div className="glass p-6 rounded-2xl border border-border space-y-4">
          <h3 className="font-display font-extrabold text-base flex items-center gap-2">
            <Plus className="h-4.5 w-4.5 text-primary" /> Add Custom Career
          </h3>

          {formSuccess && (
            <div className="p-3 bg-green-500/5 border border-green-500/20 text-green-600 dark:text-green-400 text-xs rounded-lg flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Career options uploaded successfully!</span>
            </div>
          )}

          {formError && (
            <div className="p-3 bg-red-500/5 border border-red-500/20 text-red-500 text-xs rounded-lg flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateCareer} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="font-semibold opacity-70">Career Title</label>
              <input 
                type="text" 
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. Blockchain Developer"
                className="w-full px-3 py-2 bg-card/45 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
            </div>
            
            <div className="space-y-1">
              <label className="font-semibold opacity-70">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-card/45 border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
              >
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare & Medicine</option>
                <option value="Finance">Finance & Business</option>
                <option value="Art & Design">Art & Design</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold opacity-70">Description</label>
              <textarea 
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Describe role responsibilities..."
                className="w-full px-3 py-2 bg-card/45 border border-border rounded-lg focus:outline-none focus:border-primary h-20 resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold opacity-70">Required Skills (Comma separated)</label>
              <input 
                type="text" 
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                placeholder="E.g., Cryptography, Rust, Go"
                className="w-full px-3 py-2 bg-card/45 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
            </div>

            <button 
              type="submit" 
              disabled={formLoading}
              className="w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 disabled:opacity-55 shadow-md shadow-primary/20"
            >
              {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <>
                  <Plus className="h-4 w-4" /> Seed Career Path
                </>
              )}
            </button>
          </form>
        </div>

      </div>

      {/* AI Log Telemetry */}
      <div className="glass p-6 rounded-2xl border border-border space-y-4">
        <h3 className="font-display font-extrabold text-base flex items-center gap-2">
          <Terminal className="h-4.5 w-4.5 text-accent" /> AI Engine Execution Logs
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse font-mono">
            <thead>
              <tr className="border-b border-border opacity-50 font-semibold">
                <th className="pb-2">Timestamp</th>
                <th className="pb-2">AI Model</th>
                <th className="pb-2">Action / Query Type</th>
                <th className="pb-2">Tokens Used</th>
                <th className="pb-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} className="border-b border-border/30 last:border-b-0 py-2.5">
                  <td className="py-2.5 text-foreground/50">{log.timestamp}</td>
                  <td className="py-2.5 text-primary font-semibold">{log.model}</td>
                  <td className="py-2.5">{log.action}</td>
                  <td className="py-2.5 font-bold">{log.tokens}</td>
                  <td className="py-2.5 text-right text-green-500 font-bold">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
