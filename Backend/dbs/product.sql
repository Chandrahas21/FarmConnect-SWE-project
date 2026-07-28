-- This SQL script creates the necessary tables for a product management system.

-- 1. Category Table
-- This table stores the categories of products.
CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name TEXT NOT NULL
);

-- 2. Initial Products Table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    farmer_id INT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category INT NOT NULL REFERENCES category(category_id),
    quantity INT CHECK (quantity > 0),
    price NUMERIC(10, 2),
    flag TEXT CHECK (flag IN ('general', 'bulk', 'ngo')),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Verification Table
CREATE TABLE product_verification (
    verification_id SERIAL PRIMARY KEY,
    product_id INT REFERENCES products(product_id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('pending', 'accepted', 'rejected')),
    requested_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    decision_date TIMESTAMP
);

-- 4. Available Products Table (after verification)
CREATE TABLE available_products (
    product_id INT PRIMARY KEY REFERENCES products(product_id) ON DELETE CASCADE,
    shelf_life INT CHECK (shelf_life > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Sold Out Products Table
CREATE TABLE sold_out_products (
    product_id INT PRIMARY KEY REFERENCES available_products(product_id) ON DELETE CASCADE,
    sold_out_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Expired Products Table
CREATE TABLE expired_products (
    product_id INT PRIMARY KEY REFERENCES available_products(product_id) ON DELETE CASCADE,
    expired_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. On-going Shipments Table
CREATE TABLE shipments (
    purchase_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    product_id INT PRIMARY KEY REFERENCES products(product_id) ON DELETE CASCADE,
    price NUMERIC(10,2),
    quantity INT,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_status TEXT CHECK (delivery_status IN ('pending', 'shipped', 'in_transit', 'delivered')),
    delivery_agent_id INT,
    feedback TEXT,
    review TEXT,
    delivery_date TIMESTAMP
);
