"""Quick database query tool"""
import sys
sys.path.append('.')

from app import app
from models.database import db, User, Produce, Order, Farm
from sqlalchemy import text

def main():
    with app.app_context():
        print("\n=== Agriculture Database Query Tool ===\n")
        
        while True:
            print("\nOptions:")
            print("1. Show all users")
            print("2. Show all farmers")
            print("3. Show all produce")
            print("4. Show all orders")
            print("5. Show all farms")
            print("6. Custom SQL query")
            print("7. Database stats")
            print("0. Exit")
            
            choice = input("\nEnter choice: ").strip()
            
            if choice == '0':
                print("Goodbye!")
                break
            
            elif choice == '1':
                users = User.query.all()
                print(f"\n{'ID':<5} {'Username':<25} {'Email':<30} {'Type':<10} {'Active'}")
                print("-" * 80)
                for u in users:
                    print(f"{u.id:<5} {u.username:<25} {u.email:<30} {u.user_type:<10} {u.is_active}")
            
            elif choice == '2':
                farmers = User.query.filter_by(user_type='farmer').all()
                print(f"\n{'ID':<5} {'Username':<25} {'Location':<30} {'Farms':<8} {'Produce'}")
                print("-" * 80)
                for f in farmers:
                    print(f"{f.id:<5} {f.username:<25} {(f.location or 'N/A'):<30} {len(f.farms):<8} {len(f.produce_listings)}")
            
            elif choice == '3':
                produce = Produce.query.all()
                print(f"\n{'ID':<5} {'Crop':<20} {'Category':<15} {'Qty(kg)':<10} {'Price/kg':<10} {'Available'}")
                print("-" * 80)
                for p in produce:
                    print(f"{p.id:<5} {p.crop_name:<20} {(p.category or 'N/A'):<15} {p.quantity_kg:<10.1f} {p.price_per_kg:<10.2f} {p.available}")
            
            elif choice == '4':
                orders = Order.query.all()
                print(f"\n{'ID':<5} {'Buyer':<20} {'Crop':<20} {'Qty(kg)':<10} {'Total':<10} {'Status'}")
                print("-" * 90)
                for o in orders:
                    buyer_name = o.buyer.username if o.buyer else 'Unknown'
                    crop_name = o.produce.crop_name if o.produce else 'Unknown'
                    print(f"{o.id:<5} {buyer_name:<20} {crop_name:<20} {o.quantity_kg:<10.1f} ₹{o.total_price:<9.2f} {o.status}")
            
            elif choice == '5':
                farms = Farm.query.all()
                print(f"\n{'ID':<5} {'Name':<25} {'Location':<30} {'Size(ha)':<10} {'Owner'}")
                print("-" * 85)
                for f in farms:
                    owner = f.owner.username if f.owner else 'Unknown'
                    print(f"{f.id:<5} {f.name:<25} {(f.location or 'N/A'):<30} {(f.size_hectares or 0):<10.1f} {owner}")
            
            elif choice == '6':
                query = input("\nEnter SQL query: ").strip()
                try:
                    result = db.session.execute(text(query))
                    rows = result.fetchall()
                    if rows:
                        # Print column names
                        if result.keys():
                            print("\n" + " | ".join(result.keys()))
                            print("-" * 80)
                        # Print rows
                        for row in rows:
                            print(" | ".join(str(val) for val in row))
                    else:
                        print("Query executed successfully. No results returned.")
                except Exception as e:
                    print(f"Error: {e}")
            
            elif choice == '7':
                print("\n=== Database Statistics ===")
                print(f"Total Users: {User.query.count()}")
                print(f"  - Farmers: {User.query.filter_by(user_type='farmer').count()}")
                print(f"  - Buyers: {User.query.filter_by(user_type='buyer').count()}")
                print(f"  - Admins: {User.query.filter_by(user_type='admin').count()}")
                print(f"  - Officers: {User.query.filter_by(user_type='officer').count()}")
                print(f"\nTotal Farms: {Farm.query.count()}")
                print(f"Total Produce: {Produce.query.count()}")
                print(f"  - Available: {Produce.query.filter_by(available=True).count()}")
                print(f"Total Orders: {Order.query.count()}")
                print(f"  - Pending: {Order.query.filter_by(status='pending').count()}")
                print(f"  - Confirmed: {Order.query.filter_by(status='confirmed').count()}")
                print(f"  - Delivered: {Order.query.filter_by(status='delivered').count()}")
            
            else:
                print("Invalid choice!")

if __name__ == '__main__':
    main()
