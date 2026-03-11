export const SEED_PRODUCTS = [
  { id:1, name:"Running Shoes Pro",  category:"Footwear",    price:1799, stock:45,  minStock:10, emoji:"👟", sku:"SH001", gst:12 },
  { id:2, name:"Cotton T-Shirt",     category:"Clothing",    price:599,  stock:120, minStock:20, emoji:"👕", sku:"TS002", gst:5  },
  { id:3, name:"Leather Wallet",     category:"Accessories", price:899,  stock:8,   minStock:15, emoji:"👛", sku:"WL003", gst:18 },
  { id:4, name:"Sports Bag",         category:"Accessories", price:1299, stock:32,  minStock:10, emoji:"🎒", sku:"BG004", gst:12 },
  { id:5, name:"Denim Jeans",        category:"Clothing",    price:1499, stock:55,  minStock:15, emoji:"👖", sku:"JN005", gst:12 },
  { id:6, name:"Sunglasses",         category:"Accessories", price:749,  stock:3,   minStock:10, emoji:"🕶️", sku:"SG006", gst:18 },
  { id:7, name:"Formal Shirt",       category:"Clothing",    price:999,  stock:28,  minStock:10, emoji:"👔", sku:"FS007", gst:5  },
  { id:8, name:"Canvas Sneakers",    category:"Footwear",    price:1199, stock:67,  minStock:20, emoji:"👟", sku:"CN008", gst:12 },
];

export const SEED_CUSTOMERS = [
  { id:1, name:"Rahul Sharma",  phone:"+91 98765 43210", email:"rahul@email.com",  address:"12 MG Road, Pune",        totalSpent:12450, orders:8,  lastPurchase:"2024-12-28", tags:["VIP","Regular"],   preferences:["Footwear","Clothing"] },
  { id:2, name:"Priya Patel",   phone:"+91 87654 32109", email:"priya@email.com",  address:"45 FC Road, Pune",        totalSpent:8900,  orders:5,  lastPurchase:"2024-12-25", tags:["Regular"],          preferences:["Accessories"] },
  { id:3, name:"Amit Kumar",    phone:"+91 76543 21098", email:"amit@email.com",   address:"78 Baner Rd, Pune",       totalSpent:3200,  orders:2,  lastPurchase:"2024-12-20", tags:["New"],              preferences:["Clothing"] },
  { id:4, name:"Sneha Joshi",   phone:"+91 65432 10987", email:"sneha@email.com",  address:"23 Koregaon Pk, Pune",    totalSpent:22100, orders:15, lastPurchase:"2024-12-30", tags:["VIP","Premium"],    preferences:["All"] },
  { id:5, name:"Vikram Singh",  phone:"+91 54321 09876", email:"vikram@email.com", address:"56 Kothrud, Pune",        totalSpent:5600,  orders:4,  lastPurchase:"2024-12-22", tags:["Regular"],          preferences:["Footwear"] },
];

export const SEED_BILLS = [
  { id:"INV-2024-001", customerId:1, customerName:"Rahul Sharma", phone:"+91 98765 43210", date:"2024-12-28", items:[{product:"Running Shoes Pro",qty:1,price:1799,gst:12}],                                            discount:5,  paymentMode:"UPI",  status:"Paid" },
  { id:"INV-2024-002", customerId:4, customerName:"Sneha Joshi",  phone:"+91 65432 10987", date:"2024-12-30", items:[{product:"Denim Jeans",qty:2,price:1499,gst:12},{product:"Cotton T-Shirt",qty:3,price:599,gst:5}], discount:10, paymentMode:"Card", status:"Paid" },
  { id:"INV-2024-003", customerId:2, customerName:"Priya Patel",  phone:"+91 87654 32109", date:"2024-12-25", items:[{product:"Leather Wallet",qty:1,price:899,gst:18}],                                                discount:0,  paymentMode:"Cash", status:"Paid" },
  { id:"INV-2024-004", customerId:3, customerName:"Amit Kumar",   phone:"+91 76543 21098", date:"2024-12-20", items:[{product:"Sports Bag",qty:1,price:1299,gst:12},{product:"Cotton T-Shirt",qty:1,price:599,gst:5}],  discount:0,  paymentMode:"UPI",  status:"Paid" },
];

