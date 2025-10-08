# Offline Shop API Documentation

This document provides comprehensive documentation for all API endpoints available in the Offline Shop application.

## Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Shops](#shops)
4. [Products](#products)
5. [Categories](#categories)
6. [Import Products](#import-products)
7. [Invoices](#invoices)
8. [Favorites](#favorites)
9. [Statistics](#statistics)

## Authentication

All protected routes require a Bearer token in the Authorization header.

```
Authorization: Bearer <your_token>
```

## Users

### Register a new user

Register a new user account.

**Endpoint:** `POST /api/users/register`

**Authentication:** None

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "user",
  "address": {
    "street": "123 Main St",
    "city": "Anytown",
    "state": "State",
    "zipCode": "12345",
    "country": "Country"
  }
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d5ec9f1346f3001560f12e",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
  }
}
```

### Login

Authenticate a user and get a token.

**Endpoint:** `POST /api/users/login`

**Authentication:** None

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d5ec9f1346f3001560f12e",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
  }
}
```

### Get Current User Profile

Get the profile of the currently authenticated user.

**Endpoint:** `GET /api/users/me`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f12e",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "user",
    "address": {
      "street": "123 Main St",
      "city": "Anytown",
      "state": "State",
      "zipCode": "12345",
      "country": "Country"
    }
  }
}
```

### Update User Profile

Update the profile of the currently authenticated user.

**Endpoint:** `PUT /api/users/update`

**Authentication:** Required

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "0987654321",
  "address": {
    "street": "456 New St",
    "city": "New City"
  }
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "60d5ec9f1346f3001560f12e",
    "name": "John Updated",
    "email": "john@example.com",
    "phone": "0987654321",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
  }
}
```

### Get All Users

Get a list of all users (Shop Owner only).

**Endpoint:** `GET /api/users`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f12e",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "role": "user"
    },
    // more users...
  ]
}
```

### Get User by ID

Get a specific user by ID (Shop Owner only).

**Endpoint:** `GET /api/users/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f12e",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "user"
  }
}
```

### Delete User

Delete a specific user by ID (Shop Owner only).

**Endpoint:** `DELETE /api/users/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "message": "User removed"
}
```

## Shops

### Create a Shop

Create a new shop.

**Endpoint:** `POST /api/shops`

**Authentication:** Required

**Request Body:**
```json
{
  "name": "My Shop",
  "address": "123 Shop Street, City",
  "coordinates": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "phone": "1234567890",
  "email": "shop@example.com"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f12f",
    "user": "60d5ec9f1346f3001560f12e",
    "name": "My Shop",
    "address": "123 Shop Street, City",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "phone": "1234567890",
    "email": "shop@example.com",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get All Shops

Get a list of all shops.

**Endpoint:** `GET /api/shops`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f12f",
      "name": "My Shop",
      "address": "123 Shop Street, City",
      "coordinates": {
        "latitude": 37.7749,
        "longitude": -122.4194
      },
      "phone": "1234567890",
      "email": "shop@example.com"
    },
    // more shops...
  ]
}
```

### Get Shop by ID

Get a specific shop by ID.

**Endpoint:** `GET /api/shops/:id`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f12f",
    "name": "My Shop",
    "address": "123 Shop Street, City",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "phone": "1234567890",
    "email": "shop@example.com"
  }
}
```

### Update Shop

Update a specific shop.

