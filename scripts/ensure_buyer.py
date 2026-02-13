"""
Quick script to ensure buyer account exists in database
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app
from models.database import db, User

def ensure_buyer_exists():
    with app.app_context():
        print("Checking for buyer account...")
        
        # Check if buyer exists
        buyer = User.query.filter_by(email='buyer@agri.com').first()
        
        if buyer:
            print(f"✅ Buyer account already exists!")
            print(f"   Email: {buyer.email}")
            print(f"   User Type: {buyer.user_type}")
            print(f"   Active: {buyer.is_active}")
            return
        
        # Create buyer account
        print("Creating buyer account...")
        buyer = User(
            username='buyer@agri.com',
            email='buyer@agri.com',
            full_name='Demo Buyer',
            phone='+1234567893',
            user_type='buyer',
            location='Mumbai, India'
        )
        buyer.set_password('buyer123')
        
        db.session.add(buyer)
        db.session.commit()
        
        print("✅ Buyer account created successfully!")
        print("\nLogin Credentials:")
        print("Email: buyer@agri.com")
        print("Password: buyer123")
        
        # Verify
        total_users = User.query.count()
        print(f"\nTotal users in database: {total_users}")

if __name__ == '__main__':
    ensure_buyer_exists()
