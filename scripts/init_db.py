#!/usr/bin/env python3
"""
Database initialization script with sample data
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models.database import User, Farm
from datetime import date

def init_database():
    """Initialize database with tables and sample data"""
    
    with app.app_context():
        print("🌱 Initializing AI Agriculture System Database...")
        
        # Create tables
        print("\n📊 Creating database tables...")
        db.create_all()
        print("✅ Tables created successfully")
        
        # Check if data already exists
        if User.query.first():
            print("\n⚠️  Database already contains data")
            response = input("Do you want to reset and add sample data? (yes/no): ")
            if response.lower() != 'yes':
                print("Initialization cancelled")
                return
            
            # Clear existing data
            print("\n🗑️  Clearing existing data...")
            db.drop_all()
            db.create_all()
        
        # Create sample users
        print("\n👤 Creating sample users...")
        
        farmer1 = User(
            username='farmer1',
            email='farmer1@example.com',
            full_name='John Farmer',
            phone='+1234567890',
            user_type='farmer',
            location='California, USA'
        )
        farmer1.set_password('password123')
        
        farmer2 = User(
            username='demo',
            email='demo@example.com',
            full_name='Demo User',
            phone='+1234567891',
            user_type='farmer',
            location='Texas, USA'
        )
        farmer2.set_password('demo123')
        
        officer1 = User(
            username='officer1',
            email='officer@example.com',
            full_name='Jane Officer',
            phone='+1234567892',
            user_type='officer',
            location='California, USA'
        )
        officer1.set_password('officer123')
        
        buyer1 = User(
            username='buyer@agri.com',
            email='buyer@agri.com',
            full_name='Demo Buyer',
            phone='+1234567893',
            user_type='buyer',
            location='Mumbai, India'
        )
        buyer1.set_password('buyer123')
        
        db.session.add_all([farmer1, farmer2, officer1, buyer1])
        db.session.commit()
        print(f"✅ Created {User.query.count()} users")
        
        # Create sample farms
        print("\n🏞️  Creating sample farms...")
        
        farm1 = Farm(
            name='Green Valley Farm',
            user_id=farmer1.id,
            location='Fresno County, CA',
            latitude=36.7378,
            longitude=-119.7871,
            area_hectares=50.5,
            soil_type='Loamy'
        )
        
        farm2 = Farm(
            name='Sunny Acres',
            user_id=farmer1.id,
            location='Kern County, CA',
            latitude=35.3733,
            longitude=-119.0187,
            area_hectares=75.2,
            soil_type='Sandy Loam'
        )
        
        farm3 = Farm(
            name='Demo Farm',
            user_id=farmer2.id,
            location='Austin, TX',
            latitude=30.2672,
            longitude=-97.7431,
            area_hectares=25.0,
            soil_type='Clay Loam'
        )
        
        db.session.add_all([farm1, farm2, farm3])
        db.session.commit()
        print(f"✅ Created {Farm.query.count()} farms")
        
        # Create directories
        print("\n📁 Creating required directories...")
        os.makedirs('uploads', exist_ok=True)
        os.makedirs('models/saved', exist_ok=True)
        print("✅ Directories created")
        
        # Summary
        print("\n" + "="*60)
        print("✅ DATABASE INITIALIZATION COMPLETE!")
        print("="*60)
        print("\n📝 Sample Login Credentials:")
        print("\n1. Farmer Account:")
        print("   Username: farmer1")
        print("   Password: password123")
        print("\n2. Demo Account:")
        print("   Username: demo")
        print("   Password: demo123")
        print("\n3. Officer Account:")
        print("   Username: officer1")
        print("   Password: officer123")
        print("\n4. Buyer Account:")
        print("   Email: buyer@agri.com")
        print("   Password: buyer123")
        print("\n🚀 Start the application:")
        print("   python app.py")
        print("\n🌐 API will be available at:")
        print("   http://localhost:5000")
        print("\n📚 Test the API:")
        print("   curl http://localhost:5000/api/health")
        print("="*60)

if __name__ == '__main__':
    try:
        init_database()
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        sys.exit(1)