**Endpoint:** `PUT /api/shops/:id`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "name": "Updated Shop Name",
  "phone": "0987654321"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f12f",
    "name": "Updated Shop Name",
    "address": "123 Shop Street, City",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "phone": "0987654321",
    "email": "shop@example.com"
  }
}
```

### Delete Shop

Delete a specific shop.

**Endpoint:** `DELETE /api/shops/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {}
}
```

## Products

### Create a Product

Create a new product.

**Endpoint:** `POST /api/products`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "name": "Product Name",
  "barcode": "123456789",
  "description": "Product description",
  "category": "60d5ec9f1346f3001560f130",
  "sellingPrice": 150,
  "currentStock": 25,
  "image": "product-image.jpg"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f131",
    "name": "Product Name",
    "barcode": "123456789",
    "description": "Product description",
    "category": "60d5ec9f1346f3001560f130",
    "shop": "60d5ec9f1346f3001560f12f",
    "sellingPrice": 150,
    "currentStock": 25,
    "image": "product-image.jpg",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get All Products

Get a list of all products.

**Endpoint:** `GET /api/products`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f131",
      "name": "Product Name",
      "barcode": "123456789",
      "description": "Product description",
      "category": {
        "_id": "60d5ec9f1346f3001560f130",
        "name": "Category Name"
      },
      "shop": "60d5ec9f1346f3001560f12f",
      "sellingPrice": 150,
      "currentStock": 25,
      "image": "product-image.jpg"
    },
    // more products...
  ]
}
```

### Get Product by ID

Get a specific product by ID.

**Endpoint:** `GET /api/products/:id`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f131",
    "name": "Product Name",
    "barcode": "123456789",
    "description": "Product description",
    "category": {
      "_id": "60d5ec9f1346f3001560f130",
      "name": "Category Name"
    },
    "shop": "60d5ec9f1346f3001560f12f",
    "sellingPrice": 150,
    "currentStock": 25,
    "image": "product-image.jpg"
  }
}
```

### Get Products by Shop

Get products belonging to the authenticated shop owner.

**Endpoint:** `GET /api/products/shop`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f131",
      "name": "Product Name",
      "barcode": "123456789",
      "category": {
        "_id": "60d5ec9f1346f3001560f130",
        "name": "Category Name"
      },
      "sellingPrice": 150,
      "currentStock": 25,
      "image": "product-image.jpg"
    },
    // more products...
  ]
}
```

### Get Product by Barcode

Get a product by its barcode.

**Endpoint:** `GET /api/products/barcode/:barcode`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f131",
    "name": "Product Name",
    "barcode": "123456789",
    "description": "Product description",
    "category": {
      "_id": "60d5ec9f1346f3001560f130",
      "name": "Category Name"
    },
    "shop": "60d5ec9f1346f3001560f12f",
    "sellingPrice": 150,
    "currentStock": 25,
    "image": "product-image.jpg"
  }
}
```

### Update Product

Update a specific product.

**Endpoint:** `PUT /api/products/:id`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "name": "Updated Product Name",
  "sellingPrice": 175,
  "description": "Updated product description"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f131",
    "name": "Updated Product Name",
    "barcode": "123456789",
    "description": "Updated product description",
    "category": {
      "_id": "60d5ec9f1346f3001560f130",
      "name": "Category Name"
    },
    "shop": "60d5ec9f1346f3001560f12f",
    "sellingPrice": 175,
    "currentStock": 25,
    "image": "product-image.jpg"
  }
}
```

### Delete Product

Delete a specific product.

**Endpoint:** `DELETE /api/products/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {}
}
```

## Categories

### Create a Category

Create a new category.

**Endpoint:** `POST /api/categories`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "name": "Category Name"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f130",
    "name": "Category Name",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get All Categories

Get a list of all categories.

**Endpoint:** `GET /api/categories`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f130",
      "name": "Category Name"
    },
    // more categories...
  ]
}
```

### Get Category by ID

Get a specific category by ID.

**Endpoint:** `GET /api/categories/:id`

**Authentication:** None

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f130",
    "name": "Category Name"
  }
}
```

## Import Products

### Create an Import Product Record

Create a new import product record.

**Endpoint:** `POST /api/imports`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "product": "60d5ec9f1346f3001560f131",
  "quantity": 10,
  "pricePerUnit": 100
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f132",
    "product": "60d5ec9f1346f3001560f131",
    "quantity": 10,
    "pricePerUnit": 100,
    "importDate": "2023-06-01T10:00:00.000Z",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get All Import Product Records

Get all import product records for products in the authenticated user's shop.

