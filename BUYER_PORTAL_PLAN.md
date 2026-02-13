# Buyer Portal Implementation Plan

## Overview
Creating a complete B2B marketplace for agricultural produce buyers to connect with farmers.

## User Type
- **buyer** - New user type for produce buyers/wholesalers

## Pages to Create

### 1. Buyer Dashboard
- Live price ticker (scrolling commodity prices)
- 4 stat cards (active orders, total spent, crop variety, delivery rate)
- Recent orders table
- Monthly spend bar chart
- Quick action buttons
- Activity feed
- Top crops breakdown

### 2. Marketplace
- Category filters (Cereals, Pulses, Vegetables, Fruits, etc.)
- Search functionality
- Produce card grid with:
  - Crop name, farmer, location
  - Price, quantity available
  - Freshness date, quality grade
  - Organic/certified tags
- Order placement modal

### 3. My Orders
- Two tabs: Active and History
- Order status tracking (pending → confirmed → shipped → delivered)
- Visual stepper for order tracking
- Reorder functionality
- Order details modal

### 4. Post Requirement
- Procurement request form
- My Requirements panel
- Response tracking
- Tips sidebar

### 5. Farmer Directory
- Browse verified farmers
- Ratings and badges
- Farm statistics
- Crop availability
- Send inquiry functionality
- Farmer profile modal

## Database Models Needed
- Order
- Produce/Listing
- Requirement
- Inquiry
- Review

## API Endpoints Needed
- Buyer dashboard stats
- Marketplace listings
- Order management
- Requirement posting
- Farmer directory

## Implementation Steps
1. ✅ Create database models
2. ✅ Create API endpoints
3. ✅ Create buyer components
4. ✅ Add buyer navigation
5. ✅ Create demo buyer account
6. ✅ Test all features

This is a major feature - implementing full B2B marketplace functionality!
