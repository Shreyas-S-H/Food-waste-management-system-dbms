-- Smart Food Waste Management & Redistribution System Database
-- Target: MySQL / phpMyAdmin Compatible
-- Database Name: food_waste_db

CREATE DATABASE IF NOT EXISTS food_waste_db;
USE food_waste_db;

-- 1. DONOR Table
CREATE TABLE IF NOT EXISTS DONOR (
    donor_id INT PRIMARY KEY AUTO_INCREMENT,
    donor_name VARCHAR(100) NOT NULL,
    donor_type VARCHAR(50), -- Restaurant, Hotel, Supermarket, Individual, Event Organizer
    phone VARCHAR(15),
    email VARCHAR(100),
    street VARCHAR(100),
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10)
);

-- 2. NGO Table
CREATE TABLE IF NOT EXISTS NGO (
    ngo_id INT PRIMARY KEY AUTO_INCREMENT,
    ngo_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(100),
    street VARCHAR(100),
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10)
);

-- 3. FOOD_DONATION Table
CREATE TABLE IF NOT EXISTS FOOD_DONATION (
    donation_id INT PRIMARY KEY AUTO_INCREMENT,
    donor_id INT,
    ngo_id INT, -- NULL when donating; updated when accepted by NGO
    food_name VARCHAR(100) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) NOT NULL, -- kg, Liters, Packets, Servings
    prepared_on DATETIME,
    expiry_datetime DATETIME,
    status VARCHAR(30) DEFAULT 'Available', -- Available, Accepted, Picked Up, Delivered, Cancelled
    notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES DONOR(donor_id) ON DELETE CASCADE,
    FOREIGN KEY (ngo_id) REFERENCES NGO(ngo_id) ON DELETE SET NULL
);

-- 4. DELIVERY_AGENT Table
CREATE TABLE IF NOT EXISTS DELIVERY_AGENT (
    agent_id INT PRIMARY KEY AUTO_INCREMENT,
    agent_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    vehicle_no VARCHAR(30),
    license_no VARCHAR(50)
);

