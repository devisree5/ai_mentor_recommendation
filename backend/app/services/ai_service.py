import os
import json
import re
from typing import List, Dict, Any, Optional
from app.core.config import settings

# Attempt to import AI libraries
try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

try:
    from openai import OpenAI
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False

class AIService:
    def __init__(self):
        self.gemini_configured = False
        self.openai_configured = False
        
        # Configure Gemini
        if HAS_GEMINI and settings.GEMINI_API_KEY:
            try:
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self.gemini_configured = True
            except Exception as e:
                print(f"Error configuring Gemini: {e}")
                
        # Configure OpenAI
        if HAS_OPENAI and settings.OPENAI_API_KEY:
            try:
                self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
                self.openai_configured = True
            except Exception as e:
                print(f"Error configuring OpenAI: {e}")
                
        print(f"AI Service initialized. Gemini active: {self.gemini_configured}, OpenAI active: {self.openai_configured}")

    def _call_llm(self, system_prompt: str, user_prompt: str) -> str:
        """Helper to invoke either Gemini or OpenAI, with a mock fallback if no keys are found."""
        if self.gemini_configured:
            try:
                model = genai.GenerativeModel(
                    model_name="gemini-3.5-flash",
                    system_instruction=system_prompt
                )
                response = model.generate_content(user_prompt)
                return response.text
            except Exception as e:
                print(f"Gemini generation error: {e}. Falling back to mock data.")
                
        elif self.openai_configured:
            try:
                response = self.client.chat.completions.create(
                    model="gpt-4-turbo",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.7
                )
                return response.choices[0].message.content
            except Exception as e:
                print(f"OpenAI generation error: {e}. Falling back to mock data.")
                
        # Fallback Mock Service (For local offline testing)
        return self._generate_mock_response(user_prompt)

    def _clean_and_parse_json(self, text: str) -> Dict[str, Any]:
        """Cleans and extracts JSON content from an LLM response wrapper."""
        # Find JSON boundaries
        cleaned = text.strip()
        if "```json" in cleaned:
            cleaned = cleaned.split("```json")[1].split("```")[0].strip()
        elif "```" in cleaned:
            cleaned = cleaned.split("```")[1].split("```")[0].strip()
            
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            print(f"JSON Decode Error: {e}. Raw text was: {text}")
            # Try regex extraction
            match = re.search(r'\{.*\}', cleaned, re.DOTALL)
            if match:
                try:
                    return json.loads(match.group(0))
                except Exception:
                    pass
            # Return empty skeleton
            return {}

    def generate_career_recommendations(self, profile: Dict[str, Any], assessments: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generates dynamic career recommendations based on profile and assessments."""
        system_prompt = (
            "You are an elite Career Recommendation Engine. Evaluate the user's detailed academic stage, "
            "GPA, interests, favorite and weak subjects, learning style, and entrepreneurship/abroad goals. "
            "Output exactly a JSON object containing a list of careers. "
            "Do not include any conversational text, only the raw JSON. The JSON should match this schema:\n"
            "{\n"
            "  \"reasoning\": \"Detailed overview of recommendation process\",\n"
            "  \"careers\": [\n"
            "    {\n"
            "      \"title\": \"Career Title\",\n"
            "      \"category\": \"Category Name\",\n"
            "      \"description\": \"Detailed description of what they do\",\n"
            "      \"required_skills\": [\"Skill1\", \"Skill2\"],\n"
            "      \"salary_india\": {\"entry\": \"5 LPA\", \"mid\": \"15 LPA\", \"senior\": \"35+ LPA\"},\n"
            "      \"salary_intl\": {\"entry\": \"$60,000\", \"mid\": \"$110,000\", \"senior\": \"$180,000+\"},\n"
            "      \"colleges\": [\"College A\", \"College B\"],\n"
            "      \"universities\": [\"University X\", \"University Y\"],\n"
            "      \"exams\": [\"Exam 1\", \"Exam 2\"],\n"
            "      \"degrees\": [\"Bachelor of Science\", \"Master of Science\"],\n"
            "      \"books\": [{\"title\": \"Book A\", \"author\": \"Author A\"}],\n"
            "      \"courses\": [{\"title\": \"Course A\", \"provider\": \"Coursera\"}],\n"
            "      \"certifications\": [\"Certification A\"],\n"
            "      \"resources\": [{\"title\": \"Guide\", \"url\": \"https://youtube.com\"}],\n"
            "      \"hiring_companies\": [\"Google\", \"Microsoft\"],\n"
            "      \"work_life_balance\": \"High/Medium/Low\",\n"
            "      \"pros\": [\"Pro A\"],\n"
            "      \"cons\": [\"Con A\"],\n"
            "      \"trends\": [\"Trend A\"],\n"
            "      \"ai_impact\": \"Description of how AI changes this career\",\n"
            "      \"alternatives\": [\"Alternative Career A\"]\n"
            "    }\n"
            "  ]\n"
            "}"
        )
        
        user_prompt = f"Profile:\n{json.dumps(profile, indent=2)}\n\nAssessments:\n{json.dumps(assessments, indent=2)}"
        
        raw_output = self._call_llm(system_prompt, user_prompt)
        parsed = self._clean_and_parse_json(raw_output)
        if not parsed or "careers" not in parsed:
            # Fallback mock skeleton
            parsed = self._clean_and_parse_json(self._generate_mock_response("career_recommendations"))
        return parsed

    def generate_career_roadmap(self, profile: Dict[str, Any], career_title: str) -> List[Dict[str, Any]]:
        """Generates dynamic step-by-step career roadmaps (node-based graphs)."""
        system_prompt = (
            "You are a Career Roadmap Architect. Generate a customized step-by-step node-based roadmap "
            "for a user to transition from their current academic stage to their dream career. "
            "Format the output strictly as a JSON list of roadmap nodes. Each node must have:\n"
            "- \"id\": Unique string (e.g. \"step-1\")\n"
            "- \"label\": Short name of step (e.g. \"Class 10\", \"PCM stream\", \"College Major\", \"Entry Level Job\")\n"
            "- \"description\": Short paragraph explaining what to focus on during this step\n"
            "- \"timeframe\": E.g., \"1-2 Years\", \"4 Years\"\n"
            "- \"difficulty\": \"Easy\", \"Medium\", \"Hard\"\n"
            "Only return raw JSON. Do not wrap in markdown or speak."
        )
        
        user_prompt = f"User Profile:\n{json.dumps(profile)}\nTarget Career:\n{career_title}"
        raw_output = self._call_llm(system_prompt, user_prompt)
        parsed = self._clean_and_parse_json(raw_output)
        if not parsed or not isinstance(parsed, list):
            # Try parsing a dict wrapping a list
            if isinstance(parsed, dict) and "nodes" in parsed:
                return parsed["nodes"]
            if isinstance(parsed, dict) and "roadmap" in parsed:
                return parsed["roadmap"]
            # Mock fallback
            parsed = [
                {"id": "step-1", "label": "Academic Foundation", "description": "Complete current academics focusing on science & technology basics.", "timeframe": "1 Year", "difficulty": "Medium"},
                {"id": "step-2", "label": "Specialized Major", "description": "Pursue degrees or core streams related directly to " + career_title, "timeframe": "3-4 Years", "difficulty": "Hard"},
                {"id": "step-3", "label": "Practical Internships", "description": "Gain industrial exposure and build real-world portfolio items.", "timeframe": "1 Year", "difficulty": "Medium"},
                {"id": "step-4", "label": "Target Entry Role", "description": "Apply for junior level positions to develop domain expertise.", "timeframe": "Ongoing", "difficulty": "Hard"}
            ]
        return parsed

    def generate_learning_roadmap(self, interests: List[str], grade_level: str) -> List[Dict[str, Any]]:
        """Generates a dynamic learning roadmap (subjects, chapters, resources) tailored to user interests."""
        system_prompt = (
            "You are an elite Adaptive Learning Curriculum Architect. Your task is to generate a personalized "
            "academic syllabus tailored to the student's current academic stage and specific interests.\n"
            "You must compile resources from highly authoritative domains: YouTube (for video tutorials), "
            "arXiv (for advanced research papers), and GeeksforGeeks or W3Schools (for articles/notes).\n\n"
            "Format the output strictly as a JSON list of subjects. Do not output any conversational text. "
            "Each subject in the list must match this schema:\n"
            "{\n"
            "  \"name\": \"Subject Title (e.g. Advanced Python Programming or Astrophysics Basics)\",\n"
            "  \"description\": \"Detailed description of the subject and why it fits their interests\",\n"
            "  \"stream\": \"Science / Commerce / Humanities\",\n"
            "  \"grade_level\": \"Class level\",\n"
            "  \"chapters\": [\n"
            "    {\n"
            "      \"name\": \"Chapter Title (e.g. Control Flows or Planetary Mechanics)\",\n"
            "      \"difficulty\": \"Easy / Medium / Hard\",\n"
            "      \"estimated_time\": 120, \n"
            "      \"description\": \"Chapter overview\",\n"
            "      \"resources\": [\n"
            "        {\n"
            "          \"type\": \"video\",\n"
            "          \"title\": \"Resource Title\",\n"
            "          \"url\": \"A valid YouTube video link (use embed format e.g. https://www.youtube.com/embed/rfscVS0vtbw)\",\n"
            "          \"difficulty\": \"Easy/Medium/Hard\"\n"
            "        },\n"
            "        {\n"
            "          \"type\": \"note\",\n"
            "          \"title\": \"Resource Title\",\n"
            "          \"content\": \"Full, highly detailed study notes text compiling concepts. Include references to GeeksforGeeks or W3Schools links directly in the notes text.\",\n"
            "          \"url\": \"A valid GeeksforGeeks or W3Schools reference URL\",\n"
            "          \"difficulty\": \"Easy/Medium/Hard\"\n"
            "        },\n"
            "        {\n"
            "          \"type\": \"mock_test\",\n"
            "          \"title\": \"Practice Quiz 1\",\n"
            "          \"content\": \"{\\\"q1\\\": \\\"A multiple choice question...\\\", \\\"options\\\": [\\\"Choice A\\\", \\\"Choice B\\\", \\\"Choice C\\\", \\\"Choice D\\\"], \\\"ans\\\": \\\"Choice A\\\"}\",\n"
            "          \"difficulty\": \"Medium\"\n"
            "        },\n"
            "        {\n"
            "          \"type\": \"mock_test\",\n"
            "          \"title\": \"Practice Quiz 2\",\n"
            "          \"content\": \"{\\\"q1\\\": \\\"Another practice question...\\\", \\\"options\\\": [\\\"Choice A\\\", \\\"Choice B\\\", \\\"Choice C\\\", \\\"Choice D\\\"], \\\"ans\\\": \\\"Choice B\\\"}\",\n"
            "          \"difficulty\": \"Hard\"\n"
            "        },\n"
            "        {\n"
            "          \"type\": \"note\",\n"
            "          \"title\": \"Scientific Research Context\",\n"
            "          \"content\": \"Summary of relevant advanced research papers matching this topic.\",\n"
            "          \"url\": \"A valid arXiv abstract URL (e.g. https://arxiv.org/abs/2303.08774)\",\n"
            "          \"difficulty\": \"Hard\"\n"
            "        },\n"
            "        {\n"
            "          \"type\": \"assignment\",\n"
            "          \"title\": \"Chapter Practical Task\",\n"
            "          \"content\": \"Instructions for a real-world project or assignment to apply the knowledge.\",\n"
            "          \"difficulty\": \"Medium\"\n"
            "        }\n"
            "      ]\n"
            "    }\n"
            "  ]\n"
            "}\n"
            "Ensure you return at least 2 subjects. Output only raw valid JSON list. Do not wrap in markdown tags."
        )
        
        user_prompt = f"User Interests: {', '.join(interests)}\nAcademic Level: {grade_level}"
        raw_output = self._call_llm(system_prompt, user_prompt)
        parsed = self._clean_and_parse_json(raw_output)
        
        if not parsed or not isinstance(parsed, list):
            # Try parsing a dict wrapper
            if isinstance(parsed, dict) and "subjects" in parsed:
                return parsed["subjects"]
                
            # Full high-quality mock fallback if parsing fails
            parsed = [
                {
                    "name": "Dynamic Programming Foundations",
                    "description": "Adaptive syllabus based on your interest in coding and analytical problem solving.",
                    "stream": "Science",
                    "grade_level": grade_level,
                    "chapters": [
                        {
                            "name": "Introduction to Algorithms",
                            "difficulty": "Easy",
                            "estimated_time": 90,
                            "description": "Understand core algorithmic sequences and complexity.",
                            "resources": [
                                {
                                    "type": "video",
                                    "title": "Algorithms Course for Beginners",
                                    "url": "https://www.youtube.com/embed/8hly31xKjnc",
                                    "difficulty": "Easy"
                                },
                                {
                                    "type": "note",
                                    "title": "W3Schools: Python Data Types and Big-O",
                                    "content": "For writing efficient algorithms, look at Python structures on w3schools.com/python. Time complexity is measured in Big-O notation, representing worst-case growth.",
                                    "url": "https://www.w3schools.com/python/",
                                    "difficulty": "Medium"
                                },
                                {
                                    "type": "mock_test",
                                    "title": "Practice Quiz 1: Algorithms Intro",
                                    "content": "{\"q1\": \"What is the time complexity of a linear search?\", \"options\": [\"O(1)\", \"O(log n)\", \"O(n)\", \"O(n^2)\"], \"ans\": \"O(n)\"}",
                                    "difficulty": "Medium"
                                },
                                {
                                    "type": "mock_test",
                                    "title": "Practice Quiz 2: Complexities",
                                    "content": "{\"q1\": \"Which algorithm has O(n log n) average time complexity?\", \"options\": [\"Bubble Sort\", \"Selection Sort\", \"Merge Sort\", \"Linear Search\"], \"ans\": \"Merge Sort\"}",
                                    "difficulty": "Hard"
                                },
                                {
                                    "type": "note",
                                    "title": "Research Context: Large Language Models for Coding",
                                    "content": "Read advanced research on code synthesis in papers like 'InstructCode' on arXiv.",
                                    "url": "https://arxiv.org/abs/2303.08774",
                                    "difficulty": "Hard"
                                },
                                {
                                    "type": "assignment",
                                    "title": "Complexity Analysis Homework",
                                    "content": "Write a python script implementing binary search, count operations, and draw a runtime growth graph.",
                                    "difficulty": "Medium"
                                }
                            ]
                        }
                    ]
                }
            ]
        return parsed

    def _generate_mock_response(self, prompt: str) -> str:
        """A simple mock generator that outputs structured strings if LLM keys are absent."""
        if "career_recommendations" in prompt or "Profile" in prompt:
            # Check user interests in the prompt to make mock slightly dynamic
            interest = "Software Engineering"
            if "science" in prompt.lower() or "physics" in prompt.lower():
                interest = "Quantum Computing Specialist"
            elif "commerce" in prompt.lower() or "finance" in prompt.lower():
                interest = "Investment Banker"
                
            mock_data = {
                "reasoning": "Based on your interest in technical fields, high analytical skills, and goals.",
                "careers": [
                    {
                        "title": interest,
                        "category": "Technology & Science",
                        "description": f"A specialized career focusing on solving complex problems and designing advanced systems in {interest}.",
                        "required_skills": ["Programming", "Critical Thinking", "Data Analysis", "Mathematics"],
                        "salary_india": {"entry": "8 LPA", "mid": "20 LPA", "senior": "45+ LPA"},
                        "salary_intl": {"entry": "$80,000", "mid": "$140,000", "senior": "$220,000+"},
                        "colleges": ["IIT Bombay", "BITS Pilani", "Delhi Technological University"],
                        "universities": ["Stanford University", "MIT", "Oxford University"],
                        "exams": ["JEE Advanced", "BITSAT", "GRE", "SAT"],
                        "degrees": ["B.Tech in Computer Science", "M.S. in Machine Learning"],
                        "books": [
                            {"title": f"Introduction to {interest}", "author": "John Doe"},
                            {"title": "Algorithms & Systems Design", "author": "Jane Smith"}
                        ],
                        "courses": [
                            {"title": f"Complete Guide to {interest}", "provider": "Coursera"},
                            {"title": "Advanced Systems Architecture", "provider": "edX"}
                        ],
                        "certifications": ["AWS Solutions Architect", "Google Professional Cloud Architect"],
                        "resources": [
                            {"title": "Day in the Life of a Tech Specialist", "url": "https://youtube.com"}
                        ],
                        "hiring_companies": ["Google", "Meta", "Microsoft", "Stripe", "Netflix"],
                        "work_life_balance": "Medium-High",
                        "pros": ["Intellectually challenging", "Very high compensation", "Remote flexibility"],
                        "cons": ["Continuous learning required", "Can have high-pressure deadlines"],
                        "trends": ["Integration of Generative AI tools", "Shift towards edge computing architectures"],
                        "ai_impact": "Generative AI accelerates documentation and code writing, making this role focus more on system design, architecture, and validation.",
                        "alternatives": ["Software Engineer", "Systems Architect", "Data Scientist"]
                    }
                ]
            }
            return json.dumps(mock_data)
        
        return "{}"

    def generate_chat_response(self, profile: Dict[str, Any], chat_history: List[Dict[str, str]], user_message: str) -> Dict[str, Any]:
        """Provides a personalized response from the AI Mentor Chatbot, complete with action tasks."""
        system_prompt = (
            "You are the heart of our Career Guidance platform: a personal AI Career Mentor. "
            "Your personality is encouraging, highly informed, empathetic, and strategic. "
            "Your goal is to guide the student towards their goals step-by-step. "
            "Always tailor your advice based on their Profile, Academic Stage, GPA, weak areas, and interests. "
            "NEVER give generic responses. "
            "If they are struggling with a subject, design a study plan, recommend resources, or explain concepts simply. "
            "Output exactly a JSON object structure containing:\n"
            "{\n"
            "  \"reply\": \"Your main conversation response in standard Markdown format (use bullet points, tables, or bolding as needed)\",\n"
            "  \"recommended_tasks\": [\"Task 1 to do today\", \"Task 2 to do this week\"]\n"
            "}\n"
            "No conversational prefix. Return only valid JSON."
        )
        
        user_prompt = f"Profile Context:\n{json.dumps(profile)}\n\nChat History:\n{json.dumps(chat_history)}\n\nUser Message:\n{user_message}"
        raw_output = self._call_llm(system_prompt, user_prompt)
        parsed = self._clean_and_parse_json(raw_output)
        
        if not parsed or "reply" not in parsed:
            parsed = {
                "reply": f"Based on your profile, your strong interest in technology, and your goals, I recommend focusing on building practical coding projects during this semester while strengthening your math foundations. Let's work on setting up a study schedule for your active roadmap targets. What specific topic would you like to explore next?",
                "recommended_tasks": ["Outline your favorite subjects", "Complete the Skill Assessment on the dashboard"]
            }
        return parsed


    def generate_mindmap_branches(self, profile: Dict[str, Any], path_history: List[str], node_id: str, label: str) -> List[Dict[str, Any]]:
        """Dynamically generates next level child nodes for the Mind Map based on user profile and selected node."""
        system_prompt = (
            "You are an expert Career Mentor and Academic Architect.\n"
            "Your job is to dynamically expand a career mind map node.\n\n"
            "Generate 3 to 4 next logical child nodes that continue the student's career navigation pathway. "
            "These nodes should match the user's current academic stage, interests, goals, and strengths, and lead them "
            "step-by-step from their stream/degree down to specialized roles, certifications, exams, hiring companies, or future trends.\n\n"
            "Format the output strictly as a JSON array of objects. Each object must have:\n"
            "- \"id\": a unique URL-friendly string (e.g., \"aerospace-propulsion\", \"satellite-avionics\", \"deep-learning-cert\").\n"
            "- \"label\": a short, clear title (e.g., \"Rocket Propulsion\", \"Avionics\", \"Deep Learning Specialization\").\n"
            "- \"description\": a brief 1-sentence summary.\n"
            "- \"type\": category of this node. Must be one of: \"stream\", \"degree\", \"branch\", \"role\", \"company\", \"studies\", \"specialization\", \"exam\", \"college\", \"skill\", \"project\", \"internship\", \"certification\", \"scope\".\n"
            "- \"difficulty\": \"Easy\", \"Medium\", or \"Hard\".\n"
            "- \"duration\": estimated time (e.g., \"1-2 Years\", \"6 Months\").\n"
            "- \"prerequisites\": list of 2-3 required skills or subjects.\n"
            "- \"ai_explanation\": a detailed paragraph (3-4 sentences) explaining this node, why it matches the student, and how to approach it.\n"
            "- \"resources\": a dictionary containing:\n"
            "    - \"youtube\": [ {\"title\": \"Title of video\", \"url\": \"https://youtube.com/...\" } ]\n"
            "    - \"books\": [ {\"title\": \"Title\", \"author\": \"Author\"} ]\n"
            "    - \"courses\": [ {\"title\": \"Course Title\", \"provider\": \"Coursera/edX/etc.\"} ]\n"
            "- \"salary\": estimated entry/mid/senior level salary description (e.g., \"Entry: 8LPA, Mid: 18LPA, Senior: 40LPA+\").\n"
            "- \"companies\": list of 2-3 hiring companies (e.g., [\"ISRO\", \"NASA\", \"SpaceX\"]).\n"
            "- \"future_scope\": 1-2 sentences on job trends, growth, and AI impact.\n"
            "- \"match_percentage\": a calculated personalized match score (between 50 and 100) based on how well it fits their onboarding profile.\n\n"
            "Return ONLY the raw JSON array. Do not wrap in markdown or include extra conversational text."
        )
        
        user_prompt = f"User Profile Context:\n{json.dumps(profile)}\n\nPath History: {path_history}\n\nNode to Expand:\n{label} (ID: {node_id})"
        raw_output = self._call_llm(system_prompt, user_prompt)
        parsed = self._clean_and_parse_json(raw_output)
        
        if not parsed or not isinstance(parsed, list):
            # Safe mock fallback tailored to the node
            parsed = [
                {
                    "id": f"{node_id}-specialization-1",
                    "label": f"Advanced {label} Spec",
                    "description": f"Focus on high-growth areas within {label}.",
                    "type": "specialization",
                    "difficulty": "Hard",
                    "duration": "1 Year",
                    "prerequisites": ["Analytical Skills", "Domain Theory"],
                    "ai_explanation": f"This specialization prepares you for research and engineering roles in {label}, leveraging your profile strengths in analytical problem solving.",
                    "resources": {
                        "youtube": [{"title": f"Intro to {label}", "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}],
                        "books": [{"title": f"Mastering {label}", "author": "Dr. Arthur Pendelton"}],
                        "courses": [{"title": f"Applied {label} Foundations", "provider": "Coursera"}]
                    },
                    "salary": "Entry: 9 LPA, Mid: 20 LPA, Senior: 45 LPA+",
                    "companies": ["Google", "SpaceX", "ISRO"],
                    "future_scope": "Growing at 15% YoY with heavy AI automation integration.",
                    "match_percentage": 88
                },
                {
                    "id": f"{node_id}-project-2",
                    "label": f"Capstone {label} Project",
                    "description": f"Design and implement a practical application in {label}.",
                    "type": "project",
                    "difficulty": "Medium",
                    "duration": "3 Months",
                    "prerequisites": ["Coding", "System Design"],
                    "ai_explanation": "Building a project validates your theoretical knowledge. This capstone is designed to showcase on your resume for internships.",
                    "resources": {
                        "youtube": [{"title": f"Hands-on {label} Guide", "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}],
                        "books": [{"title": f"Practical {label} Cookbook", "author": "Eng. Sarah Connor"}],
                        "courses": [{"title": f"{label} Design Lab", "provider": "edX"}]
                    },
                    "salary": "N/A - Academic Project",
                    "companies": ["Hiring Startups", "Defense Labs"],
                    "future_scope": "Practical projects increase hiring conversion rates by 40%.",
                    "match_percentage": 92
                }
            ]
        return parsed

# Singleton AI Service
ai_service = AIService()


