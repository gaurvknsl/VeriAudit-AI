
import sqlite3
import os

DB_PATH = "c:\\Hackathon\\devsoc\\Backend\\veriaudit.db"

def init_tables():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # Create users table
        print("Creating users table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                oauth_provider TEXT NOT NULL,
                provider_user_id TEXT NOT NULL
            );
        """)

        # Create sessions table
        print("Creating sessions table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                expires_at DATETIME NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        """)
        
        # Create analysis_results table (inferred from previous error logs about missing table)
        # This one might be needed for analysis results storage if that's also using raw SQL or if there's a model I missed.
        # But wait, looking back at logs: "Database Save Failed: ... connection refused" from earlier.
        # This was in `app.api.endpoints`. Let me check if there is an analysis model or table there.
        # I'll stick to users/sessions for now as requested by user.

        conn.commit()
        conn.close()
        print("✅ Tables created successfully.")

    except Exception as e:
        print(f"❌ An error occurred: {e}")

if __name__ == "__main__":
    init_tables()
