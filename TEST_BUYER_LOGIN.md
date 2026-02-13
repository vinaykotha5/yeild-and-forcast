# 🧪 Test Buyer Marketplace

## Step-by-Step Instructions

### 1. Open the App
Go to: **http://localhost:3000**

### 2. Logout (if logged in)
If you see a navigation bar at the top, click "Logout"

### 3. Login as Buyer
On the login page, enter:
```
Email: buyer@agri.com
Password: buyer123
```

### 4. You Should See
After login, you'll be automatically redirected to the **Marketplace** page showing:
- Search bar at the top
- Category filter buttons (All, Cereals, Pulses, Vegetables, Fruits, Cash Crops)
- Grid of produce cards with:
  - Crop name (e.g., "Basmati Rice")
  - Category
  - Farmer name
  - Location
  - Price per kg
  - Available quantity
  - Quality grade
  - Organic/Certified badges
  - "Place Order" button

### 5. Test Features

**Filter by Category:**
- Click "Cereals" → See Rice, Wheat
- Click "Vegetables" → See Tomatoes, Potatoes, Onions
- Click "Fruits" → See Mangoes, Bananas
- Click "Pulses" → See Chickpeas, Lentils

**Search:**
- Type "rice" → See Basmati Rice
- Type "mango" → See Mangoes
- Type "demo" → See all (farmer name)

**Place Order:**
1. Click "Place Order" on any produce
2. Modal opens
3. Enter quantity (e.g., 100)
4. Enter delivery location
5. Select delivery date (optional)
6. Add special requirements (optional)
7. See total price calculated
8. Click "Confirm Order"
9. Success message appears

## 🐛 Troubleshooting

### Problem: "Can't see marketplace after login"
**Solution:** 
- Make sure you logged in as `buyer@agri.com` (not demo@agri.com)
- Check the URL - should be `/marketplace`
- Check browser console (F12) for errors

### Problem: "No produce showing"
**Solution:**
Run this command to add produce:
```bash
python scripts/init_buyer_data.py
```

### Problem: "Login fails"
**Solution:**
Check if buyer account exists:
```bash
python -c "from models.database import User; from app import app; app.app_context().push(); print(User.query.filter_by(email='buyer@agri.com').first())"
```

### Problem: "Page is blank"
**Solution:**
1. Check browser console (F12) for JavaScript errors
2. Make sure both servers are running:
   - Backend: http://127.0.0.1:5000
   - Frontend: http://localhost:3000
3. Try hard refresh: Ctrl+Shift+R

## ✅ What You Should See

```
┌─────────────────────────────────────────────────┐
│  AgriAI    [Marketplace] [My Orders]   [Logout] │
├─────────────────────────────────────────────────┤
│                                                  │
│  Marketplace                                     │
│  Browse and order fresh produce from farmers     │
│                                                  │
│  [🔍 Search...]                                  │
│                                                  │
│  [All] [Cereals] [Pulses] [Vegetables] [Fruits] │
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ 🌾       │  │ 🌾       │  │ 🌾       │      │
│  │ Basmati  │  │ Wheat    │  │ Tomatoes │      │
│  │ Rice     │  │          │  │          │      │
│  │ Cereals  │  │ Cereals  │  │ Vegetable│      │
│  │          │  │          │  │          │      │
│  │ ₹45/kg   │  │ ₹25/kg   │  │ ₹30/kg   │      │
│  │[Order]   │  │[Order]   │  │[Order]   │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│                                                  │
└─────────────────────────────────────────────────┘
```

## 📊 Expected Data

You should see 10 produce items:
1. Basmati Rice (Cereals) - ₹45/kg - Organic, Certified
2. Wheat (Cereals) - ₹25/kg
3. Tomatoes (Vegetables) - ₹30/kg - Organic
4. Potatoes (Vegetables) - ₹20/kg
5. Onions (Vegetables) - ₹25/kg
6. Mangoes (Fruits) - ₹80/kg - Organic, Certified
7. Bananas (Fruits) - ₹40/kg
8. Chickpeas (Pulses) - ₹60/kg - Organic, Certified
9. Lentils (Pulses) - ₹70/kg
10. Cotton (Cash Crops) - ₹55/kg

## 🎯 Success Criteria

✅ Can login as buyer
✅ Redirected to /marketplace
✅ See 10 produce cards
✅ Can filter by category
✅ Can search
✅ Can click "Place Order"
✅ Modal opens with form
✅ Can submit order
✅ Success message appears

If all these work, the marketplace is functioning correctly! 🎉
