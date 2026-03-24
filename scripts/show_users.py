"""Show all users in the database"""
import sys
sys.path.append('.')

from app import app
from models.database import User

with app.app_context():
    users = User.query.all()
    
    print("\n" + "="*90)
    print(f"{'ID':<5} {'Username':<25} {'Email':<30} {'Type':<10} {'Active'}")
    print("="*90)
    
    for u in users:
        print(f"{u.id:<5} {u.username:<25} {u.email:<30} {u.user_type:<10} {u.is_active}")
    
    print("="*90)
    print(f"Total users: {len(users)}\n")
