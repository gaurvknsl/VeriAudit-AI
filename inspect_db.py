
import sqlite3
import os
import time

DB_PATH = "c:\\Hackathon\\devsoc\\Backend\\veriaudit.db"

def inspect_db(loop=False):
    if not os.path.exists(DB_PATH):
        print(f"❌ Database file not found at {DB_PATH}")
        return

    print(f"👀 Inspecting Database: {DB_PATH}")
    print("Press Ctrl+C to stop monitoring" if loop else "")

    try:
        while True:
            os.system('cls' if os.name == 'nt' else 'clear')
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()

            print(f"--- Users (Updated: {time.strftime('%H:%M:%S')}) ---")
            try:
                cursor.execute("SELECT * FROM users")
                users = cursor.fetchall()
                if not users:
                    print("No users found.")
                else:
                    print(f"Found {len(users)} users:")
                    for user in users:
                        print(f"User: {user}")
            except sqlite3.OperationalError as e:
                print(f"Error querying users: {e}")

            print("\n--- Sessions ---")
            try:
                cursor.execute("SELECT * FROM sessions")
                sessions = cursor.fetchall()
                if not sessions:
                    print("No sessions found.")
                else:
                    print(f"Found {len(sessions)} active sessions.")
            except sqlite3.OperationalError as e:
                print(f"Error querying sessions: {e}")

            conn.close()
            
            if not loop:
                break
            
            time.sleep(2)

    except KeyboardInterrupt:
        print("\nStopped monitoring.")
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    # Run in loop mode by default for the user
    inspect_db(loop=True)
