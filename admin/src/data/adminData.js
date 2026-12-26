// Centralized demonstration data layer for RAHA DESI Admin Panel.
// Note: Values below are demonstration placeholders for UI preview and
// are structured to be swapped cleanly with MongoDB API responses.

export const DATE_RANGES = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom Range' },
]

export const DEMO_STAT_CARDS = [
  {
    id: 'revenue',
    title: 'Total Revenue',
    value: '₹1,25,000',
    growth: '+12.5%',
    tone: 'positive',
    subtitle: 'vs previous 30 days (Demo)',
    icon: 'IndianRupee',
  },
  {
    id: 'orders',
    title: 'Total Orders',
    value: '248',
    growth: '+8.2%',
    tone: 'positive',
    subtitle: 'Completed & active (Demo)',
    icon: 'ShoppingBag',
  },
  {
    id: 'customers',
    title: 'Total Customers',
    value: '186',
    growth: '+6.4%',
    tone: 'positive',
    subtitle: 'Registered buyers (Demo)',
    icon: 'Users',
  },
  {
    id: 'products',
    title: 'Total Products',
    value: '3',
    growth: null,
    tone: 'neutral',
    subtitle: 'Active catalog SKUs',
    icon: 'Package',
  },
  {
    id: 'pending',
    title: 'Pending Orders',
    value: '18',
    growth: 'Needs Action',
    tone: 'warning',
    subtitle: 'Awaiting dispatch (Demo)',
    icon: 'Clock',
  },
  {
    id: 'lowStock',
    title: 'Low Stock Products',
    value: '2',
    growth: 'Low Stock',
    tone: 'danger',
    subtitle: 'Below threshold (Demo)',
    icon: 'AlertTriangle',
  },
]

export const SALES_ANALYTICS_BY_RANGE = {
  today: [
    { label: '9 AM', revenue: 4200, orders: 9 },
    { label: '12 PM', revenue: 9800, orders: 21 },
    { label: '3 PM', revenue: 7400, orders: 16 },
    { label: '6 PM', revenue: 13200, orders: 28 },
    { label: '9 PM', revenue: 11400, orders: 24 },
  ],
  '7d': [
    { label: 'Mon', revenue: 14500, orders: 29 },
    { label: 'Tue', revenue: 16800, orders: 34 },
    { label: 'Wed', revenue: 13900, orders: 27 },
    { label: 'Thu', revenue: 19200, orders: 39 },
    { label: 'Fri', revenue: 21400, orders: 43 },
    { label: 'Sat', revenue: 23800, orders: 48 },
    { label: 'Sun', revenue: 18400, orders: 36 },
  ],
  '30d': [
    { label: 'Wk 1', revenue: 26500, orders: 52 },
    { label: 'Wk 2', revenue: 31200, orders: 61 },
    { label: 'Wk 3', revenue: 29800, orders: 59 },
    { label: 'Wk 4', revenue: 37500, orders: 76 },
  ],
  month: [
    { label: '1–5', revenue: 18400, orders: 37 },
    { label: '6–10', revenue: 22100, orders: 44 },
    { label: '11–15', revenue: 19600, orders: 39 },
    { label: '16–20', revenue: 24800, orders: 49 },
    { label: '21–25', revenue: 27300, orders: 54 },
    { label: '26–30', revenue: 12800, orders: 25 },
  ],
  custom: [
    { label: 'Phase 1', revenue: 21000, orders: 42 },
    { label: 'Phase 2', revenue: 27500, orders: 55 },
    { label: 'Phase 3', revenue: 33200, orders: 66 },
    { label: 'Phase 4', revenue: 43300, orders: 85 },
  ],
}

