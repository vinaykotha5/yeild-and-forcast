import { useState, useEffect } from 'react';
import Navigation from './Navigation';
import { 
  MdSearch, 
  MdShoppingCart,
  MdCheckCircle,
  MdClose,
  MdLocationOn,
  MdCalendarToday
} from 'react-icons/md';
import { GiWheat } from 'react-icons/gi';
import './BuyerMarketplace.css';
import api from '../services/api';

function BuyerMarketplace({ user, onLogout }) {
  const [produce, setProduce] = useState([]);
  const [filteredProduce, setFilteredProduce] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedProduce, setSelectedProduce] = useState(null);
  const [orderForm, setOrderForm] = useState({
    quantity_kg: '',
    delivery_location: '',
    delivery_date: '',
    special_requirements: ''
  });

  const categories = ['All', 'Cereals', 'Pulses', 'Vegetables', 'Fruits', 'Cash Crops'];

  useEffect(() => {
    fetchProduce();
  }, []);

  useEffect(() => {
    filterProduce();
  }, [produce, search, selectedCategory]);

  const fetchProduce = async () => {
    try {
      const response = await api.get('/buyer/marketplace');
      setProduce(response.data.produce);
    } catch (error) {
      console.error('Error fetching produce:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProduce = () => {
    let filtered = produce;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (search) {
      filtered = filtered.filter(p => 
        p.crop_name.toLowerCase().includes(search.toLowerCase()) ||
        p.farmer_name.toLowerCase().includes(search.toLowerCase()) ||
        p.farm_location.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredProduce(filtered);
  };

  const handleOrderClick = (item) => {
    setSelectedProduce(item);
    setOrderForm({
      quantity_kg: '',
      delivery_location: user?.location || '',
      delivery_date: '',
      special_requirements: ''
    });
    setShowOrderModal(true);
  };

  const handlePlaceOrder = async () => {
    try {
      await api.post('/buyer/orders', {
        produce_id: selectedProduce.id,
        ...orderForm
      });
      alert('Order placed successfully!');
      setShowOrderModal(false);
      fetchProduce();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to place order');
    }
  };

  if (loading) {
    return (
      <div className="buyer-marketplace">
        <Navigation user={user} onLogout={onLogout} />
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="buyer-marketplace">
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="container">
        <div className="page-header">
          <h1>Marketplace</h1>
          <p>Browse and order fresh produce directly from farmers</p>
        </div>

        {/* Search and Filters */}
        <div className="marketplace-controls">
          <div className="search-bar-large">
            <MdSearch className="search-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="Search by crop, farmer, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="category-filters">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Produce Grid */}
        <div className="produce-grid">
          {filteredProduce.map(item => (
            <div key={item.id} className="produce-card">
              <div className="produce-header">
                <GiWheat className="produce-icon" />
                <div className="produce-badges">
                  {item.is_organic && <span className="badge-organic">Organic</span>}
                  {item.is_certified && <span className="badge-certified">Certified</span>}
                </div>
              </div>

              <h3 className="produce-name">{item.crop_name}</h3>
              <div className="produce-category">{item.category}</div>

              <div className="produce-details">
                <div className="detail-row">
                  <span className="detail-label">Farmer:</span>
                  <span className="detail-value">{item.farmer_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">
                    <MdLocationOn /> Location:
                  </span>
                  <span className="detail-value">{item.farm_location}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Available:</span>
                  <span className="detail-value">{item.quantity_kg} kg</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Quality:</span>
                  <span className="detail-value">Grade {item.quality_grade}</span>
                </div>
              </div>

              <div className="produce-price">
                <span className="price-label">Price:</span>
                <span className="price-value">₹{item.price_per_kg}/kg</span>
              </div>

              <button 
                className="btn btn-primary btn-block"
                onClick={() => handleOrderClick(item)}
              >
                <MdShoppingCart /> Place Order
              </button>
            </div>
          ))}
        </div>

        {filteredProduce.length === 0 && (
          <div className="empty-state">
            <GiWheat className="empty-icon" />
            <p>No produce found matching your criteria</p>
          </div>
        )}

        {/* Order Modal */}
        {showOrderModal && selectedProduce && (
          <div className="modal-overlay" onClick={() => setShowOrderModal(false)}>
            <div className="modal-content order-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Place Order - {selectedProduce.crop_name}</h3>
                <button className="modal-close" onClick={() => setShowOrderModal(false)}>
                  <MdClose />
                </button>
              </div>

              <div className="modal-body">
                <div className="order-summary">
                  <div className="summary-item">
                    <span>Farmer:</span>
                    <strong>{selectedProduce.farmer_name}</strong>
                  </div>
                  <div className="summary-item">
                    <span>Available:</span>
                    <strong>{selectedProduce.quantity_kg} kg</strong>
                  </div>
                  <div className="summary-item">
                    <span>Price:</span>
                    <strong>₹{selectedProduce.price_per_kg}/kg</strong>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity (kg) *</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Enter quantity"
                    value={orderForm.quantity_kg}
                    onChange={(e) => setOrderForm({...orderForm, quantity_kg: e.target.value})}
                    max={selectedProduce.quantity_kg}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <MdLocationOn /> Delivery Location *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter delivery address"
                    value={orderForm.delivery_location}
                    onChange={(e) => setOrderForm({...orderForm, delivery_location: e.target.value})}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <MdCalendarToday /> Preferred Delivery Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={orderForm.delivery_date}
                    onChange={(e) => setOrderForm({...orderForm, delivery_date: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requirements</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    placeholder="Any special requirements or notes..."
                    value={orderForm.special_requirements}
                    onChange={(e) => setOrderForm({...orderForm, special_requirements: e.target.value})}
                  />
                </div>

                {orderForm.quantity_kg && (
                  <div className="total-price">
                    <span>Total Amount:</span>
                    <strong>₹{(orderForm.quantity_kg * selectedProduce.price_per_kg).toFixed(2)}</strong>
                  </div>
                )}

                <button 
                  className="btn btn-primary btn-block"
                  onClick={handlePlaceOrder}
                  disabled={!orderForm.quantity_kg || !orderForm.delivery_location}
                >
                  <MdCheckCircle /> Confirm Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BuyerMarketplace;
