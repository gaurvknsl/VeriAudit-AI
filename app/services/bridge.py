import subprocess
import json
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def analyze_financial_documents(doc1_path: str, doc2_path: str = None):
    """
    Executes the Node.js Intelligence Engine via Subprocess.
    """
    
    # 1. Resolve the Path to 'intelligence/src/index.js'
    # Your file is here: .../backend/app/services/bridge.py
    base_dir = os.path.dirname(os.path.abspath(__file__)) # .../app/services
    
    # NEW PATH LOGIC: Go up 3 levels to reach Project Root
    # services -> app -> backend -> ROOT
    project_root = os.path.abspath(os.path.join(base_dir, "..", "..", ".."))
    
    node_script = os.path.join(project_root, "intelligence", "src", "index.js")
    intelligence_dir = os.path.join(project_root, "intelligence")

    # Debugging: Check if path is correct
    if not os.path.exists(node_script):
        logger.error(f"❌ CRITICAL: Could not find index.js at: {node_script}")
        return {"error": "Configuration Error", "message": f"Script not found at {node_script}"}

    # 2. Prepare the Command
    command = ["node", node_script, doc1_path]
    if doc2_path:
        command.append(doc2_path)

    logger.info(f"🚀 Calling AI Engine...")

    try:
        # 3. Run the Node Script
        # We run from inside 'intelligence' folder so .env is found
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

        json_str = output.split(start_marker)[1].split(end_marker)[0].strip()
        return json.loads(json_str)

    except Exception as e:
        logger.error(f"❌ Bridge Exception: {str(e)}")
        return {"error": "Bridge System Error", "message": str(e)}