-- 5. DELIVERY Table
CREATE TABLE IF NOT EXISTS DELIVERY (
    delivery_id INT PRIMARY KEY AUTO_INCREMENT,
    donation_id INT,
    agent_id INT,
    pickup_datetime DATETIME NULL,
    delivered_datetime DATETIME NULL,
    status VARCHAR(30) DEFAULT 'Pending', -- Pending, Picked Up, Delivered
    FOREIGN KEY (donation_id) REFERENCES FOOD_DONATION(donation_id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES DELIVERY_AGENT(agent_id) ON DELETE SET NULL
);

-- 6. RECIPIENT Table
CREATE TABLE IF NOT EXISTS RECIPIENT (
    recipient_id INT PRIMARY KEY AUTO_INCREMENT,
    delivery_id INT,
    recipient_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    street VARCHAR(100),
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    FOREIGN KEY (delivery_id) REFERENCES DELIVERY(delivery_id) ON DELETE SET NULL
);

-- 7. DEPENDENT Table
CREATE TABLE IF NOT EXISTS DEPENDENT (
    recipient_id INT,
    dep_name VARCHAR(100),
    age INT,
    sex VARCHAR(10),
    birth_date DATE,
    PRIMARY KEY (recipient_id, dep_name),
    FOREIGN KEY (recipient_id) REFERENCES RECIPIENT(recipient_id) ON DELETE CASCADE
);

-- ==========================================================
-- SEED DATA FOR DEMONSTRATION & REPORTS
-- ==========================================================

-- Insert Donors
INSERT INTO DONOR (donor_name, donor_type, phone, email, street, city, state, pincode) VALUES
('Green Olive Bistro', 'Restaurant', '9876543210', 'info@greenolive.com', '12 Gourmet Boulevard', 'Metro City', 'State X', '110001'),
('Evergreen Supermarket', 'Supermarket', '9876543211', 'donations@evergreen.com', '45 Commercial Road', 'Metro City', 'State X', '110002'),
('Grand Plaza Hotel', 'Hotel', '8765432100', 'pantry@grandplaza.com', '101 Luxury Avenue', 'Central Valley', 'State Y', '220055'),
('John Doe', 'Individual', '9988776655', 'johndoe@email.com', '42 Maple Street', 'Metro City', 'State X', '110003');

-- Insert NGOs
INSERT INTO NGO (ngo_name, phone, email, street, city, state, pincode) VALUES
('Feed The Needy', '9123456780', 'contact@feedneedy.org', '88 Community Lane', 'Metro City', 'State X', '110005'),
('Care And Share Foundation', '9123456781', 'info@careshare.org', '120 Hope Gardens', 'Central Valley', 'State Y', '220088'),
('Zero Hunger Alliance', '9123456782', 'action@zerohunger.org', '7 Sunshine Plaza', 'Metro City', 'State X', '110006');

-- Insert Food Donations
INSERT INTO FOOD_DONATION (donor_id, ngo_id, food_name, quantity, unit, prepared_on, expiry_datetime, status, notes) VALUES
(1, 1, 'Vegetable Biryani', 25.50, 'kg', '2026-06-01 11:30:00', '2026-06-01 18:30:00', 'Delivered', 'Packed in food-safe steel containers. Keeps fresh for 7 hours.'),
(1, NULL, 'Wheat Parotta & Curry', 15.00, 'Servings', '2026-06-01 13:00:00', '2026-06-01 21:00:00', 'Available', 'Freshly prepared extra catering surplus.'),
(2, 2, 'Organic Milk Packets', 50.00, 'Packets', '2026-06-01 08:30:00', '2026-06-02 23:59:00', 'Delivered', 'Store refrigerated. Overstock salvage.'),
(3, 1, 'Assorted Bread Basket', 30.00, 'kg', '2026-06-01 06:00:00', '2026-06-02 18:00:00', 'Accepted', 'High-quality croissants, buns, and baguettes.'),
(4, NULL, 'Rice & Lentils (Dal)', 10.00, 'kg', '2026-06-01 12:00:00', '2026-06-01 19:00:00', 'Available', 'Home-cooked healthy meal.'),
(1, 1, 'Paneer Tikka Masala', 8.50, 'kg', '2026-06-01 11:30:00', '2026-06-01 17:30:00', 'Delivered', 'Spicy curry.');

-- Insert Delivery Agents
INSERT INTO DELIVERY_AGENT (agent_name, phone, vehicle_no, license_no) VALUES
('Robert Swift', '9000000001', 'MC-12-AB-3456', 'DL-9988776655'),
('Linda Express', '9000000002', 'CV-34-XY-7890', 'DL-1122334455'),
('Michael Cargo', '9000000003', 'MC-12-CD-9876', 'DL-5544332211');

-- Insert Deliveries
INSERT INTO DELIVERY (donation_id, agent_id, pickup_datetime, delivered_datetime, status) VALUES
(1, 1, '2026-06-01 12:15:00', '2026-06-01 13:00:00', 'Delivered'),
(3, 2, '2026-06-01 10:00:00', '2026-06-01 11:30:00', 'Delivered'),
(4, 1, NULL, NULL, 'Pending'),
(6, 3, '2026-06-01 12:30:00', '2026-06-01 13:20:00', 'Delivered');

-- Insert Recipients
INSERT INTO RECIPIENT (delivery_id, recipient_name, phone, street, city, state, pincode) VALUES
(1, 'Hope Shelter Homes', '9898989801', '5 Welfare Crescent', 'Metro City', 'State X', '110010'),
(2, 'Saint Jude Daycare', '9898989802', '12 Red Cross Square', 'Central Valley', 'State Y', '220090'),
(4, 'Grace Orphanage', '9898989803', '77 Harmony Street', 'Metro City', 'State X', '110011');

-- Insert Dependents
INSERT INTO DEPENDENT (recipient_id, dep_name, age, sex, birth_date) VALUES
(1, 'Sarah Brown', 12, 'Female', '2014-04-12'),
(1, 'Daniel Brown', 8, 'Male', '2018-09-21'),
(1, 'Amy Wilson', 15, 'Female', '2011-01-30'),
(2, 'Billy Smith', 6, 'Male', '2020-02-05'),
(2, 'Emma Watson', 7, 'Female', '2019-11-12'),
(3, 'Toby Miller', 10, 'Male', '2016-08-14');
