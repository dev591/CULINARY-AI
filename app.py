import os
import json
from typing import List, Dict, Any
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama
from langchain_core.output_parsers import PydanticOutputParser

# --- FASTAPI INITIALIZATION ---
app = FastAPI(title="Culinary AI Parser", description="Extract structured culinary data from unstructured texts")

# --- DEFINE THE VALIDATION SCHEMA ---
class RecipeSchema(BaseModel):
    recipe_name: str = Field(description="The formal title of the dish")
    prep_time_mins: int = Field(description="Preparation time in minutes as an integer")
    cook_time_mins: int = Field(description="Cooking time in minutes as an integer")
    calories: int = Field(description="Estimated total calories for the dish as an integer")
    ingredients: List[str] = Field(description="List of ingredients with their quantities/measurements included")
    instructions: List[str] = Field(description="Step-by-step numbered instructions for cooking the dish")
    difficulty_level: str = Field(description="Easy, Medium, or Hard based on the recipe complexity")

# --- SET UP LANGCHAIN PIPELINE ---
parser = PydanticOutputParser(pydantic_object=RecipeSchema)
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a professional culinary AI assistant. Your job is to extract recipe information from the input text and format it to match the requested JSON structure.\n\n"
               "CRITICAL RULES:\n"
               "1. If the input text is a messy recipe, extract all details accurately.\n"
               "2. If the input text is just a dish name (e.g., 'spicy tandoori butter chicken'), a partial query, or missing details, you MUST generate a complete, high-quality, professional recipe for that dish.\n"
               "3. You MUST NOT leave fields like 'prep_time_mins', 'cook_time_mins', 'calories', 'difficulty_level', 'ingredients', or 'instructions' as null, empty, or None. You must estimate realistic numbers and write step-by-step instructions for the recipe.\n"
               "{format_instructions}"),
    ("human", "Process the following recipe text/query and return the structured recipe data:\n\n{text}")
])

llm = ChatOllama(model="qwen2.5:1.5b", temperature=0)
pipeline = prompt.partial(format_instructions=parser.get_format_instructions()) | llm | parser

# --- LOGGING/HISTORY FILE PATH ---
HISTORY_FILE = "recipe_history.json"

def read_history() -> List[Dict[str, Any]]:
    if not os.path.exists(HISTORY_FILE):
        return []
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def save_to_history(recipe_data: Dict[str, Any]):
    history = read_history()
    # Add new entry at the beginning
    history.insert(0, recipe_data)
    try:
        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(history, f, indent=4, ensure_ascii=False)
    except Exception as e:
        print(f"Error saving history: {e}")

# --- API ENDPOINTS ---
class ParseRequest(BaseModel):
    text: str

@app.post("/api/parse")
async def parse_recipe(request: ParseRequest):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Recipe text cannot be empty")
    
    try:
        validated_recipe = pipeline.invoke({"text": request.text})
        recipe_dict = validated_recipe.model_dump()
        
        # Save to history log
        save_to_history(recipe_dict)
        
        return recipe_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM parsing or validation failed: {str(e)}")

@app.get("/api/history")
async def get_history():
    return read_history()

# Serve static files from root for local running and Vercel compatibility
@app.get("/")
async def read_index():
    if os.path.exists("index.html"):
        return FileResponse("index.html")
    return {"message": "index.html not found"}

@app.get("/styles.css")
async def read_styles():
    return FileResponse("styles.css")

@app.get("/app.js")
async def read_js():
    return FileResponse("app.js")

@app.get("/chef.png")
async def read_chef():
    return FileResponse("chef.png")

@app.get("/ingredients.png")
async def read_ingredients():
    return FileResponse("ingredients.png")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
