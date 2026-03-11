# ShopOS API Reference

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

---

## Authentication

### POST /auth/login
```json
{ "email": "owner@stylehub.in", "password": "shop@123" }
```
Response: `{ "token": "...", "user": { ... } }`

### POST /auth/register
```json
{ "name": "Shop Owner", "email": "you@shop.com", "password": "pass123", "shopName": "My Shop" }
```

### GET /auth/me
Returns current user profile.

---

## Products

| Method | Endpoint | Description |
|---|---|---|
| GET | /products | List all products |
| POST | /products | Add product |
| PUT | /products/:id | Update product |
| DELETE | /products/:id | Remove product |

### POST /products body:
```json
{
  "name": "Running Shoes", "category": "Footwear",
  "price": 1799, "stock": 50, "minStock": 10,
  "gst": 12, "sku": "SH001", "emoji": "👟"
}
```

---

## Customers

| Method | Endpoint | Description |
|---|---|---|
| GET | /customers | List customers (search query param) |
| POST | /customers | Create customer |
| GET | /customers/:id | Get customer detail |
| PUT | /customers/:id | Update customer |
| DELETE | /customers/:id | Delete customer |

---

## Bills / Invoices

| Method | Endpoint | Description |
|---|---|---|
| GET | /bills | List invoices |
| POST | /bills | Create invoice |
| GET | /bills/:id | Get invoice |

### POST /bills body:
```json
{
  "customerName": "Rahul Sharma",
  "phone": "+91 98765 43210",
  "items": [{ "product": "Running Shoes", "qty": 1, "price": 1799, "gst": 12 }],
  "discount": 5,
  "paymentMode": "UPI"
}
```

---

## AI

### POST /ai/respond
```json
{ "message": "Do you have shoes under 2000?", "customerName": "Rahul", "history": [] }
```
Response: `{ "reply": "Yes! We have..." }`

---

## Analytics

### GET /analytics/summary
Returns total revenue, orders, customers, products.

### GET /analytics/monthly
Returns monthly revenue/profit aggregation.

---

## WhatsApp Webhook

### GET /webhook/whatsapp?hub.mode=subscribe&hub.verify_token=YOUR_TOKEN&hub.challenge=CHALLENGE
Returns challenge string (Meta verification).

### POST /webhook/whatsapp
Receives incoming messages. Auto-processes with AI and sends reply.