export const SEED_CHATS = [
  {
    id:1, customerId:1, customerName:"Rahul Sharma", phone:"+91 98765 43210",
    lastMsg:"Thank you! I'll visit the store", lastTime:"10:32 AM", unread:0, status:"resolved",
    messages:[
      { role:"user", text:"Hi, do you have running shoes under ₹2000?",  time:"10:25 AM" },
      { role:"ai",   text:"Hello Rahul! 👋 Yes, we have great options!\n\n🔥 Running Shoes Pro — ₹1,799\n- Lightweight & breathable\n- Sizes 7–11 available\n\nShall I check your size?", time:"10:25 AM" },
      { role:"user", text:"Yes please check size 9",                      time:"10:28 AM" },
      { role:"ai",   text:"Great news! Size 9 is available ✅\n\nWould you like to:\n1. Reserve for store pickup\n2. Home delivery\n\nWe're open 10AM–8PM, MG Road, Pune.", time:"10:28 AM" },
      { role:"user", text:"Thank you! I'll visit the store",               time:"10:32 AM" },
      { role:"ai",   text:"Perfect! We'll keep it ready for you 😊 See you soon!", time:"10:32 AM" },
    ]
  },
  {
    id:2, customerId:4, customerName:"Sneha Joshi", phone:"+91 65432 10987",
    lastMsg:"Show me denim options", lastTime:"09:15 AM", unread:2, status:"pending",
    messages:[
      { role:"user", text:"Hey, what's today's offer?",   time:"09:10 AM" },
      { role:"ai",   text:"Hi Sneha! 🌟 Today's exclusive offers:\n\n🏷️ Flat 15% OFF on all Clothing\n🏷️ Buy 2 Get 1 FREE on Accessories\n\nAs a Premium member you also get 5% loyalty bonus!\n\nWant me to show specific items?", time:"09:10 AM" },
      { role:"user", text:"Show me denim options",         time:"09:15 AM" },
    ]
  },
  {
    id:3, customerId:5, customerName:"Vikram Singh", phone:"+91 54321 09876",
    lastMsg:"Where is my order?", lastTime:"Yesterday", unread:1, status:"escalated",
    messages:[
      { role:"user", text:"Where is my order? It's been 3 days!", time:"Yesterday" },
      { role:"ai",   text:"Hi Vikram, so sorry for the wait! 🙏\n\nYour order #ORD-789 was dispatched Dec 27 and should arrive today. I'm escalating to our team for priority resolution.", time:"Yesterday" },
    ]
  },
];

export const MONTHLY_SALES = [
  { month:"Jul", revenue:48000, orders:32, profit:14400 },
  { month:"Aug", revenue:52000, orders:38, profit:16640 },
  { month:"Sep", revenue:61000, orders:44, profit:19520 },
  { month:"Oct", revenue:55000, orders:40, profit:17600 },
  { month:"Nov", revenue:78000, orders:56, profit:24960 },
  { month:"Dec", revenue:94500, orders:72, profit:30240 },
];

export const DAILY_SALES = [
  { day:"Mon", revenue:12400 }, { day:"Tue", revenue:9800  },
  { day:"Wed", revenue:15200 }, { day:"Thu", revenue:11000 },
  { day:"Fri", revenue:18600 }, { day:"Sat", revenue:22400 },
  { day:"Sun", revenue:16800 },
];

export const CATEGORY_DATA = [
  { name:"Footwear",    value:38 },
  { name:"Clothing",    value:34 },
  { name:"Accessories", value:28 },
];

export const PIE_COLORS = ["#6c63ff","#22d3a0","#ffd166"];
