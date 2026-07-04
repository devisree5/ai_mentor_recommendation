const API_BASE_URL = "http://localhost:8000/api";

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("careeros_token") : null;
  
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("careeros_token");
      localStorage.removeItem("careeros_is_admin");
      window.location.href = "/login";
      return null;
    }
    let errorData = { detail: "An error occurred" };
    try {
      errorData = await response.json();
    } catch (e) {
      // Not JSON
    }
    throw new Error(errorData.detail || "Request failed");
  }

  if (response.status === 204) return null;

  
  return response.json();
}

export const api = {
  // Auth
  auth: {
    register: (data: any) => apiFetch("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    login: (data: any) => apiFetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    googleLogin: (data: any) => apiFetch("/auth/google", { method: "POST", body: JSON.stringify(data) }),
    getMe: () => apiFetch("/auth/me"),
  },

  // Profile
  profile: {
    get: () => apiFetch("/profile/"),
    update: (data: any) => apiFetch("/profile/", { method: "PUT", body: JSON.stringify(data) }),
  },

  // Assessment
  assessment: {
    getQuestions: (type: string) => apiFetch(`/assessment/questions/${type}`),
    submit: (type: string, answers: any) => apiFetch("/assessment/submit", { method: "POST", body: JSON.stringify({ type, questions_answers: answers }) }),
    getResults: () => apiFetch("/assessment/results"),
  },

  // Career
  career: {
    recommend: (refresh?: boolean) => apiFetch(`/career/recommend${refresh ? "?refresh=true" : ""}`),
    list: () => apiFetch("/career/list"),
    getDetails: (id: string) => apiFetch(`/career/${id}`),
    bookmark: (id: string) => apiFetch(`/career/${id}/bookmark`, { method: "POST" }),
    getBookmarked: () => apiFetch("/career/bookmarked/list"),
    expandMindMap: (nodeId: string, label: string, pathHistory: string[]) => 
      apiFetch("/career/mindmap/expand", { 
        method: "POST", 
        body: JSON.stringify({ node_id: nodeId, label, path_history: pathHistory }) 
      }),
  },

  // Roadmap
  roadmap: {
    generate: (careerId: string) => apiFetch(`/roadmap/generate/${careerId}`, { method: "POST" }),
    getActive: () => apiFetch("/roadmap/active"),
    list: () => apiFetch("/roadmap/list"),
  },

  // Learning & Schedules
  learning: {
    getRoadmap: () => apiFetch("/learning/roadmap"),
    updateProgress: (resourceId: string, completed: boolean, timeSpent?: number, score?: number) => 
      apiFetch("/learning/progress", { 
        method: "POST", 
        body: JSON.stringify({ resource_id: resourceId, completed, time_spent: timeSpent, score }) 
      }),
    
    getSchedule: () => apiFetch("/learning/schedule"),
    createSchedule: (data: any) => apiFetch("/learning/schedule", { method: "POST", body: JSON.stringify(data) }),
    updateSchedule: (id: string, data: any) => apiFetch(`/learning/schedule/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteSchedule: (id: string) => apiFetch(`/learning/schedule/${id}`, { method: "DELETE" }),
  },

  // Chatbot
  chat: {
    sendMessage: (message: string) => apiFetch("/chat/message", { method: "POST", body: JSON.stringify({ message }) }),
    getHistory: () => apiFetch("/chat/history"),
    clearHistory: () => apiFetch("/chat/clear", { method: "POST" }),
  },

  // Admin

  admin: {
    getStats: () => apiFetch("/admin/stats"),
    getUsers: () => apiFetch("/admin/users"),
    createCareer: (data: any) => apiFetch("/admin/career", { method: "POST", body: JSON.stringify(data) }),
    getLogs: () => apiFetch("/admin/ai-logs"),
  }
};
