"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { 
  Sparkles, Compass, Loader2, Plus, Search,
  Award, Briefcase, GraduationCap, Laptop, BookOpen, AlertCircle, 
  MapPin, TrendingUp, ExternalLink, Bookmark, Check, HelpCircle,
  ChevronRight, ArrowRight, BookMarked
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

interface GraphNode {
  id: string;
  label: string;
  description: string;
  parent: string | null;
  children: string[];
  type: string;
  difficulty?: string;
  duration?: string;
  prerequisites?: string[];
  ai_explanation?: string;
  resources?: any;
  salary?: string;
  companies?: string[];
  future_scope?: string;
  match_percentage?: number;
  isExpanded?: boolean;
  streamUpgrade?: any;
}

const initialMindTreeNodes: Record<string, GraphNode> = {
  // Root Level 10
  "class-10": {
    id: "class-10",
    label: "Class 10 Options",
    description: "Choose a foundational stream to start branching out your academic pathways.",
    parent: null,
    children: ["pcm-12", "pcb-12", "commerce-12", "humanities-12"],
    type: "stream",
    match_percentage: 100,
    isExpanded: true
  },
  
  // Level 12 Streams
  "pcm-12": {
    id: "pcm-12",
    label: "Class 12 PCM (Science)",
    description: "Focus on Physics, Chemistry, and Mathematics. High analytical, technology, and engineering options.",
    parent: "class-10",
    children: ["btech", "bsc-physical", "barch", "nda"],
    type: "stream",
    match_percentage: 95,
    isExpanded: true,
    streamUpgrade: { favorite_subjects: ["Physics", "Mathematics", "Chemistry"], current_class: "Class 12" }
  },
  "pcb-12": {
    id: "pcb-12",
    label: "Class 12 PCB (Science)",
    description: "Focus on Physics, Chemistry, and Biology. Pathways in healthcare, clinical medicine, and biological sciences.",
    parent: "class-10",
    children: ["mbbs", "bds", "bpharm", "bsc-bio"],
    type: "stream",
    match_percentage: 90,
    isExpanded: true,
    streamUpgrade: { favorite_subjects: ["Biology", "Physics", "Chemistry"], current_class: "Class 12" }
  },
  "commerce-12": {
    id: "commerce-12",
    label: "Class 12 Commerce",
    description: "Focus on business structures, accounting rules, macroeconomics, and taxation laws.",
    parent: "class-10",
    children: ["bcom", "bba", "ca-track"],
    type: "stream",
    match_percentage: 85,
    isExpanded: true,
    streamUpgrade: { favorite_subjects: ["Accountancy", "Economics"], current_class: "Class 12" }
  },
  "humanities-12": {
    id: "humanities-12",
    label: "Class 12 Humanities",
    description: "Focus on human behavior, political sciences, historical timelines, and creative visual arts.",
    parent: "class-10",
    children: ["llb-law", "ba-psychology", "bfa-design"],
    type: "stream",
    match_percentage: 80,
    isExpanded: true,
    streamUpgrade: { favorite_subjects: ["History", "Political Science"], current_class: "Class 12" }
  },

  // PCM Downstream Options
  "btech": {
    id: "btech",
    label: "B.Tech / B.E (Engineering)",
    description: "4-year technical program. Select your preferred branch specialization.",
    parent: "pcm-12",
    children: ["btech-cs", "btech-mech", "btech-aero", "btech-robotics"],
    type: "degree",
    match_percentage: 94,
    isExpanded: true
  },
  "bsc-physical": {
    id: "bsc-physical",
    label: "B.Sc (Physical Sciences & Research)",
    description: "3-year curriculum focused on laboratory research, physical sciences, or pure mathematics.",
    parent: "pcm-12",
    children: ["bsc-physics", "bsc-maths"],
    type: "degree",
    match_percentage: 80,
    isExpanded: true
  },
  "barch": {
    id: "barch",
    label: "B.Arch (Architecture)",
    description: "5-year professional program for designing structures and regional layouts.",
    parent: "pcm-12",
    children: [],
    type: "degree",
    match_percentage: 75,
    isExpanded: false
  },
  "nda": {
    id: "nda",
    label: "NDA (National Defence Academy)",
    description: "Pre-commission training program for Army, Navy, and Air Force officer cadets.",
    parent: "pcm-12",
    children: [],
    type: "degree",
    match_percentage: 85,
    isExpanded: false
  },

  // B.Tech Specializations
  "btech-cs": {
    id: "btech-cs",
    label: "Computer Science Engineering",
    description: "Focus on software compilation, systems development, data algorithms, and artificial intelligence.",
    parent: "btech",
    children: [],
    type: "branch",
    match_percentage: 96,
    isExpanded: false
  },
  "btech-mech": {
    id: "btech Mech",
    label: "Mechanical Engineering",
    description: "Focus on thermodynamic systems, engines, structural mechanics, and materials.",
    parent: "btech",
    children: [],
    type: "branch",
    match_percentage: 85,
    isExpanded: false
  },
  "btech-aero": {
    id: "btech-aero",
    label: "Aerospace Engineering",
    description: "Focus on space craft designs, satellites, and rocketry propulsion systems.",
    parent: "btech",
    children: [],
    type: "branch",
    match_percentage: 84,
    isExpanded: false
  },
  "btech-robotics": {
    id: "btech-robotics",
    label: "Robotics & Automation",
    description: "Integration of intelligence with mechanics for automated drones and robotic systems.",
    parent: "btech",
    children: [],
    type: "branch",
    match_percentage: 91,
    isExpanded: false
  }
};

