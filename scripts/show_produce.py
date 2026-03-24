"""Show all produce in the database"""
import sys
sys.path.append('.')

from app import app
from models.database import Produce

with app.app_context():
    produce_list = Produce.query.all()
    
    print("\n" + "="*110)
    print(f"{'ID':<5} {'Crop Name':<20} {'Category':<15} {'Farmer':<20} {'Qty(kg)':<10} {'Price/kg':<10} {'Available'}")
    print("="*110)
    
    for p in produce_list:
        farmer_name = p.farmer.username if p.farmer else 'Unknown'
        category = p.category or 'N/A'
        print(f"{p.id:<5} {p.crop_name:<20} {category:<15} {farmer_name:<20} {p.quantity_kg:<10.1f} ₹{p.price_per_kg:<9.2f} {p.available}")
    
    print("="*110)
    print(f"Total produce listings: {len(produce_list)}")
    print(f"Available: {sum(1 for p in produce_list if p.available)}\n")
