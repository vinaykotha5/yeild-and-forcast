"""
Farmer API for Produce Management and Order Management
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.database import db, User, Farm, Produce, Order
from datetime import datetime

farmer_bp = Blueprint('farmer', __name__)

# ─── Produce Management ──────────────────────────────────────────────

@farmer_bp.route('/produce', methods=['GET'])
@jwt_required()
def get_my_produce():
    """Get all produce listings for the logged-in farmer"""
    user_id = int(get_jwt_identity())
    
    produce = Produce.query.filter_by(farmer_id=user_id)\
        .order_by(Produce.created_at.desc()).all()
    
    return jsonify({
        'produce': [p.to_dict() for p in produce],
        'total': len(produce)
    }), 200

@farmer_bp.route('/produce', methods=['POST'])
@jwt_required()
def create_produce():
    """Create a new produce listing"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    required = ['farm_id', 'crop_name', 'quantity_kg', 'price_per_kg']
    missing = [f for f in required if f not in data or data[f] is None]
    if missing:
        return jsonify({'error': f'Missing required fields: {", ".join(missing)}'}), 400
    
    # Verify the farm belongs to this farmer
    farm = Farm.query.filter_by(id=data['farm_id'], user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm not found'}), 404
    
    produce = Produce(
        farmer_id=user_id,
        farm_id=data['farm_id'],
        crop_name=data['crop_name'],
        category=data.get('category'),
        quantity_kg=float(data['quantity_kg']),
        price_per_kg=float(data['price_per_kg']),
        quality_grade=data.get('quality_grade'),
        is_organic=data.get('is_organic', False),
        is_certified=data.get('is_certified', False),
        harvest_date=datetime.strptime(data['harvest_date'], '%Y-%m-%d').date() if data.get('harvest_date') else None,
        available=True
    )
    
    db.session.add(produce)
    db.session.commit()
    
    return jsonify({
        'message': 'Produce listed successfully',
        'produce': produce.to_dict()
    }), 201

@farmer_bp.route('/produce/<int:produce_id>', methods=['PUT'])
@jwt_required()
def update_produce(produce_id):
    """Update a produce listing"""
    user_id = int(get_jwt_identity())
    
    produce = Produce.query.filter_by(id=produce_id, farmer_id=user_id).first()
    if not produce:
        return jsonify({'error': 'Produce not found'}), 404
    
    data = request.json
    
    if 'crop_name' in data:
        produce.crop_name = data['crop_name']
    if 'category' in data:
        produce.category = data['category']
    if 'quantity_kg' in data:
        produce.quantity_kg = float(data['quantity_kg'])
    if 'price_per_kg' in data:
        produce.price_per_kg = float(data['price_per_kg'])
    if 'quality_grade' in data:
        produce.quality_grade = data['quality_grade']
    if 'is_organic' in data:
        produce.is_organic = data['is_organic']
    if 'is_certified' in data:
        produce.is_certified = data['is_certified']
    if 'harvest_date' in data:
        produce.harvest_date = datetime.strptime(data['harvest_date'], '%Y-%m-%d').date() if data['harvest_date'] else None
    if 'available' in data:
        produce.available = data['available']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Produce updated successfully',
        'produce': produce.to_dict()
    }), 200

@farmer_bp.route('/produce/<int:produce_id>', methods=['DELETE'])
@jwt_required()
def delete_produce(produce_id):
    """Delete a produce listing"""
    user_id = int(get_jwt_identity())
    
    produce = Produce.query.filter_by(id=produce_id, farmer_id=user_id).first()
    if not produce:
        return jsonify({'error': 'Produce not found'}), 404
    
    # Check for active orders
    active_orders = Order.query.filter_by(produce_id=produce_id)\
        .filter(Order.status.in_(['pending', 'confirmed', 'shipped'])).count()
    if active_orders > 0:
        return jsonify({'error': f'Cannot delete: {active_orders} active order(s) exist for this produce'}), 400
    
    name = produce.crop_name
    db.session.delete(produce)
    db.session.commit()
    
    return jsonify({'message': f'"{name}" deleted successfully'}), 200

# ─── Order Management ────────────────────────────────────────────────

@farmer_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_farmer_orders():
    """Get all orders for the farmer's produce"""
    user_id = int(get_jwt_identity())
    status_filter = request.args.get('status')
    
    # Get all produce IDs belonging to this farmer
    produce_ids = [p.id for p in Produce.query.filter_by(farmer_id=user_id).all()]
    
    if not produce_ids:
        return jsonify({'orders': [], 'total': 0}), 200
    
    query = Order.query.filter(Order.produce_id.in_(produce_ids))
    
    if status_filter == 'active':
        query = query.filter(Order.status.in_(['pending', 'confirmed', 'shipped']))
    elif status_filter == 'completed':
        query = query.filter(Order.status.in_(['delivered', 'cancelled']))
    elif status_filter:
        query = query.filter(Order.status == status_filter)
    
    orders = query.order_by(Order.created_at.desc()).all()
    
    # Enrich with buyer name
    result = []
    for order in orders:
        order_dict = order.to_dict()
        buyer = User.query.get(order.buyer_id)
        order_dict['buyer_name'] = buyer.full_name if buyer else 'Unknown'
        order_dict['buyer_phone'] = buyer.phone if buyer else None
        result.append(order_dict)
    
    return jsonify({
        'orders': result,
        'total': len(result)
    }), 200

@farmer_bp.route('/orders/<int:order_id>/status', methods=['PUT'])
@jwt_required()
def update_order_status(order_id):
    """Update an order's status (confirm, ship, deliver, cancel)"""
    user_id = int(get_jwt_identity())
    data = request.json
    
    new_status = data.get('status')
    valid_statuses = ['confirmed', 'shipped', 'delivered', 'cancelled']
    if new_status not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
    
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    # Verify this order belongs to the farmer's produce
    produce = Produce.query.filter_by(id=order.produce_id, farmer_id=user_id).first()
    if not produce:
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Validate status transitions
    transitions = {
        'pending': ['confirmed', 'cancelled'],
        'confirmed': ['shipped', 'cancelled'],
        'shipped': ['delivered'],
        'delivered': [],
        'cancelled': []
    }
    
    if new_status not in transitions.get(order.status, []):
        return jsonify({'error': f'Cannot change status from "{order.status}" to "{new_status}"'}), 400
    
    order.status = new_status
    order.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify({
        'message': f'Order status updated to "{new_status}"',
        'order': order.to_dict()
    }), 200

@farmer_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_farmer_stats():
    """Get farmer dashboard stats for produce & orders"""
    user_id = int(get_jwt_identity())
    
    produce_list = Produce.query.filter_by(farmer_id=user_id).all()
    produce_ids = [p.id for p in produce_list]
    
    orders = Order.query.filter(Order.produce_id.in_(produce_ids)).all() if produce_ids else []
    
    active_orders = [o for o in orders if o.status in ['pending', 'confirmed', 'shipped']]
    completed_orders = [o for o in orders if o.status == 'delivered']
    total_revenue = sum(o.total_price for o in completed_orders)
    
    return jsonify({
        'stats': {
            'total_produce': len(produce_list),
            'active_listings': len([p for p in produce_list if p.available]),
            'total_orders': len(orders),
            'active_orders': len(active_orders),
            'completed_orders': len(completed_orders),
            'total_revenue': round(total_revenue, 2),
            'pending_orders': len([o for o in orders if o.status == 'pending'])
        }
    }), 200
