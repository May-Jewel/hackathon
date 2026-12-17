"""Reset the HER database and reload demo content."""
from backend.db import reset_db

if __name__ == "__main__":
    reset_db()
    print("HER database reset and seeded.")
