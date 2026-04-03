const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { SUPPLIERS, INITIAL_SKUS, ALERTS } = require('./data');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let skus = [...INITIAL_SKUS];
let alerts = [...ALERTS];

app.get('/api/suppliers', (req, res) => {
  res.json(SUPPLIERS);
});

app.get('/api/skus', (req, res) => {
  res.json(skus);
});

app.get('/api/alerts', (req, res) => {
  res.json(alerts);
});

app.delete('/api/alerts/:id', (req, res) => {
  const id = parseInt(req.params.id);
  alerts = alerts.filter(a => a.id !== id);
  res.json({ success: true });
});

io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Simulate live updates
setInterval(() => {
  if (skus.length === 0) return;
  
  const idx = Math.floor(Math.random() * skus.length);
  const delta = Math.floor(Math.random() * 30) - 10;
  
  const sku = { ...skus[idx] };
  sku.qty = Math.max(0, sku.qty + delta);
  sku.status = sku.qty === 0 ? "out" : sku.qty < sku.threshold ? "low" : "in";
  
  skus[idx] = sku;
  
  const payload = {
    idx,
    sku,
    update: { name: sku.name, delta, qty: sku.qty }
  };
  
  io.emit('sku-update', payload);
}, 5000);

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
