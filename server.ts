import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { Server } from "socket.io";
import { createServer } from "http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({ storage: storage });

// In-memory data storage
let categories = [
  { id: 1, category_name: "Fashion", slug: "fashion", status: "active", image: "https://picsum.photos/seed/fashion/200" },
  { id: 2, category_name: "Gadgets", slug: "gadgets", status: "active", image: "https://picsum.photos/seed/gadgets/200" },
  { id: 3, category_name: "Home Decor", slug: "home-decor", status: "active", image: "https://picsum.photos/seed/home/200" },
  { id: 4, category_name: "Accessories", slug: "accessories", status: "active", image: "https://picsum.photos/seed/acc/200" }
];

let products = [
  {
    id: 1,
    item_name: "Premium Woolen Sweater",
    sku: "SW-001",
    category: "1", // Fashion ID
    category_name: "Fashion",
    price: 1250,
    cutprice: 1500,
    cost_price: 800,
    quantity: 45,
    min_stock_level: 5,
    discount_percentage: 15,
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1972&auto=format&fit=crop",
    star: 5,
    status: "published",
    unit: "Pieces (pc)",
    short_description: "Comfortable and stylish woolen sweater for winter."
  },
  {
    id: 2,
    item_name: "Wireless Headphones",
    sku: "HD-002",
    category: "2", // Gadgets ID
    category_name: "Gadgets",
    price: 4500,
    cutprice: 5500,
    cost_price: 3200,
    quantity: 12,
    min_stock_level: 5,
    discount_percentage: 18,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop",
    star: 4,
    status: "published",
    unit: "Pieces (pc)",
    short_description: "High-fidelity wireless headphones with long battery life."
  },
  {
    id: 3,
    item_name: "Minimalist Desk Lamp",
    sku: "DL-003",
    category: "3",
    category_name: "Home Decor",
    price: 2500,
    cutprice: 3000,
    cost_price: 1500,
    quantity: 20,
    min_stock_level: 5,
    discount_percentage: 16,
    image: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?q=80&w=1974&auto=format&fit=crop",
    star: 5,
    status: "published",
    unit: "Pieces (pc)",
    short_description: "Elegant desk lamp with adjustable brightness."
  },
  {
    id: 4,
    item_name: "Leather Messenger Bag",
    sku: "BG-004",
    category: "4",
    category_name: "Accessories",
    price: 5500,
    cutprice: 7000,
    cost_price: 3500,
    quantity: 8,
    min_stock_level: 3,
    discount_percentage: 21,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=2069&auto=format&fit=crop",
    star: 5,
    status: "published",
    unit: "Pieces (pc)",
    short_description: "Handcrafted genuine leather bag for professionals."
  },
  {
    id: 5,
    item_name: "Mechanical Keyboard",
    sku: "KB-005",
    category: "2",
    category_name: "Gadgets",
    price: 8500,
    cutprice: 10000,
    cost_price: 5000,
    quantity: 15,
    min_stock_level: 5,
    discount_percentage: 15,
    image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?q=80&w=2070&auto=format&fit=crop",
    star: 4,
    status: "published",
    unit: "Pieces (pc)",
    short_description: "Tactile mechanical keyboard with RGB lighting."
  }
];

let chatMessages = [
  { id: 1, user_id: 1, message: "Hello, I need help with my order.", sender: "user", created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 2, user_id: 1, message: "Sure, what is your order ID?", sender: "support", created_at: new Date(Date.now() - 3500000).toISOString() },
];

let customers = [
  {
    id: 1,
    name: "Nowshat Jahan",
    email: "jahannowrin60@gmail.com",
    joined_at: "2024-01-15T10:30:00Z",
    total_orders: 12,
    ltv: 15400,
    status: "active"
  },
  {
    id: 2,
    name: "Ariful Islam",
    email: "arif@example.com",
    joined_at: "2024-02-20T14:45:00Z",
    total_orders: 5,
    ltv: 4500,
    status: "active"
  },
  {
    id: 3,
    name: "Sumi Akter",
    email: "sumi@example.com",
    joined_at: "2024-03-05T09:15:00Z",
    total_orders: 8,
    ltv: 8200,
    status: "active"
  }
];

