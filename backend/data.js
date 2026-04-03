const SUPPLIERS = [
  { id: 1, name: "Mehta Traders", category: "Grains & Pulses", syncType: "API", lastSynced: "2 min ago", status: "live" },
  { id: 2, name: "Sharma Wholesale", category: "Dairy & Beverages", syncType: "CSV", lastSynced: "18 min ago", status: "live" },
  { id: 3, name: "Krishna Distributors", category: "Packaged Foods", syncType: "Manual", lastSynced: "2 hrs ago", status: "stale" },
  { id: 4, name: "Patel Cold Storage", category: "Frozen & Fresh", syncType: "API", lastSynced: "5 min ago", status: "live" },
];

const INITIAL_SKUS = [
  { id: 1, supplierId: 1, name: "Basmati Rice 5kg", unit: "bags", qty: 420, threshold: 100, status: "in", price: 285, category: "Grains" },
  { id: 2, supplierId: 1, name: "Toor Dal 1kg", unit: "pkts", qty: 68, threshold: 80, status: "low", price: 145, category: "Pulses" },
  { id: 3, supplierId: 1, name: "Wheat Flour 10kg", unit: "bags", qty: 0, threshold: 50, status: "out", price: 340, category: "Grains" },
  { id: 4, supplierId: 2, name: "Full Cream Milk 1L", unit: "ltrs", qty: 230, threshold: 60, status: "in", price: 62, category: "Dairy" },
  { id: 5, supplierId: 2, name: "Butter 500g", unit: "pkts", qty: 42, threshold: 50, status: "low", price: 265, category: "Dairy" },
  { id: 6, supplierId: 2, name: "Mango Juice 1L", unit: "btls", qty: 180, threshold: 40, status: "in", price: 88, category: "Beverage" },
  { id: 7, supplierId: 3, name: "Maggi Noodles 12pk", unit: "cases", qty: 0, threshold: 20, status: "out", price: 192, category: "Packaged" },
  { id: 8, supplierId: 3, name: "Biscuits Assorted 1kg", unit: "boxes", qty: 95, threshold: 30, status: "in", price: 210, category: "Packaged" },
  { id: 9, supplierId: 4, name: "Frozen Peas 500g", unit: "pkts", qty: 55, threshold: 40, status: "in", price: 75, category: "Frozen" },
  { id: 10, supplierId: 4, name: "Ice Cream 2L", unit: "tubs", qty: 12, threshold: 20, status: "low", price: 320, category: "Frozen" },
];

const ALERTS = [
  { id: 1, skuId: 2, msg: "Toor Dal 1kg is below threshold (68/80)", time: "3 min ago", type: "low" },
  { id: 2, skuId: 3, msg: "Wheat Flour 10kg is out of stock", time: "1 hr ago", type: "out" },
  { id: 3, skuId: 7, msg: "Maggi Noodles 12pk is out of stock", time: "2 hrs ago", type: "out" },
  { id: 4, skuId: 5, msg: "Butter 500g approaching threshold (42/50)", time: "18 min ago", type: "low" },
  { id: 5, skuId: 10, msg: "Ice Cream 2L below threshold (12/20)", time: "5 min ago", type: "low" },
];

module.exports = { SUPPLIERS, INITIAL_SKUS, ALERTS };
