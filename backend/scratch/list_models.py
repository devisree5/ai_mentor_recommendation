import google.generativeai as genai
from app.core.config import settings

print("Configuring genai with key...")
genai.configure(api_key=settings.GEMINI_API_KEY)

try:
    print("Calling list_models()...")
    for m in genai.list_models():
        print(f"Model: {m.name}, Supported methods: {m.supported_generation_methods}")
except Exception as e:
    print(f"Error listing models: {e}")
