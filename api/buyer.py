"""
Buyer/Marketplace API endpoints
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.database import db, User, Produce, Order, Farm
from datetime import datetime, date

buyer_bp = Blueprint('buyer', __name__)

@buyer_bp.route('/marketplace', methods=['GET'])
@jwt_required()
def get_marketplace():
    """Get all available produce listings from farmers only"""
    category = request.args.get('category')
    search = request.args.get('search', '')
    
    # Join with User table to filter only farmer listings
    query = Produce.query.join(User, Produce.farmer_id == User.id).filter(
        Produce.available == True,
        User.user_type == 'farmer',
        User.is_active == True
    )
    
    if category:
        query = query.filter(Produce.category == category)
    
    if search:
        query = query.filter(Produce.crop_name.ilike(f'%{search}%'))
    
    produce_list = query.order_by(Produce.created_at.desc()).all()
    
    return jsonify({
        'produce': [p.to_dict() for p in produce_list]
    }), 200

@buyer_bp.route('/orders', methods=['POST'])
@jwt_required()
def create_order():
    """Create a new order"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    produce = Produce.query.get(data.get('produce_id'))
    if not produce:
        return jsonify({'error': 'Produce not found'}), 404
    
    if not produce.available:
        return jsonify({'error': 'Produce no longer available'}), 400
    
    quantity = float(data.get('quantity_kg', 0))
    if quantity > produce.quantity_kg:
        return jsonify({'error': 'Requested quantity exceeds available stock'}), 400
    
    total_price = quantity * produce.price_per_kg
    
    # Parse delivery date
    delivery_date_str = data.get('delivery_date')
    delivery_date = None
    if delivery_date_str:
        try:
            delivery_date = datetime.strptime(delivery_date_str, '%Y-%m-%d').date()
        except:
            pass
    
    order = Order(
        buyer_id=user_id,
        produce_id=produce.id,
        quantity_kg=quantity,
        total_price=total_price,
        delivery_location=data.get('delivery_location'),
        delivery_date=delivery_date,
        special_requirements=data.get('special_requirements'),
        status='pending'
    )
    
    # Update produce quantity
    produce.quantity_kg -= quantity
    if produce.quantity_kg <= 0:
        produce.available = False
    
    db.session.add(order)
    db.session.commit()
    
    return jsonify({
        'message': 'Order placed successfully',
        'order': order.to_dict()
    }), 201

@buyer_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_orders():
    """Get buyer's orders"""
    user_id = int(get_jwt_identity())
    status = request.args.get('status')  # active or history
    
    query = Order.query.filter_by(buyer_id=user_id)
    
    if status == 'active':
        query = query.filter(Order.status.in_(['pending', 'confirmed', 'shipped']))
    elif status == 'history':
        query = query.filter(Order.status.in_(['delivered', 'cancelled']))
    
    orders = query.order_by(Order.created_at.desc()).all()
    
    return jsonify({
        'orders': [o.to_dict() for o in orders]
    }), 200

@buyer_bp.route('/orders/<int:order_id>', methods=['GET'])
@jwt_required()
def get_order_details(order_id):
    """Get order details"""
    user_id = int(get_jwt_identity())
    
    order = Order.query.filter_by(id=order_id, buyer_id=user_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    return jsonify({'order': order.to_dict()}), 200

@buyer_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_buyer_stats():
    """Get buyer dashboard statistics"""
    user_id = int(get_jwt_identity())
    
    # Get all orders
    all_orders = Order.query.filter_by(buyer_id=user_id).all()
    active_orders = [o for o in all_orders if o.status in ['pending', 'confirmed', 'shipped']]
    delivered_orders = [o for o in all_orders if o.status == 'delivered']
    
    # Calculate stats
    total_spent = sum(o.total_price for o in all_orders)
    active_orders_count = len(active_orders)
    
    # Unique crops
    unique_crops = len(set(o.produce.crop_name for o in all_orders if o.produce))
    
    # Delivery rate
    total_completed = len([o for o in all_orders if o.status in ['delivered', 'cancelled']])
    delivery_rate = (len(delivered_orders) / total_completed * 100) if total_completed > 0 else 0
    
    return jsonify({
        'active_orders': active_orders_count,
        'total_spent': round(total_spent, 2),
        'crop_variety': unique_crops,
        'delivery_rate': round(delivery_rate, 1)
    }), 200

@buyer_bp.route('/farmers', methods=['GET'])
@jwt_required()
def get_farmers():
    """Get list of farmers with produce"""
    farmers = User.query.filter_by(user_type='farmer', is_active=True).all()
    
    farmer_list = []
    for farmer in farmers:
        produce_count = len(farmer.produce_listings)
        if produce_count > 0:
            farmer_data = farmer.to_dict()
            farmer_data['produce_count'] = produce_count
            farmer_data['farm_count'] = len(farmer.farms)
            farmer_list.append(farmer_data)
    
    return jsonify({'farmers': farmer_list}), 200

@buyer_bp.route('/orders/<int:order_id>/cancel', methods=['PUT'])
@jwt_required()
def cancel_order(order_id):
    """Cancel a pending order"""
    user_id = int(get_jwt_identity())
    
    order = Order.query.filter_by(id=order_id, buyer_id=user_id).first()
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    if order.status != 'pending':
        return jsonify({'error': f'Cannot cancel order with status: {order.status}. Only pending orders can be cancelled.'}), 400
    
    # Restore produce quantity
    produce = Produce.query.get(order.produce_id)
    if produce:
        produce.quantity_kg += order.quantity_kg
        produce.available = True
    
    order.status = 'cancelled'
    db.session.commit()
    
    return jsonify({
        'message': 'Order cancelled successfully',
        'order': order.to_dict()
    }), 200