let coupons = [
  { id: 1, code: "WELCOME10", discount: 10, type: "percentage", status: "active", expiry: "2026-12-31" },
  { id: 2, code: "SAVE50", discount: 50, type: "fixed", status: "active", expiry: "2026-12-31" }
];

let notifications = [
  { id: 1, title: "New Order", message: "Order #1001 placed by Nowshat Jahan", type: "order", read: false, created_at: new Date().toISOString() },
  { id: 2, title: "Low Stock", message: "Wireless Headphones is low on stock (12 left)", type: "stock", read: false, created_at: new Date().toISOString() }
];

let orders = [
  {
    id: 1001,
    user_name: "John Doe",
    email: "jahannowrin60@gmail.com",
    total_amount: 4500,
    status: "delivered",
    payment_method: "bKash",
    payment_status: "paid",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    address: "Chattogram, Bangladesh",
    city: "Chattogram",
    phone: "01700000000",
    items: [{ id: 2, name: "Wireless Headphones", price: 4500, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop" }],
    tracking_number: "NM-TRK-123456",
    courier: "Pathao"
  },
  {
    id: 1002,
    user_name: "John Doe",
    email: "jahannowrin60@gmail.com",
    total_amount: 2500,
    status: "pending",
    payment_method: "COD",
    payment_status: "unpaid",
    created_at: new Date().toISOString(),
    address: "Chattogram, Bangladesh",
    city: "Chattogram",
    phone: "01700000000",
    items: [{ id: 3, name: "Minimalist Desk Lamp", price: 2500, quantity: 1, image: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?q=80&w=1974&auto=format&fit=crop" }],
    tracking_number: "NM-TRK-789012",
    courier: "RedX"
  },
  {
    id: 1003,
    user_name: "John Doe",
    email: "jahannowrin60@gmail.com",
    total_amount: 5500,
    status: "cancelled",
    payment_method: "Card",
    payment_status: "refunded",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    address: "Chattogram, Bangladesh",
    city: "Chattogram",
    phone: "01700000000",
    items: [{ id: 4, name: "Leather Messenger Bag", price: 5500, quantity: 1, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=2069&auto=format&fit=crop" }],
    tracking_number: "NM-TRK-345678",
    courier: "Steadfast"
  }
];

let settings = {
  site_name: "Nasirah Mart",
  site_logo: "https://i.ibb.co/v66m9hC/nasirahmart-logo.png",
  contact_email: "support@nasirahmart.com",
  contact_phone: "+880 1234 567 890",
  address: "Chattogram, Bangladesh",
  currency: "TK",
  tax_rate: 5,
  shipping_fee: 50,
  maintenance_mode: false,
  social_links: {
    facebook: "https://facebook.com/nasirahmart",
    instagram: "https://instagram.com/nasirahmart",
    twitter: "https://twitter.com/nasirahmart"
  }
};

let users = [
  { id: 1, name: 'Admin User', email: 'admin@nasirahmart.com', role: 'admin', status: 'active', joined_at: '2026-01-01' },
  { id: 2, name: 'Staff One', email: 'staff1@nasirahmart.com', role: 'staff', status: 'active', joined_at: '2026-02-15' },
  { id: 3, name: 'Staff Two', email: 'staff2@nasirahmart.com', role: 'staff', status: 'inactive', joined_at: '2026-03-10' },
];

let accounts = [
  { id: 1, code: '1000', name: 'Cash in Hand', type: 'Asset', balance: 25000 },
  { id: 2, code: '1010', name: 'Bank Account', type: 'Asset', balance: 150000 },
  { id: 3, code: '1200', name: 'Accounts Receivable', type: 'Asset', balance: 45200 },
  { id: 4, code: '2000', name: 'Accounts Payable', type: 'Liability', balance: 12500 },
  { id: 5, code: '3000', name: "Owner's Equity", type: 'Equity', balance: 396350 },
  { id: 6, code: '4000', name: 'Sales Revenue', type: 'Revenue', balance: 450200 },
  { id: 7, code: '5000', name: 'Cost of Goods Sold', type: 'Expense', balance: 285400 },
  { id: 8, code: '5100', name: 'Salaries Expense', type: 'Expense', balance: 45000 },
];

let expenses = [
  { id: 1, expense_date: '2026-04-01', category: 'Rent', description: 'Office Rent - April', account_name: 'Bank Account', amount: 8000 },
  { id: 2, expense_date: '2026-04-02', category: 'Marketing', description: 'Facebook Ads', account_name: 'Bank Account', amount: 5000 },
  { id: 3, expense_date: '2026-04-03', category: 'Utilities', description: 'Electricity Bill', account_name: 'Cash in Hand', amount: 1200 },
  { id: 4, expense_date: '2026-04-05', category: 'Salaries', description: 'Staff Salaries', account_name: 'Bank Account', amount: 45000 },
];

let journalEntries = [
  { id: 1, date: '2026-04-01', reference: 'JV-001', description: 'Initial Capital Injection', amount: 500000, status: 'Posted' },
  { id: 2, date: '2026-04-02', reference: 'JV-002', description: 'Office Rent Payment', amount: 15000, status: 'Posted' },
  { id: 3, date: '2026-04-05', reference: 'JV-003', description: 'Inventory Purchase', amount: 120000, status: 'Pending' },
  { id: 4, date: '2026-04-07', reference: 'JV-004', description: 'Utility Bill Payment', amount: 3500, status: 'Posted' },
];

let deals = [
  { id: 1, item_name: "Smart Watch Series 7", price: 15000, cutprice: 25000, discount: 40, quantity: 50, remaining: 12, end_time: new Date(Date.now() + 86400000).toISOString(), image: "https://picsum.photos/seed/watch/400" },
  { id: 2, item_name: "Ultra Slim Laptop", price: 45000, cutprice: 65000, discount: 30, quantity: 20, remaining: 5, end_time: new Date(Date.now() + 172800000).toISOString(), image: "https://picsum.photos/seed/laptop/400" },
  { id: 3, item_name: "Noise Cancelling Earbuds", price: 8000, cutprice: 12000, discount: 33, quantity: 100, remaining: 45, end_time: new Date(Date.now() + 43200000).toISOString(), image: "https://picsum.photos/seed/earbuds/400" },
];

let services = [
  { id: 1, title: "Professional Installation", description: "Expert installation for all your home appliances and electronics.", price: 500, icon: "Wrench" },
  { id: 2, title: "Extended Warranty", description: "Protect your purchase with our 2-year extended warranty plan.", price: 1200, icon: "ShieldCheck" },
  { id: 3, title: "Device Repair", description: "Quick and reliable repair services for smartphones and laptops.", price: 1500, icon: "Hammer" },
];

let faqs = [
  { id: 1, question: "How do I track my order?", answer: "You can track your order by visiting the 'Orders' section in your account profile or using the tracking number sent to your email." },
  { id: 2, question: "What is your return policy?", answer: "We offer a 7-day easy return policy for most products. Items must be in original packaging and unused." },
  { id: 3, question: "How can I apply for a refund?", answer: "Go to your order history, select the order you want to return, and click on the 'Request Refund' button." },
];

let sellerApplications = [];
let serviceBookings = [];
let giftCardPurchases = [];

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static('public/uploads'));

  // Mock API Routes
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    // Mock successful login with roles
    const role = email.includes('admin') ? 'admin' : (email.includes('staff') ? 'staff' : 'user');
    res.json({
      message: "Successful login.",
      jwt: "mock-jwt-token",
      user: {
        id: 1,
        firstName: "John",
        lastName: "Doe",
        email,
        role: role
      }
    });
  });

  app.post("/api/register", (req, res) => {
    res.status(201).json({ message: "User was created." });
  });

  app.post("/api/create_order", (req, res) => {
    const { userId, email, items, shippingDetails, total, couponCode } = req.body;
    const orderId = Math.floor(Math.random() * 10000);
    
    const newOrder = {
      id: orderId,
      user_name: shippingDetails.name || "Customer",
      email: email || "jahannowrin60@gmail.com",
      total_amount: total,
      status: "pending",
      payment_method: "COD",
      payment_status: "unpaid",
      created_at: new Date().toISOString(),
      address: shippingDetails.address,
      city: shippingDetails.city,
      phone: shippingDetails.phone,
      items: items,
      tracking_number: `NM-TRK-${Math.floor(Math.random() * 1000000)}`,
      courier: "Pending"
    };

    orders.push(newOrder);

    // Auto Notification
    const notification = {
      id: notifications.length + 1,
      title: "New Order",
      message: `Order #${orderId} placed by ${shippingDetails.name}`,
      type: "order",
      read: false,
      created_at: new Date().toISOString()
    };
    notifications.push(notification);
    io.emit("notification", notification);
    io.emit("order_update", newOrder);

    // Auto Invoice Generation (Mock)
    res.status(201).json({
      message: "Order created successfully.",
      orderId: orderId,
      invoiceUrl: `/api/orders/invoice/${orderId}`
    });
  });

  app.get("/api/orders/invoice/:id", (req, res) => {
    const order = orders.find(o => o.id === Number(req.params.id));
    if (!order) return res.status(404).send("Order not found");
    res.send(`<h1>Invoice for Order #${order.id}</h1><p>Customer: ${order.user_name}</p><p>Total: TK ${order.total_amount}</p>`);
  });

  app.get("/api/products", (req, res) => {
    res.json(products);
  });

  app.get("/api/get_summery.php", (req, res) => {
    const total_sales = orders.reduce((acc, o) => acc + o.total_amount, 0);
    const total_orders = orders.length;
    const total_customers = customers.length;
    const inventory_value = products.reduce((acc, p) => acc + (p.price * p.quantity), 0);
    const low_stock_count = products.filter(p => p.quantity <= p.min_stock_level).length;

    res.json({
      total_sales,
      total_orders,
      total_customers,
      inventory_value,
      low_stock_count,
      sales_trend: [
        { month: 'Jan', sales: 12000 },
        { month: 'Feb', sales: 15000 },
        { month: 'Mar', sales: 18000 },
        { month: 'Apr', sales: 22000 },
        { month: 'May', sales: 28000 },
        { month: 'Jun', sales: total_sales }
      ]
    });
  });

  app.get("/api/sync_cart_orders.php", (req, res) => {
    const userId = Number(req.query.user_id);
    const userOrders = orders.filter(o => o.email === "jahannowrin60@gmail.com"); // Mocking for current user
    const latestOrder = userOrders.length > 0 ? userOrders[userOrders.length - 1] : null;
    
    res.json({
      cartCount: 0, // Cart is managed on client side for now
      latestOrder: latestOrder ? {
        id: latestOrder.id,
        status: latestOrder.status.charAt(0).toUpperCase() + latestOrder.status.slice(1),
        date: latestOrder.created_at
      } : null
    });
  });

  app.get("/api/orders/get_orders.php", (req, res) => {
    res.json(orders);
  });

  app.post("/api/orders/update_status.php", (req, res) => {
    const { id, status, courier, tracking_number } = req.body;
    const index = orders.findIndex(o => o.id === Number(id));
    if (index !== -1) {
      orders[index] = { ...orders[index], status, courier, tracking_number };
      io.emit("order_update", orders[index]);
      res.json({ message: "Order updated successfully", order: orders[index] });
    } else {
      res.status(404).json({ message: "Order not found" });
    }
  });

  app.get("/api/coupons/get_coupons.php", (req, res) => {
    res.json(coupons);
  });

  app.post("/api/coupons/add_coupon.php", (req, res) => {
    const newCoupon = {
      ...req.body,
      id: coupons.length + 1,
      status: "active"
    };
    coupons.push(newCoupon);
    res.status(201).json({ message: "Coupon created", coupon: newCoupon });
  });

  app.post("/api/coupons/apply.php", (req, res) => {
    const { code } = req.body;
    const coupon = coupons.find(c => c.code === code && c.status === "active");
    if (coupon) {
      res.json({ message: "Coupon applied", coupon });
    } else {
      res.status(400).json({ message: "Invalid or expired coupon" });
    }
  });

  app.get("/api/users/get_users.php", (req, res) => {
    res.json(users);
  });

  app.get("/api/notifications/get_notifications.php", (req, res) => {
    res.json(notifications);
  });

  app.post("/api/notifications/mark_read.php", (req, res) => {
    notifications.forEach(n => n.read = true);
    res.json({ message: "Notifications marked as read" });
  });

  app.get("/api/reports/sales_report.php", (req, res) => {
    res.json({
      total_revenue: orders.reduce((acc, o) => acc + o.total_amount, 0),
      total_orders: orders.length,
      average_order_value: orders.length > 0 ? orders.reduce((acc, o) => acc + o.total_amount, 0) / orders.length : 0,
      top_products: products.slice(0, 3).map(p => ({ name: p.item_name, sales: Math.floor(Math.random() * 100) }))
    });
  });

  app.get("/api/categories/get_categories.php", (req, res) => {
    res.json(categories);
  });

  app.get("/api/products/get_products.php", (req, res) => {
    res.json(products);
  });

  app.get("/api/products/get_product.php", (req, res) => {
    const id = Number(req.query.id);
    const product = products.find(p => p.id === id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  });

  app.post("/api/products/add_product.php", upload.single('image'), (req, res) => {
    const newProduct = {
      ...req.body,
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      price: Number(req.body.price),
      cutprice: Number(req.body.cutprice || 0),
      cost_price: Number(req.body.cost_price || 0),
      quantity: Number(req.body.quantity),
      min_stock_level: Number(req.body.min_stock_level || 5),
      star: Number(req.body.star || 5),
      discount_percentage: Number(req.body.discount_percentage || 0),
      image: req.file ? `/uploads/${req.file.filename}` : "https://picsum.photos/seed/prod/200"
    };
    
    // Find category name
    const cat = categories.find(c => c.id.toString() === newProduct.category.toString());
    newProduct.category_name = cat ? cat.category_name : 'Uncategorized';
    
    products.push(newProduct);
    res.status(201).json({ message: "Product added successfully", product: newProduct });
  });

  app.post("/api/products/update_product.php", upload.single('image'), (req, res) => {
    const index = products.findIndex(p => p.id === Number(req.body.id));
    if (index !== -1) {
      const updatedProduct = {
        ...products[index],
        ...req.body,
        id: Number(req.body.id),
        price: Number(req.body.price),
        cutprice: Number(req.body.cutprice || 0),
        cost_price: Number(req.body.cost_price || 0),
        quantity: Number(req.body.quantity),
        min_stock_level: Number(req.body.min_stock_level || 5),
        star: Number(req.body.star || 5),
        discount_percentage: Number(req.body.discount_percentage || 0)
      };
      
      if (req.file) {
        updatedProduct.image = `/uploads/${req.file.filename}`;
      }
      
      const cat = categories.find(c => c.id.toString() === updatedProduct.category.toString());
      updatedProduct.category_name = cat ? cat.category_name : 'Uncategorized';
      
      products[index] = updatedProduct;
      res.json({ message: "Product updated successfully", product: updatedProduct });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  });

  app.post("/api/products/delete_product.php", (req, res) => {
    products = products.filter(p => p.id !== Number(req.body.id));
    res.json({ message: "Product deleted successfully" });
  });

  app.post("/api/categories/add_category.php", upload.single('image'), (req, res) => {
    const newCategory = {
      ...req.body,
      id: categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1,
      slug: req.body.category_name.toLowerCase().replace(/\s+/g, '-'),
      image: req.file ? `/uploads/${req.file.filename}` : "https://picsum.photos/seed/cat/200"
    };
    categories.push(newCategory);
    res.status(201).json({ message: "Category added successfully", category: newCategory });
  });

  app.post("/api/categories/update_category.php", upload.single('image'), (req, res) => {
    const index = categories.findIndex(c => c.id === Number(req.body.id));
    if (index !== -1) {
      const updatedCategory = {
        ...categories[index],
        ...req.body,
        id: Number(req.body.id),
        slug: req.body.category_name.toLowerCase().replace(/\s+/g, '-')
      };
      
      if (req.file) {
        updatedCategory.image = `/uploads/${req.file.filename}`;
      }
      
      categories[index] = updatedCategory;
      
      // Update category names in products too
      products.forEach(p => {
        if (p.category.toString() === req.body.id.toString()) {
          p.category_name = req.body.category_name;
        }
      });
      
      res.json({ message: "Category updated successfully", category: categories[index] });
    } else {
      res.status(404).json({ message: "Category not found" });
    }
  });

  app.post("/api/categories/delete_category.php", (req, res) => {
    categories = categories.filter(c => c.id !== Number(req.body.id));
    res.json({ message: "Category deleted successfully" });
  });

  app.get("/api/inventory/get_inventory.php", (req, res) => {
    res.json(products);
  });

  app.get("/api/customers/get_customers.php", (req, res) => {
    res.json(customers);
  });

  app.get("/api/settings/get_settings.php", (req, res) => {
    res.json(settings);
  });

  app.get("/api/finance/get_accounts.php", (req, res) => {
    res.json(accounts);
  });

  app.get("/api/finance/get_expenses.php", (req, res) => {
    res.json(expenses);
  });

  app.get("/api/finance/get_journal_entries.php", (req, res) => {
    res.json(journalEntries);
  });

  // New Advanced E-commerce Endpoints
  app.get("/api/deals/get_deals.php", (req, res) => {
    res.json(deals);
  });

  app.get("/api/services/get_services.php", (req, res) => {
    res.json(services);
  });

  app.get("/api/support/get_faqs.php", (req, res) => {
    res.json(faqs);
  });

  app.post("/api/sell/apply.php", upload.single('id_proof'), (req, res) => {
    const application = {
      ...req.body,
      id: sellerApplications.length + 1,
      id_proof: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    sellerApplications.push(application);
    res.status(201).json({ message: "Application submitted successfully", application });
  });

  app.post("/api/services/book.php", (req, res) => {
    const booking = {
      ...req.body,
      id: serviceBookings.length + 1,
      status: 'confirmed',
      created_at: new Date().toISOString()
    };
    serviceBookings.push(booking);
    res.status(201).json({ message: "Service booked successfully", booking });
  });

  app.post("/api/giftcards/purchase.php", (req, res) => {
    const purchase = {
      ...req.body,
      id: giftCardPurchases.length + 1,
      created_at: new Date().toISOString()
    };
    giftCardPurchases.push(purchase);
    res.status(201).json({ message: "Gift card purchased successfully", purchase });
  });

  app.post("/api/settings/update_settings.php", (req, res) => {
    settings = { ...settings, ...req.body };
    res.json({ message: "Settings updated successfully", settings });
  });

  app.post("/api/settings/update_password.php", (req, res) => {
    res.json({ message: "Password updated successfully" });
  });

  app.post("/api/settings/update_profile.php", (req, res) => {
    res.json({ message: "Profile updated successfully" });
  });

  app.get("/api/support/api_chat_fetch.php", (req, res) => {
    const userId = req.query.user_id;
    if (userId) {
      res.json(chatMessages.filter(m => m.user_id === Number(userId)));
    } else {
      res.json(chatMessages);
    }
  });

  app.post("/api/support/api_chat_save.php", (req, res) => {
    const { user_id, message, sender } = req.body;
    const newMessage = {
      id: chatMessages.length + 1,
      user_id: Number(user_id),
      message,
      sender,
      created_at: new Date().toISOString()
    };
    chatMessages.push(newMessage);
    res.status(201).json({ status: 'success', message: 'Message saved' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    
    socket.on("chat_message", (msg) => {
      io.emit("chat_message", msg);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });
}

startServer();
