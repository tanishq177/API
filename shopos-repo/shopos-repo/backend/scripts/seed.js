/**
 * Database Seed Script
 * Run: node scripts/seed.js
 * Creates demo user + sample products/customers/bills.
 */

require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const User     = require("../models/User");
const Product  = require("../models/Product");
const Customer = require("../models/Customer");
const Bill     = require("../models/Bill");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/shopos");
  console.log("✅ Connected to MongoDB");

  // Clear existing data
  await Promise.all([User.deleteMany(), Product.deleteMany(), Customer.deleteMany(), Bill.deleteMany()]);
  console.log("🗑️  Cleared existing data");

  // Create owner
  const owner = await User.create({
    name: "Arjun Mehta", email: "owner@stylehub.in", password: "shop@123",
    role: "owner",
    shop: { name:"Style Hub Store", address:"MG Road, Pune", phone:"+91 98765 00000", hours:"Mon–Sat 10AM–8PM" },
  });
  console.log("👤 Owner created:", owner.email);

  // Create products
  const products = await Product.insertMany([
    { name:"Running Shoes Pro", category:"Footwear",    price:1799, stock:45, minStock:10, emoji:"👟", sku:"SH001", gst:12, owner:owner._id },
    { name:"Cotton T-Shirt",    category:"Clothing",    price:599,  stock:120,minStock:20, emoji:"👕", sku:"TS002", gst:5,  owner:owner._id },
    { name:"Leather Wallet",    category:"Accessories", price:899,  stock:8,  minStock:15, emoji:"👛", sku:"WL003", gst:18, owner:owner._id },
    { name:"Sports Bag",        category:"Accessories", price:1299, stock:32, minStock:10, emoji:"🎒", sku:"BG004", gst:12, owner:owner._id },
    { name:"Denim Jeans",       category:"Clothing",    price:1499, stock:55, minStock:15, emoji:"👖", sku:"JN005", gst:12, owner:owner._id },
  ]);
  console.log(`📦 ${products.length} products created`);

  // Create customers
  const customers = await Customer.insertMany([
    { name:"Rahul Sharma", phone:"+91 98765 43210", email:"rahul@email.com",  address:"12 MG Road, Pune", tags:["VIP"], totalSpent:12450, orders:8, owner:owner._id },
    { name:"Sneha Joshi",  phone:"+91 65432 10987", email:"sneha@email.com",  address:"23 Koregaon Pk",   tags:["VIP","Premium"], totalSpent:22100, orders:15, owner:owner._id },
    { name:"Priya Patel",  phone:"+91 87654 32109", email:"priya@email.com",  address:"45 FC Road, Pune", tags:["Regular"], totalSpent:8900, orders:5, owner:owner._id },
  ]);
  console.log(`👥 ${customers.length} customers created`);

  await mongoose.disconnect();
  console.log("\n🎉 Seed complete! Login: owner@stylehub.in / shop@123");
}

seed().catch(err => { console.error(err); process.exit(1); });
