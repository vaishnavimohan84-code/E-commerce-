# ShopEase — E-Commerce Shopping Portal (MERN Stack)

A full-stack e-commerce web app built with **React, Node.js, Express, MongoDB**,
JWT authentication, and **Razorpay** payments — matching your stated tech stack.

```
Frontend      React.js, HTML, CSS, JavaScript (Vite)
Backend       Node.js, Express.js
Database      MongoDB (Mongoose)
Payments      Razorpay (Stripe hooks included too)
Auth          JWT
```

## Features
- Browse products, search, and filter by category
- Product detail page with stock-aware quantity selector
- Cart (persisted in localStorage) with live price/tax/shipping calculation
- User registration & login (JWT-based)
- Checkout with real Razorpay order creation + signature verification
- Order history and order confirmation page
- Admin-capable API (create/update/delete products, manage order status) — role-gated with `admin` middleware
- Stock decrements automatically when an order is placed

## Project Structure
```
ecommerce-portal/
├── backend/                # Express REST API
│   ├── config/db.js
│   ├── models/              # User, Product, Order (Mongoose schemas)
│   ├── controllers/         # Business logic
│   ├── routes/               # /api/auth, /api/products, /api/orders, /api/payments
│   ├── middleware/authMiddleware.js   # JWT protect + admin guard
│   ├── data/products.js     # Sample seed data
│   ├── seeder.js            # npm run seed
│   └── server.js
└── frontend/                # React (Vite) SPA
    └── src/
        ├── api/axios.js      # Axios instance + auth token interceptor
        ├── context/           # AuthContext, CartContext
        ├── components/        # Navbar, ProductCard, PrivateRoute
        └── pages/              # Home, ProductDetails, Cart, Checkout, Login, Register, Orders, OrderSuccess
```

## 1. Prerequisites
- Node.js v18+
- A MongoDB database — either local (`mongod`) or free tier on [MongoDB Atlas](https://www.mongodb.com/atlas)
- A [Razorpay](https://razorpay.com) test account (free) for API keys

## 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — from the Razorpay dashboard (Test Mode)

Seed sample products + an admin account:
```bash
npm run seed
# Admin login -> admin@shop.com / admin123
```

Start the API (default port 5000):
```bash
npm run dev
```

## 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in `frontend/` (optional, for Razorpay checkout widget):
```
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```
Start the dev server (default port 5173, proxies `/api` to `localhost:5000`):
```bash
npm run dev
```
Visit **http://localhost:5173**

## 4. Test the Full Flow
1. Register a new account (or log in as admin)
2. Browse/search products on the Home page
3. Add items to cart → Checkout → enter shipping address
4. Pay using Razorpay **test card**: `4111 1111 1111 1111`, any future expiry, any CVV
5. View the order confirmation and check "My Orders"

## 5. Deployment
- **Backend** → Deploy to [Render](https://render.com): set root directory to `backend`, build command `npm install`, start command `npm start`, and add the same environment variables from `.env`.
- **Frontend** → Deploy to [Vercel](https://vercel.com): set root directory to `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_RAZORPAY_KEY_ID` as an environment variable, and update the API base URL (see note below) to point to your deployed backend URL.
- Update CORS: set `CLIENT_URL` in the backend `.env` to your deployed frontend URL.

> **Note:** In development, `vite.config.js` proxies `/api` calls to `localhost:5000`. In production, either deploy backend and frontend under the same domain, or set `baseURL` in `frontend/src/api/axios.js` to your deployed backend's full URL (e.g. `https://your-api.onrender.com/api`).

## 6. Switching to Stripe instead of Razorpay
The backend already includes a `createStripeIntent` endpoint (`POST /api/payments/stripe/intent`).
Add `STRIPE_SECRET_KEY` to `backend/.env`, then swap the Razorpay checkout logic in
`frontend/src/pages/Checkout.jsx` for the Stripe Elements/PaymentIntent flow.

## API Reference (quick overview)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET/PUT | /api/auth/profile | Private | Get/update profile |
| GET | /api/products | Public | List products (search, category, pagination) |
| GET | /api/products/:id | Public | Product detail |
| POST/PUT/DELETE | /api/products | Admin | Manage products |
| POST | /api/orders | Private | Place an order |
| GET | /api/orders/myorders | Private | Logged-in user's orders |
| GET | /api/orders/:id | Private | Order detail |
| PUT | /api/orders/:id/pay | Private | Mark order paid |
| GET | /api/orders | Admin | All orders |
| PUT | /api/orders/:id/status | Admin | Update order status |
| POST | /api/payments/razorpay/order | Private | Create Razorpay order |
| POST | /api/payments/razorpay/verify | Private | Verify payment signature |

## Git & Version Control
```bash
git init
git add .
git commit -m "Initial commit: MERN e-commerce portal"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```
(A `.gitignore` is included so `node_modules` and `.env` are never committed.)
