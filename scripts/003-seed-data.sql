-- Insert sample users
INSERT INTO users (id, email, name, password_hash, role) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@geodata.com', 'Admin User', '$2b$10$example_hash_here', 'admin'),
('550e8400-e29b-41d4-a716-446655440002', 'john@example.com', 'John Doe', '$2b$10$example_hash_here', 'user'),
('550e8400-e29b-41d4-a716-446655440003', 'jane@example.com', 'Jane Smith', '$2b$10$example_hash_here', 'user');

-- Insert sample datasets with real coordinates
INSERT INTO datasets (
    id, name, description, category, price, format, file_size, 
    coordinates, bounds, tags, featured, created_by
) VALUES
(
    '550e8400-e29b-41d4-a716-446655440101',
    'NYC Real-time Traffic Data',
    'Live traffic conditions, incidents, and road closures across New York City from NYC Open Data portal.',
    'Transportation',
    0.00,
    'GeoJSON',
    2097152, -- 2MB
    ST_SetSRID(ST_MakePoint(-74.006, 40.7128), 4326),
    ST_SetSRID(ST_MakePolygon(ST_GeomFromText('LINESTRING(-74.2591 40.4774, -73.7004 40.4774, -73.7004 40.9176, -74.2591 40.9176, -74.2591 40.4774)')), 4326),
    ARRAY['traffic', 'nyc', 'transportation', 'real-time'],
    TRUE,
    '550e8400-e29b-41d4-a716-446655440001'
),
(
    '550e8400-e29b-41d4-a716-446655440102',
    'Global Earthquake Data',
    'Real-time earthquake data from USGS including magnitude, depth, and location information updated every minute.',
    'Natural Disasters',
    0.00,
    'GeoJSON',
    524288, -- 512KB
    ST_SetSRID(ST_MakePoint(0, 0), 4326),
    ST_SetSRID(ST_MakePolygon(ST_GeomFromText('LINESTRING(-180 -90, 180 -90, 180 90, -180 90, -180 -90)')), 4326),
    ARRAY['earthquakes', 'usgs', 'real-time', 'natural-disasters'],
    TRUE,
    '550e8400-e29b-41d4-a716-446655440001'
),
(
    '550e8400-e29b-41d4-a716-446655440103',
    'World Countries Boundaries',
    'Complete world countries boundaries with detailed geographic information and country metadata.',
    'Administrative',
    0.00,
    'GeoJSON',
    1572864, -- 1.5MB
    ST_SetSRID(ST_MakePoint(0, 0), 4326),
    ST_SetSRID(ST_MakePolygon(ST_GeomFromText('LINESTRING(-180 -90, 180 -90, 180 90, -180 90, -180 -90)')), 4326),
    ARRAY['countries', 'boundaries', 'administrative', 'world'],
    TRUE,
    '550e8400-e29b-41d4-a716-446655440001'
),
(
    '550e8400-e29b-41d4-a716-446655440104',
    'US Air Quality Monitoring Stations',
    'Real-time air quality data from monitoring stations across the United States.',
    'Environment',
    49.99,
    'GeoJSON',
    1048576, -- 1MB
    ST_SetSRID(ST_MakePoint(-95.7129, 37.0902), 4326),
    ST_SetSRID(ST_MakePolygon(ST_GeomFromText('LINESTRING(-168 15, -52 15, -52 72, -168 72, -168 15)')), 4326),
    ARRAY['air-quality', 'environment', 'pollution', 'health', 'usa'],
    FALSE,
    '550e8400-e29b-41d4-a716-446655440001'
);

-- Insert sample reviews
INSERT INTO reviews (user_id, dataset_id, rating, comment) VALUES
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440101', 5, 'Excellent real-time data quality. Very useful for traffic analysis.'),
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440101', 4, 'Good dataset, though I wish it had more historical data.'),
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440102', 5, 'Perfect for seismic research. Data is accurate and well-formatted.'),
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440103', 4, 'Comprehensive country data. Great for mapping applications.');

-- Insert sample favorites
INSERT INTO user_favorites (user_id, dataset_id) VALUES
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440101'),
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440102'),
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440103');

-- Update dataset ratings based on reviews
UPDATE datasets SET rating = (
    SELECT AVG(rating)::DECIMAL(3,2) 
    FROM reviews 
    WHERE reviews.dataset_id = datasets.id
) WHERE id IN (
    SELECT DISTINCT dataset_id FROM reviews
);

-- Update download counts (simulate some downloads)
UPDATE datasets SET download_count = FLOOR(RANDOM() * 1000) + 100;
