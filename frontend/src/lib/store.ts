import { create } from "zustand";
import { api } from "./api";

// --- Auth Store ---
interface AuthState {
  token: string | null;
  user: any | null;
  isAdmin: boolean;
  initialized: boolean;
  setToken: (token: string | null, isAdmin?: boolean) => void;
  setUser: (user: any | null) => void;
  initialize: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAdmin: false,
  initialized: false,
  setToken: (token, isAdmin = false) => {
    if (token) {
      localStorage.setItem("careeros_token", token);
      localStorage.setItem("careeros_is_admin", isAdmin ? "true" : "false");
      set({ token, isAdmin });
    } else {
      localStorage.removeItem("careeros_token");
      localStorage.removeItem("careeros_is_admin");
      set({ token: null, isAdmin: false, user: null });
    }
  },
  setUser: (user) => set({ user }),
  initialize: async () => {
    if (get().initialized) return;
    const token = localStorage.getItem("careeros_token");
    const isAdmin = localStorage.getItem("careeros_is_admin") === "true";
    if (token) {
      set({ token, isAdmin });
      try {
        const user = await api.auth.getMe();
        set({ user, initialized: true });
      } catch (e) {
        localStorage.removeItem("careeros_token");
        localStorage.removeItem("careeros_is_admin");
        set({ token: null, isAdmin: false, user: null, initialized: true });
      }
    } else {
      set({ initialized: true });
    }
  },
  logout: () => {
    localStorage.removeItem("careeros_token");
    localStorage.removeItem("careeros_is_admin");
    set({ token: null, user: null, isAdmin: false });
  }
}));


// --- Onboarding Store ---
interface OnboardingState {
  step: number;
  profileData: {
    name: string;
    age: number;
    country: string;
    state: string;
    board: string;
    current_class: string;
    gpa: number;
    interests: string[];
    favorite_subjects: string[];
    skills: string[];
    weak_subjects: string[];
    learning_style: string;
    budget: number;
    preferred_language: string;
    career_goals: string;
    dream_companies: string[];
    abroad_plans: boolean;
    government_job_interest: boolean;
    entrepreneurship_interest: boolean;
  };
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateProfileData: (data: Partial<OnboardingState["profileData"]>) => void;
  resetOnboarding: () => void;
}

const initialProfileData = {
  name: "",
  age: 16,
  country: "India",
  state: "",
  board: "CBSE",
  current_class: "After Class 10",
  gpa: 8.5,
  interests: [],
  favorite_subjects: [],
  skills: [],
  weak_subjects: [],
  learning_style: "Visual",
  budget: 50000,
  preferred_language: "English",
  career_goals: "",
  dream_companies: [],
  abroad_plans: false,
  government_job_interest: false,
  entrepreneurship_interest: false,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 1,
  profileData: initialProfileData,
  setStep: (step) => set({ step }),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: Math.max(1, state.step - 1) })),
  updateProfileData: (data) => set((state) => ({ profileData: { ...state.profileData, ...data } })),
  resetOnboarding: () => set({ step: 1, profileData: initialProfileData }),
}));


// --- Learning Store ---
interface LearningState {
  subjects: any[];
  loading: boolean;
  fetchLearningRoadmap: () => Promise<void>;
  toggleResourceCompletion: (resourceId: string, completed: boolean, timeSpent?: number, score?: number) => Promise<void>;
}

export const useLearningStore = create<LearningState>((set) => ({
  subjects: [],
  loading: false,
  fetchLearningRoadmap: async () => {
    set({ loading: true });
    try {
      const subjects = await api.learning.getRoadmap();
      set({ subjects, loading: false });
    } catch (e) {
      set({ loading: false });
      console.error("Error fetching learning roadmap", e);
    }
  },
  toggleResourceCompletion: async (resourceId, completed, timeSpent = 0, score) => {
    try {
      const res = await api.learning.updateProgress(resourceId, completed, timeSpent, score);
      const serverTimeSpent = res.time_spent || 0;
      
      // Update local state and study timer counts
      set((state) => {
        const updatedSubjects = state.subjects.map((sub) => {
          const updatedChapters = sub.chapters.map((ch: any) => {
            const updatedResources = ch.resources.map((r: any) => {
              if (r.id === resourceId) {
                return { ...r, completed, time_spent: serverTimeSpent };
              }
              return r;
            });
            return { ...ch, resources: updatedResources };
          });
          return { ...sub, chapters: updatedChapters };
        });
        return { subjects: updatedSubjects };
      });
    } catch (e) {
      console.error("Error updating resource progress", e);
    }
  }
}));


// --- Schedule/Timetable Store ---
interface ScheduleSlot {
  id: string;
  user_id: string;
  subject_name: string;
  date: string;
  start_time: string;
  duration: number;
  completed: boolean;
}


interface ScheduleState {
  schedules: ScheduleSlot[];
  loading: boolean;
  fetchSchedules: () => Promise<void>;
  createSchedule: (slot: any) => Promise<void>;
  toggleScheduleCompleted: (id: string, completed: boolean) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
}

export const useScheduleStore = create<ScheduleState>((set, get) => ({
  schedules: [],
  loading: false,
  fetchSchedules: async () => {
    set({ loading: true });
    try {
      const list = await api.learning.getSchedule();
      set({ schedules: list, loading: false });
    } catch (e) {
      set({ loading: false });
      console.error("Error fetching schedules", e);
    }
  },
  createSchedule: async (slot) => {
    try {
      const newSlot = await api.learning.createSchedule(slot);
      set({ schedules: [...get().schedules, newSlot] });
    } catch (e) {
      console.error("Error creating schedule", e);
    }
  },
  toggleScheduleCompleted: async (id, completed) => {
    try {
      await api.learning.updateSchedule(id, { completed });
      set({
        schedules: get().schedules.map(s => s.id === id ? { ...s, completed } : s)
      });
    } catch (e) {
      console.error("Error updating schedule status", e);
    }
  },
  deleteSchedule: async (id) => {
    try {
      await api.learning.deleteSchedule(id);
      set({
        schedules: get().schedules.filter(s => s.id !== id)
      });
    } catch (e) {
      console.error("Error deleting schedule", e);
    }
  }
}));


// --- Chat Store ---
interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  message: string;
  created_at: string;
}

interface ChatState {
  messages: ChatMessage[];
  recommendedTasks: string[];
  loading: boolean;
  fetchHistory: () => Promise<void>;
  sendMessage: (msg: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  recommendedTasks: [],
  loading: false,
  fetchHistory: async () => {
    set({ loading: true });
    try {
      const list = await api.chat.getHistory();
      set({ messages: list, loading: false });
    } catch (e) {
      set({ loading: false });
      console.error("Error fetching chat history", e);
    }
  },
  sendMessage: async (message) => {
    try {
      const reply = await api.chat.sendMessage(message);
      
      // We manually append user message then assistant response
      const userMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "user",
        message,
        created_at: new Date().toISOString()
      };
      const assistantMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: "assistant",
        message: reply.reply,
        created_at: new Date().toISOString()
      };
      
      set({ 
        messages: [...get().messages, userMsg, assistantMsg],
        recommendedTasks: reply.recommended_tasks || []
      });
    } catch (e) {
      console.error("Error sending message", e);
    }
  },
  clearHistory: async () => {
    try {
      await api.chat.clearHistory();
      set({ messages: [], recommendedTasks: [] });
    } catch (e) {
      console.error("Error clearing chat history", e);
    }
  }
}));


