"""
Initialize buyer marketplace data
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app
from models.database import db, User, Farm, Produce
from datetime import datetime, timedelta

def init_buyer_data():
    with app.app_context():
        print("Initializing buyer marketplace data...")
        
        # Create buyer account
        buyer = User.query.filter_by(username='buyer@agri.com').first()
        if not buyer:
            buyer = User(
                username='buyer@agri.com',
                email='buyer@agri.com',
                full_name='Demo Buyer',
                phone='+1234567892',
                user_type='buyer',
                location='Mumbai, India'
            )
            buyer.set_password('buyer123')
            db.session.add(buyer)
            print("✅ Buyer account created: buyer@agri.com / buyer123")
        
        # Get demo farmer
        farmer = User.query.filter_by(username='demo').first()
        if not farmer:
            print("❌ Demo farmer not found. Run init_db.py first.")
            return
        
        # Get farmer's farms
        farms = Farm.query.filter_by(user_id=farmer.id).all()
        if not farms:
            print("❌ No farms found for demo farmer.")
            return
        
        farm = farms[0]
        
        # Create sample produce listings
        produce_data = [
            {
                'crop_name': 'Basmati Rice',
                'category': 'Cereals',
                'quantity_kg': 5000,
                'price_per_kg': 45,
                'quality_grade': 'A',
                'is_organic': True,
                'is_certified': True
            },
            {
                'crop_name': 'Wheat',
                'category': 'Cereals',
                'quantity_kg': 3000,
                'price_per_kg': 25,
                'quality_grade': 'A',
                'is_organic': False,
                'is_certified': True
            },
            {
                'crop_name': 'Tomatoes',
                'category': 'Vegetables',
                'quantity_kg': 500,
                'price_per_kg': 30,
                'quality_grade': 'A',
                'is_organic': True,
                'is_certified': False
            },
            {
                'crop_name': 'Potatoes',
                'category': 'Vegetables',
                'quantity_kg': 2000,
                'price_per_kg': 20,
                'quality_grade': 'B',
                'is_organic': False,
                'is_certified': False
            },
            {
                'crop_name': 'Onions',
                'category': 'Vegetables',
                'quantity_kg': 1500,
                'price_per_kg': 25,
                'quality_grade': 'A',
                'is_organic': False,
                'is_certified': True
            },
            {
                'crop_name': 'Mangoes',
                'category': 'Fruits',
                'quantity_kg': 800,
                'price_per_kg': 80,
                'quality_grade': 'A',
                'is_organic': True,
                'is_certified': True
            },
            {
                'crop_name': 'Bananas',
                'category': 'Fruits',
                'quantity_kg': 1000,
                'price_per_kg': 40,
                'quality_grade': 'B',
                'is_organic': False,
                'is_certified': False
            },
            {
                'crop_name': 'Chickpeas',
                'category': 'Pulses',
                'quantity_kg': 1200,
                'price_per_kg': 60,
                'quality_grade': 'A',
                'is_organic': True,
                'is_certified': True
            },
            {
                'crop_name': 'Lentils',
                'category': 'Pulses',
                'quantity_kg': 900,
                'price_per_kg': 70,
                'quality_grade': 'A',
                'is_organic': False,
                'is_certified': True
            },
            {
                'crop_name': 'Cotton',
                'category': 'Cash Crops',
                'quantity_kg': 4000,
                'price_per_kg': 55,
                'quality_grade': 'A',
                'is_organic': False,
                'is_certified': True
            }
        ]
        
        for data in produce_data:
            existing = Produce.query.filter_by(
                farmer_id=farmer.id,
                crop_name=data['crop_name']
            ).first()
            
            if not existing:
                produce = Produce(
                    farmer_id=farmer.id,
                    farm_id=farm.id,
                    harvest_date=datetime.now().date() - timedelta(days=2),
                    available=True,
                    **data
                )
                db.session.add(produce)
                print(f"✅ Added produce: {data['crop_name']}")
        
        db.session.commit()
        print("\n✅ Buyer marketplace data initialized successfully!")
        print("\nBuyer Login:")
        print("Email: buyer@agri.com")
        print("Password: buyer123")

if __name__ == '__main__':
    init_buyer_data()