**Endpoint:** `GET /api/imports`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f132",
      "product": {
        "_id": "60d5ec9f1346f3001560f131",
        "name": "Product Name",
        "barcode": "123456789"
      },
      "quantity": 10,
      "pricePerUnit": 100,
      "importDate": "2023-06-01T10:00:00.000Z"
    },
    // more import records...
  ]
}
```

### Get Import Product Record by ID

Get a specific import product record by ID.

**Endpoint:** `GET /api/imports/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f132",
    "product": {
      "_id": "60d5ec9f1346f3001560f131",
      "name": "Product Name",
      "barcode": "123456789",
      "sellingPrice": 150
    },
    "quantity": 10,
    "pricePerUnit": 100,
    "importDate": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get Import Records by Product ID

Get import records for a specific product.

**Endpoint:** `GET /api/imports/product/:productId`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f132",
      "product": "60d5ec9f1346f3001560f131",
      "quantity": 10,
      "pricePerUnit": 100,
      "importDate": "2023-06-01T10:00:00.000Z"
    },
    // more import records for the same product...
  ]
}
```

### Update Import Product Record

Update a specific import product record.

**Endpoint:** `PUT /api/imports/:id`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "quantity": 15,
  "pricePerUnit": 90
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f132",
    "product": "60d5ec9f1346f3001560f131",
    "quantity": 15,
    "pricePerUnit": 90,
    "importDate": "2023-06-01T10:00:00.000Z"
  }
}
```

### Delete Import Product Record

Delete a specific import product record.

**Endpoint:** `DELETE /api/imports/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {}
}
```

## Invoices

### Create an Invoice

Create a new invoice.

**Endpoint:** `POST /api/invoices`

**Authentication:** Required (Shop Owner)

**Request Body:**
```json
{
  "items": [
    {
      "product": "60d5ec9f1346f3001560f131",
      "quantity": 2
    },
    {
      "product": "60d5ec9f1346f3001560f133",
      "quantity": 1
    }
  ],
  "customer": "60d5ec9f1346f3001560f12e",
  "paymentMethod": "cash",
  "notes": "Customer paid in full"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f134",
    "shop": "60d5ec9f1346f3001560f12f",
    "customer": "60d5ec9f1346f3001560f12e",
    "items": [
      {
        "product": "60d5ec9f1346f3001560f131",
        "quantity": 2,
        "pricePerUnit": 150,
        "total": 300
      },
      {
        "product": "60d5ec9f1346f3001560f133",
        "quantity": 1,
        "pricePerUnit": 200,
        "total": 200
      }
    ],
    "total": 500,
    "paymentMethod": "cash",
    "notes": "Customer paid in full",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z"
  }
}
```

### Get All Invoices

Get all invoices for the authenticated user's shop.

**Endpoint:** `GET /api/invoices`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "60d5ec9f1346f3001560f134",
      "shop": "60d5ec9f1346f3001560f12f",
      "customer": {
        "_id": "60d5ec9f1346f3001560f12e",
        "name": "John Doe"
      },
      "items": [
        {
          "product": "60d5ec9f1346f3001560f131",
          "quantity": 2,
          "pricePerUnit": 150,
          "total": 300
        },
        {
          "product": "60d5ec9f1346f3001560f133",
          "quantity": 1,
          "pricePerUnit": 200,
          "total": 200
        }
      ],
      "total": 500,
      "paymentMethod": "cash",
      "createdAt": "2023-06-01T10:00:00.000Z"
    },
    // more invoices...
  ]
}
```

### Get Invoice by ID

Get a specific invoice by ID.

**Endpoint:** `GET /api/invoices/:id`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f134",
    "shop": "60d5ec9f1346f3001560f12f",
    "customer": {
      "_id": "60d5ec9f1346f3001560f12e",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890"
    },
    "items": [
      {
        "product": {
          "_id": "60d5ec9f1346f3001560f131",
          "name": "Product Name",
          "barcode": "123456789",
          "image": "product-image.jpg"
        },
        "quantity": 2,
        "pricePerUnit": 150,
        "total": 300
      },
      {
        "product": {
          "_id": "60d5ec9f1346f3001560f133",
          "name": "Another Product",
          "barcode": "987654321",
          "image": "another-image.jpg"
        },
        "quantity": 1,
        "pricePerUnit": 200,
        "total": 200
      }
    ],
    "total": 500,
    "paymentMethod": "cash",
    "notes": "Customer paid in full",
    "createdAt": "2023-06-01T10:00:00.000Z",
    "updatedAt": "2023-06-01T10:00:00.000Z",
    "createdBy": {
      "_id": "60d5ec9f1346f3001560f135",
      "name": "Shop Owner"
    }
  }
}
```