export default function CareerExplorer() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  
  // Custom Dynamic State
  const [treeNodes, setTreeNodes] = useState<Record<string, GraphNode>>(initialMindTreeNodes);
  const [startingNodeId, setStartingNodeId] = useState<string>("class-10");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("class-10");
  const [expandingNodeId, setExpandingNodeId] = useState<string | null>(null);
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  
  // Dynamic step traversal path
  const [selectedPath, setSelectedPath] = useState<string[]>(["class-10"]);
  
  // Suggestions list
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  // Search bar
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Dynamic Suggestion Generator matching active node context
  const updateSuggestionsForNode = useCallback((node: GraphNode, currentNodes = treeNodes) => {
    if (!node) return;
    const list: string[] = [];
    
    // Add its children labels
    if (node.children && node.children.length > 0) {
      node.children.forEach(cId => {
        const childNode = currentNodes[cId];
        if (childNode) list.push(childNode.label);
      });
    }
    
    // Add prerequisites
    if (node.prerequisites && node.prerequisites.length > 0) {
      node.prerequisites.forEach(p => list.push(p));
    }
    
    // Add hiring companies
    if (node.companies && node.companies.length > 0) {
      node.companies.forEach(c => list.push(c));
    }
    
    // Add resources
    if (node.resources?.courses) {
      node.resources.courses.forEach((c: any) => list.push(c.title));
    }
    if (node.resources?.books) {
      node.resources.books.forEach((b: any) => list.push(b.title));
    }
    
    // Fallback specific hardcoded matching list if empty or short
    const lowerLabel = node.label.toLowerCase();
    if (lowerLabel.includes("aerospace")) {
      const defaults = [
        "Rocket Propulsion", "Satellite Engineering", "Space Robotics", "Avionics", 
        "Aerodynamics", "CFD Simulation", "ISRO Scientist", "DRDO Scientist"
      ];
      defaults.forEach(d => { if (!list.includes(d)) list.push(d); });
    } else if (lowerLabel.includes("ai") || lowerLabel.includes("intelligence") || lowerLabel.includes("cs") || lowerLabel.includes("computer")) {
      const defaults = [
        "Python", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Computer Vision"
      ];
      defaults.forEach(d => { if (!list.includes(d)) list.push(d); });
    } else if (lowerLabel.includes("doctor") || lowerLabel.includes("mbbs") || lowerLabel.includes("pcb")) {
      const defaults = [
        "MBBS", "NEET Exam", "Clinical Residency", "Surgery Track", "Cardiology"
      ];
      defaults.forEach(d => { if (!list.includes(d)) list.push(d); });
    }

    if (list.length === 0) {
      const defaults = [
        "Entrance Exams", "Top Colleges", "Required Skills", "Subjects to Master", 
        "Semester Roadmap", "Capstone Projects", "Internships", "Certifications"
      ];
      defaults.forEach(d => list.push(d));
    }
    
    setSuggestions(Array.from(new Set(list)).slice(0, 10));
  }, [treeNodes]);

  // Start Node calculation matching user onboarding stages
  const getStartingNodeVal = useCallback((prof: any) => {
    if (!prof) return "class-10";
    const stage = (prof.current_class || "").toLowerCase();
    const favorite_subjects = prof.favorite_subjects || [];
    const interests = prof.interests || [];
    
    if (stage.includes("10") || stage.includes("tenth")) {
      return "class-10";
    }
    
    if (stage.includes("11") || stage.includes("12") || stage.includes("eleven") || stage.includes("twelve") || stage.includes("intermediate") || stage.includes("diploma")) {
      const isBio = favorite_subjects.includes("Biology") || interests.includes("Medicine") || interests.includes("Biotechnology") || interests.includes("Healthcare");
      const isComm = favorite_subjects.includes("Accountancy") || favorite_subjects.includes("Economics") || interests.includes("Finance") || interests.includes("Business");
      const isHum = favorite_subjects.includes("History") || favorite_subjects.includes("Political Science") || interests.includes("Art") || interests.includes("Design") || interests.includes("Law") || interests.includes("Writing");
      
      if (isBio) return "pcb-12";
      if (isComm) return "commerce-12";
      if (isHum) return "humanities-12";
      return "pcm-12";
    }
    
    if (stage.includes("graduate") || stage.includes("btech") || stage.includes("engineering") || stage.includes("be ") || stage.includes("bca") || stage.includes("bsc") || stage.includes("bcom") || stage.includes("working") || stage.includes("professional")) {
      const isBio = favorite_subjects.includes("Biology") || interests.includes("Medicine") || interests.includes("Biotechnology");
      if (isBio) return "bsc-bio";
      const isComm = favorite_subjects.includes("Accountancy") || interests.includes("Finance") || interests.includes("Business");
      if (isComm) return "ca-track";
      return "btech";
    }
    
    return "class-10";
  }, []);

  // Synchronize path and active node on starting node changes
  useEffect(() => {
    setSelectedPath([startingNodeId]);
    setSelectedNodeId(startingNodeId);
    const node = treeNodes[startingNodeId];
    if (node) {
      updateSuggestionsForNode(node);
    }
  }, [startingNodeId, treeNodes, updateSuggestionsForNode]);

  // On initial render, fetch Profile and Active Path
  useEffect(() => {
    async function init() {
      try {
        const prof = await api.profile.get();
        setProfile(prof);
        
        const startNode = getStartingNodeVal(prof);
        setStartingNodeId(startNode);
        
        // Load bookmarks
        const bk = await api.career.getBookmarked();
        setBookmarks(bk.map((b: any) => b.id));
        
        // Load active roadmap
        try {
          const act = await api.roadmap.getActive();
          setActiveRoadmapId(act.career_id);
        } catch (e) {}

      } catch (err) {
        console.error("Failed to initialize Career Explorer", err);
      }
    }
    init();
  }, [getStartingNodeVal]);

  // Handle stream upgrading trigger for Class 10 users
  const handleUpgradeStream = async (upgrade: any) => {
    setExpandingNodeId(selectedNodeId);
    try {
      await api.profile.update({
        current_class: upgrade.current_class,
        favorite_subjects: upgrade.favorite_subjects,
        board: profile?.board || "CBSE"
      });
      const prof = await api.profile.get();
      setProfile(prof);
      const startNode = getStartingNodeVal(prof);
      setStartingNodeId(startNode);
    } catch (e) {
      console.error("Error upgrading stream", e);
    } finally {
      setExpandingNodeId(null);
    }
  };

  // Traverse and update active selection path
  const handlePathNodeClick = (nodeId: string, levelIndex: number) => {
    const newPath = selectedPath.slice(0, levelIndex + 1);
    setSelectedPath(newPath);
    setSelectedNodeId(nodeId);
    const node = treeNodes[nodeId];
    if (node) {
      updateSuggestionsForNode(node);
    }
  };

  const handleSelectChild = (childId: string, levelIndex: number) => {
    const newPath = [...selectedPath.slice(0, levelIndex + 1), childId];
    setSelectedPath(newPath);
    setSelectedNodeId(childId);
    const node = treeNodes[childId];
    if (node) {
      updateSuggestionsForNode(node);
    }
  };

  // AI Expand Node Event (Infinite Tree Node Expansion)
  const handleExpandNode = async (nodeId: string) => {
    const node = treeNodes[nodeId];
    if (!node) return;

    // Calculate full path leading here
    const pathHistory: string[] = [];
    selectedPath.forEach(id => {
      const n = treeNodes[id];
      if (n) pathHistory.push(n.label);
    });

    setExpandingNodeId(nodeId);
    try {
      const childBranches = await api.career.expandMindMap(nodeId, node.label, pathHistory);
      
      if (childBranches && childBranches.length > 0) {
        const updatedNodes = { ...treeNodes };
        const newChildIds: string[] = [];
        
        childBranches.forEach((cb: any) => {
          const uniqueId = cb.id || `${nodeId}-${cb.label.toLowerCase().replace(/\s+/g, "-")}`;
          newChildIds.push(uniqueId);
          updatedNodes[uniqueId] = {
            ...cb,
            id: uniqueId,
            parent: nodeId,
            children: cb.children || [],
            isExpanded: true
          };
        });
        
        updatedNodes[nodeId] = {
          ...node,
          children: Array.from(new Set([...(node.children || []), ...newChildIds])),
          isExpanded: true
        };
        
        setTreeNodes(updatedNodes);
        
        // Auto select first generated child
        if (newChildIds.length > 0) {
          const activeLevel = selectedPath.indexOf(nodeId);
          const nextPath = [...selectedPath.slice(0, activeLevel + 1), newChildIds[0]];
          setSelectedPath(nextPath);
          setSelectedNodeId(newChildIds[0]);
          updateSuggestionsForNode(updatedNodes[newChildIds[0]], updatedNodes);
        }
      }
    } catch (e) {
      console.error("AI Node expansion error", e);
    } finally {
      setExpandingNodeId(null);
    }
  };

  // Click handler on suggestions
  const handleSuggestionClick = async (suggestionText: string) => {
    // Check if node already exists
    const match = Object.values(treeNodes).find(n => n.label.toLowerCase() === suggestionText.toLowerCase());
    if (match) {
      // Find its path from root
      const parentChain: string[] = [];
      let curr: string | null = match.id;
      while (curr) {
        const n: GraphNode | undefined = treeNodes[curr];
        if (n) {
          parentChain.unshift(n.id);
          curr = n.parent;
        } else {
          break;
        }
      }
      setSelectedPath(parentChain);
      setSelectedNodeId(match.id);
      updateSuggestionsForNode(match);
      return;
    }

    // Create dynamic node
    const parentId = selectedNodeId;
    const parentNode = treeNodes[parentId];
    if (!parentNode) return;

    const uniqueId = `dyn-${suggestionText.toLowerCase().replace(/\s+/g, "-")}`;
    const newChild: GraphNode = {
      id: uniqueId,
      label: suggestionText,
      description: `Targeting your path in ${suggestionText}.`,
      parent: parentId,
      children: [],
      type: "specialization",
      match_percentage: Math.floor(Math.random() * 20) + 80,
      isExpanded: false
    };

    const updatedNodes = {
      ...treeNodes,
      [uniqueId]: newChild,
      [parentId]: {
        ...parentNode,
        children: Array.from(new Set([...(parentNode.children || []), uniqueId])),
        isExpanded: true
      }
    };

    setTreeNodes(updatedNodes);
    
    const activeLevel = selectedPath.indexOf(parentId);
    const nextPath = [...selectedPath.slice(0, activeLevel + 1), uniqueId];
    setSelectedPath(nextPath);
    setSelectedNodeId(uniqueId);
    
    setExpandingNodeId(uniqueId);
    try {
      const pathHistory: string[] = [];
      nextPath.forEach(id => {
        const n = updatedNodes[id];
        if (n) pathHistory.push(n.label);
      });
      
      const childBranches = await api.career.expandMindMap(uniqueId, suggestionText, pathHistory);
      
      if (childBranches && childBranches.length > 0) {
        const finalNodes = { ...updatedNodes };
        const subChildIds: string[] = [];
        
        childBranches.forEach((cb: any) => {
          const subId = cb.id || `${uniqueId}-${cb.label.toLowerCase().replace(/\s+/g, "-")}`;
          subChildIds.push(subId);
          finalNodes[subId] = {
            ...cb,
            id: subId,
            parent: uniqueId,
            children: cb.children || [],
            isExpanded: true
          };
        });
        
        finalNodes[uniqueId] = {
          ...finalNodes[uniqueId],
          children: subChildIds,
          isExpanded: true
        };
        
        setTreeNodes(finalNodes);
        updateSuggestionsForNode(finalNodes[uniqueId], finalNodes);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setExpandingNodeId(null);
    }
  };

  // Node Search selections
  const handleSearchNodeSelected = (node: GraphNode) => {
    // Reconstruct full ancestral path to search node
    const parentChain: string[] = [];
    let curr: string | null = node.id;
    while (curr) {
      const n: GraphNode | undefined = treeNodes[curr];
      if (n) {
        parentChain.unshift(n.id);
        curr = n.parent;
      } else {
        break;
      }
    }
    
    setSelectedPath(parentChain);
    setSelectedNodeId(node.id);
    updateSuggestionsForNode(node);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  // Bookmark active node item
  const handleToggleBookmark = async (node: GraphNode) => {
    try {
      const res = await api.career.bookmark(node.id);
      if (res.status === "bookmarked") {
        setBookmarks([...bookmarks, node.id]);
      } else {
        setBookmarks(bookmarks.filter(b => b !== node.id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Activate Roadmap Pathway Milestones
  const handleActivateRoadmap = async (node: GraphNode) => {
    try {
      await api.roadmap.generate(node.id);
      setActiveRoadmapId(node.id);
    } catch (e) {
      console.error(e);
    }
  };

  const activeNode = treeNodes[selectedNodeId];

  // Colors mapping matching Node Type
  const getTypeColor = (type?: string) => {
    switch (type) {
      case "stream": return "border-violet-500 text-violet-500 bg-violet-500/5";
      case "degree": return "border-blue-500 text-blue-500 bg-blue-500/5";
      case "branch": return "border-indigo-500 text-indigo-500 bg-indigo-500/5";
      case "role": return "border-emerald-500 text-emerald-500 bg-emerald-500/5";
      case "specialization": return "border-orange-500 text-orange-500 bg-orange-500/5";
      case "skill": return "border-amber-500 text-amber-500 bg-amber-500/5";
      default: return "border-primary text-primary bg-primary/5";
    }
  };

  // Helpers to get stage index label
  const getStageLabel = (index: number) => {
    const labels = [
      "Starting Stage",
      "Stream Selection",
      "Degree Selection",
      "Core Specialization",
      "Key Area focus",
      "Specific Subject",
      "Target Career Job",
      "Future Research & Scope"
    ];
    return labels[index] || "Career Spec Step";
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[84vh] overflow-hidden select-none">
      
      {/* COLUMN 1: Suggestions List Sidebar */}
      <div className="w-full lg:w-1/4 glass border border-border/80 rounded-2xl p-5 flex flex-col justify-between overflow-y-auto bg-card/15">
        <div className="space-y-5">
          <div className="border-b border-border/40 pb-3">
            <span className="text-[10px] uppercase font-extrabold text-primary tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" /> Live Suggestions
            </span>
            <h2 className="font-display font-black text-sm text-foreground/90 mt-1">
              Path recommendations
            </h2>
            <div className="text-[9px] opacity-55 mt-0.5 leading-snug">
              Synced: <span className="font-bold text-foreground">{activeNode?.label || "None"}</span>
            </div>
          </div>

          {suggestions.length > 0 ? (
            <div className="space-y-2">
              {suggestions.map((sug) => (
                <button
                  key={sug}
                  onClick={() => handleSuggestionClick(sug)}
                  className="w-full text-left p-3 rounded-xl border border-border/40 bg-card/40 hover:bg-card/95 hover:border-primary/55 text-[10px] font-bold leading-normal transition-all flex items-center justify-between group"
                >
                  <span className="truncate pr-2 group-hover:text-primary">{sug}</span>
                  <Plus className="h-3.5 w-3.5 opacity-40 shrink-0 group-hover:opacity-100 group-hover:text-primary transition-all" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-[10px] opacity-40 italic">
              No recommendations for this node yet. Expand it to discover pathways!
            </div>
          )}
        </div>

        <div className="p-3.5 bg-primary/5 border border-primary/25 rounded-xl text-[9px] opacity-60 leading-normal mt-6 flex items-start gap-2">
          <HelpCircle className="h-4 w-4 shrink-0 text-primary" />
          <span>Click any recommendation above to dynamically append it into your selected career path!</span>
        </div>
      </div>

      {/* COLUMN 2: Interactive Path Outline builder */}
      <div className="w-full lg:w-2/4 glass border border-border/80 rounded-2xl overflow-hidden relative flex flex-col bg-card/10 p-5">
        
        {/* Search bar & Breadcrumbs header */}
        <div className="flex flex-col gap-4 border-b border-border/40 pb-4 mb-4">
          
          <div className="flex justify-between items-center gap-4">
            <h2 className="font-display font-black text-sm text-foreground">
              Interactive Path Builder
            </h2>
            
            {/* Search */}
            <div className="relative w-48">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 opacity-40" />
                <input
                  type="text"
                  placeholder="Search steps..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  className="w-full pl-8 pr-3 py-1.5 bg-card/95 border border-border rounded-lg text-[10px] focus:outline-none focus:border-primary/80 transition-all font-semibold"
                />
              </div>
              
              <AnimatePresence>
                {showSearchResults && searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute left-0 right-0 mt-1 max-h-40 overflow-y-auto bg-card border border-border rounded-lg shadow-xl z-50 p-1 space-y-0.5"
                  >
                    {Object.values(treeNodes)
                      .filter(node => node.label.toLowerCase().includes(searchQuery.toLowerCase()))
                      .slice(0, 5)
                      .map(node => (
                        <button
                          key={node.id}
                          onClick={() => handleSearchNodeSelected(node)}
                          className="w-full text-left px-2 py-1.5 text-[9px] font-bold rounded hover:bg-primary/5 hover:text-primary transition-all flex justify-between"
                        >
                          <span>{node.label}</span>
                          <span className="opacity-40 uppercase text-[7px]">{node.type}</span>
                        </button>
                      ))}
                    {Object.values(treeNodes).filter(node => node.label.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                      <div className="text-[9px] opacity-50 py-2 text-center">No matching steps</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Breadcrumbs showing full selected trajectory */}
          <div className="flex flex-wrap items-center gap-1 text-[9px] font-extrabold opacity-75">
            {selectedPath.map((nodeId, index) => {
              const node = treeNodes[nodeId];
              if (!node) return null;
              return (
                <div key={nodeId} className="flex items-center gap-1">
                  {index > 0 && <ChevronRight className="h-3 w-3 opacity-40" />}
                  <button
                    onClick={() => handlePathNodeClick(nodeId, index)}
                    className={`hover:text-primary transition-all ${
                      nodeId === selectedNodeId ? "text-primary underline" : "text-foreground/70"
                    }`}
                  >
                    {node.label}
                  </button>
                </div>
              );
            })}
          </div>

        </div>

        {/* Scrollable Step list */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-5">
          {selectedPath.map((nodeId, index) => {
            const node = treeNodes[nodeId];
            if (!node) return null;
            
            const isLast = index === selectedPath.length - 1;
            const typeColorClass = getTypeColor(node.type);

            return (
              <div key={nodeId} className="relative flex gap-4">
                
                {/* Vertical flow connector lines */}
                {!isLast && (
                  <div className="absolute left-[13px] top-[26px] bottom-[-24px] w-0.5 bg-border/40 pointer-events-none" />
                )}

                {/* Step indicator node */}
                <div className="relative">
                  <div className={`h-7 w-7 rounded-full border flex items-center justify-center font-black text-[9px] bg-card shrink-0 shadow-sm ${
                    nodeId === selectedNodeId ? "border-primary text-primary" : "border-border"
                  }`}>
                    {index + 1}
                  </div>
                </div>

                {/* Step node content block */}
                <div className="flex-grow space-y-2">
                  <div 
                    onClick={() => handlePathNodeClick(nodeId, index)}
                    className={`p-3 border rounded-xl bg-card/40 hover:bg-card/90 transition-all cursor-pointer shadow-sm flex justify-between items-start gap-4 ${
                      nodeId === selectedNodeId ? "border-primary ring-1 ring-primary/20" : "border-border/60"
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="text-[7.5px] uppercase font-black text-foreground/50 tracking-wider">
                        {getStageLabel(index)}
                      </span>
                      <h3 className="font-display font-black text-[11px] text-foreground leading-snug">
                        {node.label}
                      </h3>
                      <p className="text-[9px] opacity-60 leading-normal">
                        {node.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className={`px-1.5 py-0.5 rounded text-[6.5px] font-extrabold uppercase border ${typeColorClass.split(" ")[0]} ${typeColorClass.split(" ")[1]}`}>
                        {node.type}
                      </span>
                      {node.match_percentage && (
                        <span className="text-[7.5px] font-black text-primary">
                          {node.match_percentage}% match
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Render child branch selection options */}
                  {isLast && (
                    <div className="pl-2 pt-1.5 space-y-2">
                      
                      {node.children && node.children.length > 0 ? (
                        <div>
                          <div className="text-[8px] font-bold uppercase opacity-45 mb-1.5">
                            Select Next Path Branch Option:
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            {node.children.map(childId => {
                              const child = treeNodes[childId];
                              if (!child) return null;
                              return (
                                <button
                                  key={childId}
                                  onClick={() => handleSelectChild(childId, index)}
                                  className="text-left p-2.5 rounded-lg border border-border/40 bg-card/20 hover:bg-card hover:border-primary/55 text-[9px] font-extrabold leading-tight transition-all flex items-center justify-between group"
                                >
                                  <span className="truncate pr-1 group-hover:text-primary">{child.label}</span>
                                  <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        // Leaf node: Request dynamic expand from AI
                        <div className="border border-dashed border-border/60 rounded-xl p-3 bg-primary/5 text-center space-y-2">
                          <div className="text-[9px] font-bold text-foreground/75 leading-relaxed">
                            This is the end of the predefined branches. Let the AI Mentor dynamically suggest and generate the next steps!
                          </div>
                          
                          <button
                            onClick={() => handleExpandNode(nodeId)}
                            disabled={expandingNodeId === nodeId}
                            className="inline-flex items-center gap-1 px-4 py-2 bg-primary text-primary-foreground text-[10px] font-black rounded-lg hover:opacity-90 transition-all shadow-sm disabled:opacity-40"
                          >
                            {expandingNodeId === nodeId ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" /> Suggesting Next Stages...
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3.5 w-3.5" /> Dynamic AI Expand Path
                              </>
                            )}
                          </button>
                        </div>
                      )}

                    </div>
                  )}

                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* COLUMN 3: Right-Side Node Details Panel */}
      <div className="w-full lg:w-1/4 glass border border-border/80 rounded-2xl p-5 flex flex-col justify-between overflow-y-auto bg-card/15">
        {activeNode ? (
          <div className="space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              
              {/* Header Info */}
              <div className="border-b border-border/40 pb-3">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-black bg-primary/10 text-primary border border-primary/10 px-2 py-0.5 rounded uppercase tracking-wider">
                    {activeNode.type} Details
                  </span>
                  
                  <div className="flex gap-1.5">
                    {/* Bookmark Toggle */}
                    <button 
                      onClick={() => handleToggleBookmark(activeNode)}
                      className="p-1 rounded bg-card border border-border/60 hover:text-primary hover:border-primary/55 transition-all"
                      title="Bookmark step"
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${bookmarks.includes(activeNode.id) ? "fill-primary text-primary" : "opacity-45"}`} />
                    </button>
                    
                    {/* Milestone activator */}
                    {activeNode.type !== "stream" && (
                      <button
                        onClick={() => handleActivateRoadmap(activeNode)}
                        className="p-1 rounded bg-card border border-border/60 hover:text-primary hover:border-primary/55 transition-all"
                        title="Set active roadmap pathway"
                      >
                        <Check className={`h-3.5 w-3.5 ${activeRoadmapId === activeNode.id ? "text-primary font-black" : "opacity-45"}`} />
                      </button>
                    )}
                  </div>
                </div>
                
                <h2 className="font-display font-black text-base text-foreground mt-2 leading-tight">
                  {activeNode.label}
                </h2>
                
                <p className="text-[10px] opacity-70 mt-1.5 leading-relaxed">
                  {activeNode.description}
                </p>
              </div>

              {/* Dynamic Metadata Properties */}
              <div className="space-y-3.5 text-[10px] max-h-[50vh] overflow-y-auto pr-1">
                
                {/* AI Explanation / Why it matches */}
                {activeNode.ai_explanation && (
                  <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1">
                    <span className="font-black text-primary flex items-center gap-1 uppercase text-[8px] tracking-wider">
                      <Sparkles className="h-3 w-3" /> AI Mentor Insight
                    </span>
                    <p className="leading-relaxed opacity-75">
                      {activeNode.ai_explanation}
                    </p>
                  </div>
                )}

                {/* Difficulty & Duration */}
                {(activeNode.difficulty || activeNode.duration) && (
                  <div className="grid grid-cols-2 gap-2 bg-card/30 p-2.5 rounded-xl border border-border/40">
                    {activeNode.difficulty && (
                      <div>
                        <span className="opacity-50 block text-[8px] uppercase">Difficulty</span>
                        <span className="font-extrabold text-foreground/80">{activeNode.difficulty}</span>
                      </div>
                    )}
                    {activeNode.duration && (
                      <div>
                        <span className="opacity-50 block text-[8px] uppercase">Estimated Time</span>
                        <span className="font-extrabold text-foreground/80">{activeNode.duration}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Salary Range */}
                {activeNode.salary && (
                  <div>
                    <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider">Estimated compensation</span>
                    <span className="font-extrabold text-emerald-500 text-[10.5px] mt-0.5 block">{activeNode.salary}</span>
                  </div>
                )}

                {/* Prerequisites */}
                {activeNode.prerequisites && activeNode.prerequisites.length > 0 && (
                  <div>
                    <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider mb-1">Prerequisites</span>
                    <div className="flex flex-wrap gap-1">
                      {activeNode.prerequisites.map(p => (
                        <span key={p} className="px-2 py-0.5 bg-card border border-border text-[9px] font-semibold rounded-md">{p}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hiring Companies */}
                {activeNode.companies && activeNode.companies.length > 0 && (
                  <div>
                    <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider mb-1">Hiring Employers</span>
                    <div className="flex flex-wrap gap-1">
                      {activeNode.companies.map(c => (
                        <span key={c} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/10 text-[9px] font-black rounded-md">{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Future scope / Job trends */}
                {activeNode.future_scope && (
                  <div>
                    <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider">Future Scope & Trends</span>
                    <p className="opacity-75 leading-relaxed mt-0.5 text-[9.5px]">{activeNode.future_scope}</p>
                  </div>
                )}

                {/* Courses / Recommended Lessons */}
                {activeNode.resources && (
                  <div className="border-t border-border/20 pt-3 space-y-3">
                    
                    {/* Courses */}
                    {activeNode.resources.courses && activeNode.resources.courses.length > 0 && (
                      <div>
                        <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                          <Laptop className="h-3 w-3 text-blue-500" /> Recommended Courses
                        </span>
                        <div className="space-y-1">
                          {activeNode.resources.courses.map((c: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center bg-card/30 p-2 rounded-lg border border-border/30 text-[9px] font-bold">
                              <span className="truncate pr-1">{c.title}</span>
                              <span className="opacity-50 text-[8px] shrink-0 font-semibold">{c.provider}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Books */}
                    {activeNode.resources.books && activeNode.resources.books.length > 0 && (
                      <div>
                        <span className="opacity-55 block text-[8px] uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                          <BookOpen className="h-3 w-3 text-violet-500" /> Recommended Books
                        </span>
                        <div className="space-y-1">
                          {activeNode.resources.books.map((b: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center bg-card/30 p-2 rounded-lg border border-border/30 text-[9px] font-bold">
                              <span className="truncate pr-1">“{b.title}”</span>
                              <span className="opacity-55 text-[8px] shrink-0">by {b.author}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            </div>

            {/* Set Pathway Roadmap trigger / Stream Choose */}
            <div className="mt-4 pt-4 border-t border-border/40">
              {activeNode.streamUpgrade ? (
                <button
                  onClick={() => handleUpgradeStream(activeNode.streamUpgrade)}
                  disabled={expandingNodeId !== null}
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-violet-500/20"
                >
                  {expandingNodeId === selectedNodeId ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <>
                      <Check className="h-4.5 w-4.5" /> Choose Stream & Upgrade
                    </>
                  )}
                </button>
              ) : activeRoadmapId === activeNode.id ? (
                <div className="w-full py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-center text-[10px] font-extrabold flex items-center justify-center gap-1.5 shadow-sm">
                  <Check className="h-4 w-4" /> Active Milestone Pathway
                </div>
              ) : (
                <button
                  onClick={() => handleActivateRoadmap(activeNode)}
                  disabled={activeNode.type === "stream"}
                  className="w-full py-2.5 bg-primary text-primary-foreground font-black rounded-xl text-xs hover:opacity-95 disabled:opacity-40 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-primary/20"
                >
                  <Award className="h-4.5 w-4.5" /> Activate Milestone Path
                </button>
              )}
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-45 space-y-2">
            <Compass className="h-9 w-9 text-primary animate-pulse" />
            <div className="text-[10px] font-bold">Select a step in your path</div>
            <p className="text-[9px] max-w-[200px] leading-relaxed">
              Explore your pathway branches and select items to view academic details, videos, books, and courses!
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
