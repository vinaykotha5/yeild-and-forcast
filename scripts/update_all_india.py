#!/usr/bin/env python3
"""
Update all farms to Indian locations
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models.database import Farm

def update_all_to_india():
    """Update all farms to Indian locations"""
    
    with app.app_context():
        print("🇮🇳 Updating all farms to Indian locations...")
        print("=" * 60)
        
        # Update Demo Farm - Chennai
        demo_farm = Farm.query.filter_by(name='Demo Farm').first()
        if demo_farm:
            demo_farm.location = 'Chennai, Tamil Nadu, India'
            demo_farm.latitude = 13.0827
            demo_farm.longitude = 80.2707
            print("✅ Demo Farm → Chennai, Tamil Nadu")
        
        # Update Green Valley Farm - Bangalore
        green_valley = Farm.query.filter_by(name='Green Valley Farm').first()
        if green_valley:
            green_valley.name = 'Bangalore Farm'
            green_valley.location = 'Bangalore, Karnataka, India'
            green_valley.latitude = 12.9716
            green_valley.longitude = 77.5946
            print("✅ Bangalore Farm → Bangalore, Karnataka")
        
        # Update Sunny Acres - Pune
        sunny_acres = Farm.query.filter_by(name='Sunny Acres').first()
        if sunny_acres:
            sunny_acres.name = 'Pune Farm'
            sunny_acres.location = 'Pune, Maharashtra, India'
            sunny_acres.latitude = 18.5204
            sunny_acres.longitude = 73.8567
            print("✅ Pune Farm → Pune, Maharashtra")
        
        db.session.commit()
        
        print()
        print("=" * 60)
        print("✅ All farms updated to India!")
        print()
        print("📍 Farm Locations:")
        print("   1. Demo Farm - Chennai, Tamil Nadu")
        print("   2. Bangalore Farm - Bangalore, Karnataka")
        print("   3. Pune Farm - Pune, Maharashtra")
        print()
        print("🌤️  Weather will now show Indian weather data!")
        print()
        print("🔄 Refresh your browser to see the changes!")

if __name__ == '__main__':
    try:
        update_all_to_india()
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)