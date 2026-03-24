"""Reset farmer account passwords"""
import sys
sys.path.append('.')

from app import app
from models.database import db, User

def reset_passwords():
    with app.app_context():
        # Reset farmer1 password
        farmer1 = User.query.filter_by(username='farmer1').first()
        if farmer1:
            farmer1.set_password('farmer123')
            print(f"✓ Reset password for farmer1@example.com")
        
        # Reset demo password
        demo = User.query.filter_by(username='demo').first()
        if demo:
            demo.set_password('demo123')
            print(f"✓ Reset password for demo@example.com")
        
        # Reset officer password
        officer = User.query.filter_by(username='officer1').first()
        if officer:
            officer.set_password('officer123')
            print(f"✓ Reset password for officer@example.com")
        
        db.session.commit()
        print("\n✅ All passwords reset successfully!")
        print("\nTest accounts:")
        print("  farmer1@example.com / farmer123")
        print("  demo@example.com / demo123")
        print("  officer@example.com / officer123")

if __name__ == '__main__':
    reset_passwords()
