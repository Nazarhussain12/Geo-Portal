-- Create database and user
CREATE DATABASE geodata_marketplace;
CREATE USER geodata_user WITH ENCRYPTED PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE geodata_marketplace TO geodata_user;

-- Connect to the database
\c geodata_marketplace;

-- Enable PostGIS extension for spatial data
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant permissions on extensions
GRANT ALL ON ALL TABLES IN SCHEMA public TO geodata_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO geodata_user;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO geodata_user;
