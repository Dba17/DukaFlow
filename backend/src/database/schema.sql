
-- DukaFlow Database Schema
-- PostgreSQL

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BUSINESSES
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    phone VARCHAR(30),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. BUSINESS MEMBERS
CREATE TABLE IF NOT EXISTS business_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(30) NOT NULL CHECK (
        role IN ('owner', 'admin', 'manager', 'cashier')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (business_id, user_id),
    UNIQUE (business_id, id)
);

-- 4. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (business_id, name),
    UNIQUE (business_id, id)
);

-- 5. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    category_id UUID,
    name VARCHAR(180) NOT NULL,
    sku VARCHAR(100),
    description TEXT,
    image_url TEXT,
    cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
    current_stock NUMERIC(12, 3) NOT NULL DEFAULT 0,
    low_stock_threshold NUMERIC(12, 3) NOT NULL DEFAULT 5,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (business_id, sku),
    UNIQUE (business_id, id),

    FOREIGN KEY (business_id, category_id)
    REFERENCES categories(business_id, id)
    ON DELETE SET NULL (category_id)
);

-- 6. CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(255),
    address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (business_id, id)
);

-- 7. SALES
CREATE TABLE IF NOT EXISTS sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    customer_id UUID,
    sold_by UUID NOT NULL,
    sale_number VARCHAR(60) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    discount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'completed'
        CHECK (status IN ('completed', 'cancelled', 'refunded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (business_id, sale_number),
    UNIQUE (business_id, id),

    FOREIGN KEY (business_id, customer_id)
        REFERENCES customers(business_id, id),

    FOREIGN KEY (business_id, sold_by)
        REFERENCES business_members(business_id, user_id)
);

-- 8. SALE ITEMS
CREATE TABLE IF NOT EXISTS sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL,
    sale_id UUID NOT NULL,
    product_id UUID NOT NULL,
    quantity NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0),

    FOREIGN KEY (business_id, sale_id)
        REFERENCES sales(business_id, id),

    FOREIGN KEY (business_id, product_id)
        REFERENCES products(business_id, id)
);

-- 9. INVENTORY MOVEMENTS
CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL,
    product_id UUID NOT NULL,
    recorded_by UUID NOT NULL,
    movement_type VARCHAR(30) NOT NULL CHECK (
        movement_type IN ('stock_in', 'stock_out', 'adjustment')
    ),
    quantity NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (business_id, product_id)
        REFERENCES products(business_id, id),

    FOREIGN KEY (business_id, recorded_by)
        REFERENCES business_members(business_id, user_id)
);

-- 10. EXPENSES
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    recorded_by UUID NOT NULL,
    title VARCHAR(180) NOT NULL,
    category VARCHAR(100),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    description TEXT,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (business_id, recorded_by)
        REFERENCES business_members(business_id, user_id)
);

-- 11. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL,
    sale_id UUID NOT NULL,
    payment_method VARCHAR(30) NOT NULL CHECK (
        payment_method IN ('cash', 'telebirr', 'cbe', 'other')
    ),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    reference VARCHAR(150),
    status VARCHAR(30) NOT NULL DEFAULT 'completed'
        CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (business_id, sale_id)
        REFERENCES sales(business_id, id)
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_members_user
    ON business_members(user_id);

CREATE INDEX IF NOT EXISTS idx_products_business
    ON products(business_id);

CREATE INDEX IF NOT EXISTS idx_sales_business_date
    ON sales(business_id, created_at);

CREATE INDEX IF NOT EXISTS idx_customers_business
    ON customers(business_id);

CREATE INDEX IF NOT EXISTS idx_inventory_product
    ON inventory_movements(business_id, product_id);

CREATE INDEX IF NOT EXISTS idx_expenses_business_date
    ON expenses(business_id, expense_date);

CREATE INDEX IF NOT EXISTS idx_payments_business
    ON payments(business_id, sale_id);
ALTER TABLE products
DROP CONSTRAINT IF EXISTS products_business_id_category_id_fkey;

ALTER TABLE products
ADD CONSTRAINT products_business_category_fkey
FOREIGN KEY (business_id, category_id)
REFERENCES categories(business_id, id)
ON DELETE SET NULL (category_id);