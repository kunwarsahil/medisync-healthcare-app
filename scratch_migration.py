import sqlite3
import os

try:
    conn = sqlite3.connect('backend/healthcare.db')
    conn.execute("ALTER TABLE appointments ADD COLUMN status TEXT DEFAULT 'SCHEDULED'")
    conn.commit()
    conn.close()
    print("Migration successful")
except Exception as e:
    print(f"Error: {e}")
