# MERN Shopping Cart - FreshCart

A full-stack ecommerce application for grocery and retail shopping, built with MongoDB, Express, React, and Node.js.

## Features
- **Modern UI**: Clean green/white design using Tailwind CSS v4.
- **Dark Mode**: Toggleable dark mode supported throughout the app.
- **Google OAuth**: Integrated Google Login for users and admins.
- **Admin Panel**: Dedicated dashboard for managing products and categories.
- **Inventory Management**: CRUD operations for products with image upload.
- **Dynamic Cart**: Persistent shopping cart with backend synchronization.
- **Search & Filters**: Real-time product search and category filtering.
- **Pagination**: Optimized product loading with pagination.
- **Responsive**: Fully optimized for mobile, tablet, and desktop.

## Tech Stack
- **Frontend**: Vite, React, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, JWT, Google OAuth.
- **Database**: MongoDB (Mongoose).
- **File Storage**: Local filesystem via Multer.

## Prerequisites
- Node.js (v18+)
- MongoDB Atlas account or local MongoDB instance.
- Google Cloud Console project with OAuth credentials.

## Installation

### 1. Clone the repository
```bash
git clone <repo-url>
cd mern-shopping-cart
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory (use `.env.template` as a guide):
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_id.apps.googleusercontent.com
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Open `src/App.jsx` and replace `YOUR_GOOGLE_CLIENT_ID` with your actual Google Client ID.

### 4. Seed the Database
Run the seeder script to populate categories and products:
```bash
cd ../backend
node utils/seeder.js
```

### 5. Start Development Servers
**Backend:**
```bash
cd backend
npm start
```
**Frontend:**
```bash
cd frontend
npm run dev
```

## Admin Access
After seeding, a mock admin user exists with email `admin@example.com`. To test admin features, you can log in with any Google account and then manually change the `role` field in the MongoDB `users` collection to `admin`.

---
Created by Antigravity AI
