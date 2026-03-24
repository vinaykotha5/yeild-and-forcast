"""Clean up produce listings from non-farmer accounts"""
import sys
sys.path.append('.')

from app import app
from models.database import db, User, Produce

def cleanup_produce():
    with app.app_context():
        print("Checking for produce from non-farmer accounts...")
        
        # Get all produce
        all_produce = Produce.query.all()
        
        removed_count = 0
        for produce in all_produce:
            farmer = User.query.get(produce.farmer_id)
            if not farmer or farmer.user_type != 'farmer':
                print(f"❌ Removing produce '{produce.crop_name}' from non-farmer user (ID: {produce.farmer_id})")
                db.session.delete(produce)
                removed_count += 1
        
        if removed_count > 0:
            db.session.commit()
            print(f"\n✅ Removed {removed_count} produce listing(s) from non-farmer accounts")
        else:
            print("✅ All produce listings are from farmer accounts")
        
        # Show current produce count
        farmer_produce = Produce.query.join(User).filter(User.user_type == 'farmer').count()
        print(f"\n📊 Total produce from farmers: {farmer_produce}")

if __name__ == '__main__':
    cleanup_produce()
