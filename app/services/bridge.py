import subprocess
import json
import os
import logging
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def repair_malformed_json(json_str: str):
    """
    Attempts to fix common JSON errors made by LLMs.
    """
    try:
        # 1. Remove Markdown code blocks
        if "```json" in json_str:
            json_str = json_str.replace("```json", "")
        if "```" in json_str:
            json_str = json_str.replace("```", "")
        
        json_str = json_str.strip()

        # 2. Fix Trailing Commas (The most common error)
        # Replaces ", }" with "}" and ", ]" with "]"
        json_str = re.sub(r',\s*([\]}])', r'\1', json_str)

        return json_str
    except Exception as e:
        logger.warning(f"⚠️ JSON Repair failed: {e}")
        return json_str

def analyze_financial_documents(doc1_path: str, doc2_path: str = None):
    # 1. Dynamic Path Resolution
    current_dir = os.path.dirname(os.path.abspath(__file__)) 
    project_root = os.path.abspath(os.path.join(current_dir, "..", "..", ".."))
    
    node_script = os.path.join(project_root, "brain", "intelligence", "src", "index.js")
    intelligence_dir = os.path.join(project_root, "brain", "intelligence")

    if not os.path.exists(node_script):
        # Fallback check
        fallback_script = os.path.join(project_root, "intelligence", "src", "index.js")
        if os.path.exists(fallback_script):
            node_script = fallback_script
            intelligence_dir = os.path.join(project_root, "intelligence")
        else:
            logger.error(f"❌ CRITICAL: Could not find index.js")
            return {"error": "Configuration Error", "message": "Could not locate brain/intelligence/src/index.js"}

    # 2. Use Absolute Paths for input files
    abs_doc1 = os.path.abspath(doc1_path)
    command = ["node", node_script, abs_doc1]
    
    if doc2_path:
        abs_doc2 = os.path.abspath(doc2_path)
        command.append(abs_doc2)

    logger.info(f"🚀 Calling AI Engine...")
    
    try:
        # 3. Run Node Script
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            encoding='utf-8',
            cwd=intelligence_dir, 
            check=False
        )

        # 4. Handle Subprocess Errors
        if result.returncode != 0:
            logger.error(f"❌ Node Script Failed:\n{result.stderr}")
            if "---JSON_START---" not in result.stdout:
                return {"error": "AI Execution Failed", "details": result.stderr.strip()}

        # 5. Extract JSON
        output = result.stdout
        start_marker = "---JSON_START---"
        end_marker = "---JSON_END---"

        if start_marker not in output or end_marker not in output:
            return {"error": "Invalid Output Format", "raw_response": output}

        raw_json_str = output.split(start_marker)[1].split(end_marker)[0].strip()

        # 6. REPAIR AND PARSE
        clean_json_str = repair_malformed_json(raw_json_str)
        
        try:
            return json.loads(clean_json_str)
        except json.JSONDecodeError as e:
            # If it still fails, print the string so we can debug it
            logger.error(f"❌ JSON Parse Error even after repair.")
            logger.error(f"👇 BAD JSON:\n{clean_json_str}")
            return {"error": "JSON Parse Error", "message": str(e), "partial_data": clean_json_str[:200]}

    except Exception as e:
        logger.error(f"❌ Bridge Exception: {str(e)}")
        return {"error": "Bridge System Error", "message": str(e)}