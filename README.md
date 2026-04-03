<<<<<<< HEAD
# stocksync
=======
# StockSync - B2B Inventory Visibility Dashboard

A real-time inventory management dashboard for tracking stock levels across multiple suppliers with live WebSocket updates.

## Features

- 📊 **Real-time Dashboard** - Monitor stock levels, low stock alerts, and out-of-stock items
- 🔔 **Live Updates** - WebSocket-based real-time inventory changes every 5 seconds
- 🏪 **Supplier Management** - Track multiple suppliers with sync status
- 🛒 **Order Management** - Quick reorder functionality for low stock items
- 📱 **Responsive UI** - Modern, dark-themed interface with smooth animations

## Tech Stack

### Frontend
- React 19
- Vite 8
- Tailwind CSS 4
- Socket.io Client
- Lucide React Icons

### Backend
- Node.js
- Express 5
- Socket.io
- CORS

## Project Structure

```
supp/
├── backend/
│   ├── server.js          # Express server with WebSocket
│   ├── data.js            # Mock data (SKUs, suppliers, alerts)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Dashboard, Suppliers, Orders pages
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Install backend dependencies**
```bash
cd backend
npm install
```

2. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Running the Application

**Important:** Start the backend first, then the frontend.

1. **Start Backend Server** (Port 3001)
```bash
cd backend
npm start
```

2. **Start Frontend Development Server** (Port 5173)
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`

## API Endpoints

- `GET /api/skus` - Get all SKUs
- `GET /api/suppliers` - Get all suppliers
- `GET /api/alerts` - Get all alerts
- `DELETE /api/alerts/:id` - Dismiss an alert

## WebSocket Events

- `sku-update` - Emitted every 5 seconds with random SKU quantity changes

## Available Scripts

### Backend
- `npm start` - Start the backend server

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Default Data

The app comes pre-loaded with:
- 10 SKUs across 4 suppliers
- 4 suppliers (Grains, Dairy, Packaged Foods, Frozen)
- 5 initial stock alerts

## UI Components

- **Sidebar** - Navigation with live WebSocket indicator
- **Topbar** - Search, filters, and alert notifications
- **StatCards** - Summary statistics (Total, In Stock, Low, Out)
- **SkuRow** - Individual product rows with stock bars
- **AlertItem** - Alert notification items
- **Suppliers** - Supplier cards with metrics
- **Orders** - Order history display

## Color Scheme

- Dark theme (#0d1117 background)
- Status colors:
  - In Stock: Emerald green (#34d399)
  - Low Stock: Amber yellow (#fbbf24)
  - Out of Stock: Red (#f87171)

## License

ISC
>>>>>>> 0c32bd7 (Stocksync initial)