### Generate QR Payment for Invoice

Generate a QR code for an invoice payment.

**Endpoint:** `GET /api/invoices/:id/generate-qr`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "paymentCode": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
    "qrPayload": "{\"invoiceId\":\"60d5ec9f1346f3001560f134\",\"amount\":500,\"paymentCode\":\"a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6\",\"timestamp\":\"2023-06-01T10:00:00.000Z\"}",
    "invoiceNumber": "INV-2023-0001",
    "amount": 500
  }
}
```

### Delete Invoice

Delete a specific invoice.

**Endpoint:** `DELETE /api/invoices/:id`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "data": {}
}
```

## Favorites

### Add a Product to Favorites

Add a product to the user's favorites.

**Endpoint:** `POST /api/favorites`

**Authentication:** Required

**Request Body:**
```json
{
  "productId": "60d5ec9f1346f3001560f131"
}
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f136",
    "user": "60d5ec9f1346f3001560f12e",
    "product": [
      "60d5ec9f1346f3001560f131"
    ]
  }
}
```

### Get User's Favorites

Get a list of the user's favorite products.

**Endpoint:** `GET /api/favorites`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "count": 2,
  "data": {
    "_id": "60d5ec9f1346f3001560f136",
    "user": "60d5ec9f1346f3001560f12e",
    "product": [
      {
        "_id": "60d5ec9f1346f3001560f131",
        "name": "Product Name",
        "description": "Product description",
        "sellingPrice": 150,
        "image": "product-image.jpg",
        "barcode": "123456789",
        "category": {
          "_id": "60d5ec9f1346f3001560f130",
          "name": "Category Name"
        }
      },
      {
        "_id": "60d5ec9f1346f3001560f133",
        "name": "Another Product",
        "description": "Another product description",
        "sellingPrice": 200,
        "image": "another-image.jpg",
        "barcode": "987654321",
        "category": {
          "_id": "60d5ec9f1346f3001560f130",
          "name": "Category Name"
        }
      }
    ]
  }
}
```

### Remove a Product from Favorites

Remove a product from the user's favorites.

**Endpoint:** `DELETE /api/favorites/:productId`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec9f1346f3001560f136",
    "user": "60d5ec9f1346f3001560f12e",
    "product": []
  }
}
```

### Check if a Product is in Favorites

Check if a product is in the user's favorites.

**Endpoint:** `GET /api/favorites/:productId/check`

**Authentication:** Required

**Example Response:**
```json
{
  "success": true,
  "isFavorite": true
}
```

## Statistics

### Get Monthly Import Statistics

Get statistics for product imports grouped by month.

**Endpoint:** `GET /api/statistics/imports/monthly`

**Authentication:** Required (Shop Owner)

