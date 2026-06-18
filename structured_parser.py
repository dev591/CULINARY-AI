import json
from typing import List
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama
from langchain_core.output_parsers import PydanticOutputParser

print("--- INITIALIZING STRUCTURED RECIPE PARSING SYSTEM ---")

# 1. DEFINE THE VALIDATION SCHEMA (Strict Constraints)
class RecipeSchema(BaseModel):
    recipe_name: str = Field(description="The formal title of the dish")
    prep_time_mins: int = Field(description="Preparation time in minutes as an integer")
    cook_time_mins: int = Field(description="Cooking time in minutes as an integer")
    calories: int = Field(description="Estimated total calories for the dish as an integer")
    ingredients: List[str] = Field(description="List of ingredients with their quantities/measurements included")
    instructions: List[str] = Field(description="Step-by-step numbered instructions for cooking the dish")
    difficulty_level: str = Field(description="Easy, Medium, or Hard based on the recipe complexity")

# 2. SET UP THE PARSER & PROMPT
parser = PydanticOutputParser(pydantic_object=RecipeSchema)

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert culinary data extraction assistant. You must extract information from the text and format it EXACTLY to match the requested JSON structure.\n{format_instructions}"),
    ("human", "Extract the recipe details from this messy text:\n\n{text}")
])

# 3. LINK TO LOCAL OLLAMA MODEL
llm = ChatOllama(model="qwen2.5:1.5b", temperature=0)

# 4. BUILD THE PIPELINE CHAIN
pipeline = prompt.partial(format_instructions=parser.get_format_instructions()) | llm | parser

# --- EXECUTION ENGINE ---
if __name__ == "__main__":
    
    # TEST CASE 1: Pizza Recipe
    pizza_text = """
    So, last night I made this amazing homemade thin-crust pizza! Total prep takes about 20 mins to get the dough 
    rolled out and everything, and then it bakes in a super hot oven for around 12 minutes. My fitness tracker says 
    it comes out to around 850 calories total for the entire pie. You'll need 2 cups of all-purpose flour, a single 
    packet of active dry yeast, maybe 1 tablespoon of olive oil, a pinch of salt, and about 3/4 cup of warm water 
    for the base. For toppings, grab 1 cup of shredded mozzarella and a half cup of marinara sauce. First, dissolve 
    the yeast in warm water and let it sit for 5 mins. Then mix in the flour, salt, and olive oil, and knead it 
    until smooth. Next, roll it out onto a baking sheet, spread the marinara sauce evenly, throw the cheese on top, 
    and bake until golden brown! Pretty straightforward, totally an easy recipe for beginners.
    """
    
    # TEST CASE 2: Chocolate Cake Recipe
    chocolate_cake_text = """
    Grandma's secret chocolate fudge cake is crazy good but a total calorie bomb—clocking in at 2400 calories for the whole pan! 
    It takes roughly 15 minutes to whip up the batter, and then you leave it in the oven to bake at 350 degrees for 35 minutes. 
    Make sure you have 2 cups of sugar, 1 and 3/4 cups of flour, 3/4 cup of cocoa powder, 2 large eggs, 1 cup of milk, 
    and a cup of boiling water to make it extra moist. Put everything except the boiling water into a large bowl and beat it 
    for two minutes. Gently stir in the boiling water by hand (the batter will be super thin, don't panic!). Pour it straight 
    into a greased cake pan and bake it until a toothpick inserted in the center comes out clean. It's a bit messy, so I'd say 
    it's a Medium difficulty level project.
    """
    
    # NOTE: You can change this variable to 'pizza_text' or 'chocolate_cake_text' to parse either recipe!
    selected_text = chocolate_cake_text 
    
    print(f"\n[Processing]: Feeding unstructured text into the LangChain pipeline...")
    
    try:
        # Run the text through the validation pipeline
        validated_recipe = pipeline.invoke({"text": selected_text})
        
        print("\n=== [SUCCESS] VALIDATED RECIPE JSON DATA RETURNED ===")
        print(json.dumps(validated_recipe.model_dump(), indent=4))
        print("=====================================================")
        
    except Exception as e:
        print(f"\n[VALIDATION ERROR] Output failed validation rules: {e}")