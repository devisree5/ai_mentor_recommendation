import sqlite3

def run_migration():
    print("Connecting to career_guidance.db...")
    conn = sqlite3.connect("career_guidance.db")
    cursor = conn.cursor()
    
    # 1. Add user_id to subjects table
    try:
        cursor.execute("ALTER TABLE subjects ADD COLUMN user_id VARCHAR(36);")
        print("Successfully added 'user_id' column to 'subjects' table.")
    except sqlite3.OperationalError as e:
        # Column might already exist, which is fine
        print(f"Subjects migration status: {e}")
        
    # 2. Add time_spent to progress table
    try:
        cursor.execute("ALTER TABLE progress ADD COLUMN time_spent INTEGER DEFAULT 0;")
        print("Successfully added 'time_spent' column to 'progress' table.")
    except sqlite3.OperationalError as e:
        print(f"Progress migration status: {e}")
        
    # 3. Create schedules table if it doesn't exist
    try:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS schedules (
            id VARCHAR(36) PRIMARY KEY,
            user_id VARCHAR(36) NOT NULL,
            subject_name VARCHAR(255) NOT NULL,
            date VARCHAR(50) NOT NULL,
            start_time VARCHAR(50) NOT NULL,
            duration INTEGER DEFAULT 60,
            completed BOOLEAN DEFAULT 0,
            created_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        """)
        print("Successfully verified/created 'schedules' table.")
    except sqlite3.OperationalError as e:
        print(f"Schedules table creation status: {e}")
        
    conn.commit()
    conn.close()
    print("Migration complete!")

if __name__ == "__main__":
    run_migration()