**Example Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "year": 2023,
      "month": 6,
      "totalQuantity": 50,
      "totalCost": 5000,
      "products": [
        {
          "productName": "Product Name",
          "quantity": 30,
          "cost": 3000
        },
        {
          "productName": "Another Product",
          "quantity": 20,
          "cost": 2000
        }
      ]
    },
    {
      "year": 2023,
      "month": 5,
      "totalQuantity": 35,
      "totalCost": 3500,
      "products": [
        {
          "productName": "Product Name",
          "quantity": 15,
          "cost": 1500
        },
        {
          "productName": "Another Product",
          "quantity": 20,
          "cost": 2000
        }
      ]
    }
  ]
}
```

### Get Specific Month Import Statistics

Get detailed import statistics for a specific month and year.

**Endpoint:** `GET /api/statistics/imports/monthly/:year/:month`

**Authentication:** Required (Shop Owner)

**Example Request:** `GET /api/statistics/imports/monthly/2023/6`

**Example Response:**
```json
{
  "success": true,
  "data": {
    "year": 2023,
    "month": 6,
    "totalQuantity": 50,
    "totalCost": 5000,
    "products": [
      {
        "_id": "60d5ec9f1346f3001560f131",
        "productName": "Product Name",
        "totalQuantity": 30,
        "totalCost": 3000,
        "imports": [
          {
            "date": "2023-06-05T10:00:00.000Z",
            "quantity": 15,
            "pricePerUnit": 100,
            "cost": 1500
          },
          {
            "date": "2023-06-20T10:00:00.000Z",
            "quantity": 15,
            "pricePerUnit": 100,
            "cost": 1500
          }
        ]
      },
      {
        "_id": "60d5ec9f1346f3001560f133",
        "productName": "Another Product",
        "totalQuantity": 20,
        "totalCost": 2000,
        "imports": [
          {
            "date": "2023-06-10T10:00:00.000Z",
            "quantity": 10,
            "pricePerUnit": 100,
            "cost": 1000
          },
          {
            "date": "2023-06-25T10:00:00.000Z",
            "quantity": 10,
            "pricePerUnit": 100,
            "cost": 1000
          }
        ]
      }
    ]
  }
}
```

### Get Yearly Import Statistics

Get summarized import statistics for a specific year, broken down by month.

**Endpoint:** `GET /api/statistics/imports/yearly/:year`

**Authentication:** Required (Shop Owner)

**Example Request:** `GET /api/statistics/imports/yearly/2023`

**Example Response:**
```json
{
  "success": true,
  "data": {
    "year": 2023,
    "monthlySummary": [
      {
        "month": 1,
        "totalQuantity": 20,
        "totalCost": 2000
      },
      {
        "month": 2,
        "totalQuantity": 25,
        "totalCost": 2500
      },
      {
        "month": 3,
        "totalQuantity": 30,
        "totalCost": 3000
      },
      // Months 4-12 included (with zeros for months with no data)
    ],
    "yearlyTotal": {
      "totalQuantity": 350,
      "totalCost": 35000
    }
  }
}
```

### Get Best Selling Products for a Month

Get statistics for the best-selling products in a specific month.

**Endpoint:** `GET /api/statistics/bestsellers/:year/:month`

**Authentication:** Required (Shop Owner)

**Example Request:** `GET /api/statistics/bestsellers/2023/6`

**Example Response:**
```json
{
  "success": true,
  "count": 3,
  "data": {
    "year": 2023,
    "month": 6,
    "totalSold": 85,
    "totalRevenue": 9000,
    "products": [
      {
        "_id": "60d5ec9f1346f3001560f131",
        "productName": "Product Name",
        "barcode": "123456789",
        "image": "product-image.jpg",
        "categoryName": "Category Name",
        "totalQuantity": 45,
        "totalRevenue": 4500,
        "averagePrice": 100,
        "salesCount": 12
      },
      {
        "_id": "60d5ec9f1346f3001560f133",
        "productName": "Another Product",
        "barcode": "987654321",
        "image": "another-image.jpg",
        "categoryName": "Category Name",
        "totalQuantity": 30,
        "totalRevenue": 3200,
        "averagePrice": 106.67,
        "salesCount": 8
      },
      {
        "_id": "60d5ec9f1346f3001560f134",
        "productName": "Third Product",
        "barcode": "456789123",
        "image": "third-image.jpg",
        "categoryName": "Another Category",
        "totalQuantity": 10,
        "totalRevenue": 1300,
        "averagePrice": 130,
        "salesCount": 5
      }
    ]
  }
}
```