export const ORDER_STATUS_OVERVIEW = [
  { id: 'new', label: 'New Orders', count: 12, dotClass: 'bg-sky-500', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { id: 'processing', label: 'Processing', count: 18, dotClass: 'bg-amber-500', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'packed', label: 'Packed', count: 14, dotClass: 'bg-indigo-500', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { id: 'shipped', label: 'Shipped', count: 42, dotClass: 'bg-brand', badgeClass: 'bg-emerald-50 text-brand border-emerald-200' },
  { id: 'delivered', label: 'Delivered', count: 154, dotClass: 'bg-emerald-600', badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { id: 'cancelled', label: 'Cancelled', count: 8, dotClass: 'bg-red-500', badgeClass: 'bg-red-50 text-red-700 border-red-200' },
]

export const RECENT_ORDERS_DEMO = [
  {
    id: 'RD-2048',
    customerName: 'Ananya Verma',
    phone: '+91 98112 44210',
    city: 'Lucknow, UP',
    product: 'RAHA DESI Dry Fruits Gud (500 G)',
    quantity: 2,
    date: '26 Dec 2026',
    amount: 598,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    orderStatus: 'New Orders',
  },
  {
    id: 'RD-2047',
    customerName: 'Rohan Malhotra',
    phone: '+91 98765 11209',
    city: 'New Delhi, DL',
    product: 'RAHA DESI Raab (1 KG)',
    quantity: 3,
    date: '26 Dec 2026',
    amount: 597,
    paymentStatus: 'Paid',
    paymentMethod: 'Card',
    orderStatus: 'Processing',
  },
  {
    id: 'RD-2046',
    customerName: 'Meera Kulkarni',
    phone: '+91 99201 87412',
    city: 'Pune, MH',
    product: 'RAHA DESI Normal Gud (500 G)',
    quantity: 2,
    date: '25 Dec 2026',
    amount: 598,
    paymentStatus: 'COD Pending',
    paymentMethod: 'Cash on Delivery',
    orderStatus: 'Packed',
  },
  {
    id: 'RD-2045',
    customerName: 'Vikramaditya Singh',
    phone: '+91 94150 66218',
    city: 'Jaipur, RJ',
    product: 'RAHA DESI Dry Fruits Gud (500 G)',
    quantity: 4,
    date: '25 Dec 2026',
    amount: 1196,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    orderStatus: 'Shipped',
  },
  {
    id: 'RD-2044',
    customerName: 'Priya Deshmukh',
    phone: '+91 97654 32189',
    city: 'Indore, MP',
    product: 'RAHA DESI Raab (1 KG)',
    quantity: 1,
    date: '24 Dec 2026',
    amount: 199,
    paymentStatus: 'Paid',
    paymentMethod: 'UPI',
    orderStatus: 'Delivered',
  },
  {
    id: 'RD-2043',
    customerName: 'Karanveer Gill',
    phone: '+91 98140 55412',
    city: 'Chandigarh, PB',
    product: 'RAHA DESI Normal Gud (500 G)',
    quantity: 1,
    date: '24 Dec 2026',
    amount: 299,
    paymentStatus: 'Refunded',
    paymentMethod: 'UPI',
    orderStatus: 'Cancelled',
  },
]

export const BEST_SELLING_PRODUCTS_DEMO = [
  {
    slug: 'raha-desi-raab',
    name: 'RAHA DESI Raab',
    weight: '1 KG',
    price: 199,
    image: '/images/raab.png',
    unitsSold: 112,
    revenue: 22288,
    stockRemaining: 45,
  },
  {
    slug: 'raha-desi-normal-gud',
    name: 'RAHA DESI Normal Gud',
    weight: '500 G',
    price: 299,
    image: '/images/normal-gud.png',
    unitsSold: 84,
    revenue: 25116,
    stockRemaining: 8,
  },
  {
    slug: 'raha-desi-dry-fruits-gud',
    name: 'RAHA DESI Dry Fruits Gud',
    weight: '500 G',
    price: 299,
    image: '/images/dryfruit-gud.png',
    unitsSold: 98,
    revenue: 29302,
    stockRemaining: 5,
  },
]

export const LOW_STOCK_ALERTS_DEMO = [
  {
    slug: 'raha-desi-dry-fruits-gud',
    name: 'RAHA DESI Dry Fruits Gud (500 G)',
    currentStock: 5,
    threshold: 15,
    severity: 'critical',
    warning: 'Critical: Only 5 jars left before stockout',
  },
  {
    slug: 'raha-desi-normal-gud',
    name: 'RAHA DESI Normal Gud (500 G)',
    currentStock: 8,
    threshold: 15,
    severity: 'warning',
    warning: 'Low inventory: Restock recommended soon',
  },
]

export const ADMIN_NOTIFICATIONS_DEMO = [
  { id: 'n1', title: 'New Order #RD-2048 received', time: '4 mins ago', type: 'order' },
  { id: 'n2', title: 'Low stock warning: Dry Fruits Gud (5 left)', time: '22 mins ago', type: 'alert' },
  { id: 'n3', title: 'Payment settled: ₹1,196 via UPI', time: '1 hr ago', type: 'payment' },
]

export const QUICK_ACTIONS = [
  { label: 'Add New Product', to: '/admin/products?action=new', tone: 'gold' },
  { label: 'Manage Orders', to: '/admin/orders', tone: 'green' },
  { label: 'Add Coupon', to: '/admin/coupons', tone: 'outline' },
  { label: 'Edit Homepage Slider', to: '/admin/website-content/hero-slider', tone: 'outline' },
  { label: 'View Reports', to: '/admin/reports', tone: 'outline' },
]

export const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`
