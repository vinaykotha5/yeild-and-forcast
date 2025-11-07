#!/usr/bin/env python3
"""
Update Demo Farm location to Chennai, India
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models.database import Farm

def update_to_chennai():
    """Update Demo Farm to Chennai location"""
    
    with app.app_context():
        print("🌍 Updating Demo Farm location to Chennai, India...")
        print("=" * 60)
        
        # Find Demo Farm
        demo_farm = Farm.query.filter_by(name='Demo Farm').first()
        
        if demo_farm:
            # Chennai coordinates
            demo_farm.location = 'Chennai, Tamil Nadu, India'
            demo_farm.latitude = 13.0827
            demo_farm.longitude = 80.2707
            
            db.session.commit()
            
            print("✅ Demo Farm updated successfully!")
            print()
            print("📍 New Location Details:")
            print(f"   Name: {demo_farm.name}")
            print(f"   Location: {demo_farm.location}")
            print(f"   Latitude: {demo_farm.latitude}°N")
            print(f"   Longitude: {demo_farm.longitude}°E")
            print()
            print("🌤️  Weather will now show data for Chennai!")
            print()
            print("=" * 60)
            print("✅ Update complete!")
            print()
            print("🔄 Refresh your browser to see Chennai weather!")
            
        else:
            print("❌ Demo Farm not found in database")
            print("   Run: python scripts/init_db.py")

if __name__ == '__main__':
    try:
        update_to_chennai()
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)