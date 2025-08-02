# GeoData Marketplace - Professional GIS Web Application

A comprehensive, production-ready GIS web application built with Next.js for visualizing, analyzing, and purchasing geospatial datasets with real-time data integration and interactive mapping capabilities.

## 🌟 Features

### Real-time Data Integration
- **Live APIs**: USGS Earthquakes, NYC Open Data, OpenAQ Air Quality
- **Interactive Visualization**: Real earthquake data, traffic patterns, country boundaries
- **Auto-updating**: Data refreshes automatically from external sources
- **Multiple Sources**: Integration with 6+ public geospatial APIs

### Core Functionality
- **Interactive Mapping**: High-performance mapping with Leaflet
- **Data Visualization**: Heatmaps, choropleth mapping, and point clustering
- **Dataset Marketplace**: Browse, preview, and purchase geospatial datasets
- **User Management**: Complete authentication with PostgreSQL backend
- **Admin Dashboard**: Dataset and user management with analytics

### Database & Backend
- **PostgreSQL**: Full database schema with PostGIS for spatial data
- **Real-time APIs**: RESTful endpoints for datasets, users, purchases
- **Spatial Queries**: PostGIS-powered geographic queries and indexing
- **Transaction Support**: ACID compliance for purchases and user data

### UI/UX
- **Modern Design**: Professional, sleek interface with custom animations
- **Responsive Layout**: Optimized for mobile, tablet, and desktop
- **Dark/Light Mode**: Theme toggle with system preference detection
- **Accessibility**: WCAG 2.1 AA compliant
- **Loading States**: Skeleton loaders and smooth transitions

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** 
- **PostgreSQL 14+** with PostGIS extension
- **npm or yarn**

### 1. Clone and Install

\`\`\`bash
git clone https://github.com/your-username/geodata-marketplace.git
cd geodata-marketplace
npm install
\`\`\`

### 2. Database Setup

#### Install PostgreSQL and PostGIS
\`\`\`bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib postgis

# macOS with Homebrew
brew install postgresql postgis

# Start PostgreSQL service
sudo systemctl start postgresql  # Linux
brew services start postgresql   # macOS
\`\`\`

#### Create Database and Tables
\`\`\`bash
# Connect to PostgreSQL as superuser
sudo -u postgres psql

# Run the setup scripts
\\i scripts/001-create-database.sql
\\i scripts/002-create-tables.sql
\\i scripts/003-seed-data.sql

# Or use the npm script (after setting up .env)
npm run db:setup
\`\`\`

### 3. Environment Configuration

Create a \`.env.local\` file:
\`\`\`env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=geodata_marketplace
DB_USER=geodata_user
DB_PASSWORD=your_secure_password_here

# Application
NEXTAUTH_SECRET=your_nextauth_secret_key_here
NEXTAUTH_URL=http://localhost:3000

# Optional API Keys (for enhanced features)
OPENWEATHER_API_KEY=your_openweather_key
MAPBOX_ACCESS_TOKEN=your_mapbox_token

# Production Database (for AWS deployment)
DATABASE_URL=postgresql://username:password@host:port/database
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📊 Real Data Sources

The application integrates with these live APIs:

### Free Public APIs (No API Key Required)
- **USGS Earthquakes**: Real-time earthquake data worldwide
- **NYC Open Data**: Traffic, WiFi hotspots, street trees
- **Natural Earth**: Country boundaries and administrative data
- **OpenAQ**: Global air quality monitoring stations

### API Endpoints Used
\`\`\`
https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson
https://data.cityofnewyork.us/resource/i4gi-tjb9.json
https://api.openaq.org/v2/locations
https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson
\`\`\`

## 🗄️ Database Schema

### Core Tables
- **users**: User accounts and preferences
- **datasets**: Geospatial dataset metadata with PostGIS geometry
- **purchases**: Transaction records and download tracking
- **reviews**: User reviews and ratings
- **user_favorites**: Saved datasets per user

### Spatial Features
- **PostGIS Integration**: Native spatial data types and queries
- **Spatial Indexing**: GIST indexes for fast geographic queries
- **Coordinate Systems**: WGS84 (EPSG:4326) standard
- **Geometry Types**: Points, polygons, and complex geometries

### Sample Spatial Query
\`\`\`sql
-- Find datasets within 100km of New York City
SELECT name, ST_Distance(coordinates, ST_SetSRID(ST_MakePoint(-74.006, 40.7128), 4326)) as distance
FROM datasets 
WHERE ST_DWithin(coordinates, ST_SetSRID(ST_MakePoint(-74.006, 40.7128), 4326), 0.9) -- ~100km
ORDER BY distance;
\`\`\`

## 🔧 API Endpoints

### Datasets
- \`GET /api/datasets\` - List datasets with filtering
- \`GET /api/datasets/[id]\` - Get dataset details
- \`POST /api/datasets\` - Create new dataset (admin)
- \`PUT /api/datasets/[id]\` - Update dataset (admin)

### Users
- \`POST /api/auth/register\` - User registration
- \`POST /api/auth/login\` - User authentication
- \`GET /api/users/profile\` - Get user profile
- \`PUT /api/users/profile\` - Update user profile

### Purchases
- \`POST /api/purchases\` - Create purchase
- \`GET /api/purchases\` - Get user purchases
- \`GET /api/downloads/[id]\` - Download dataset

## 🚀 AWS Deployment Guide

### 1. EC2 Instance Setup
\`\`\`bash
# Launch Ubuntu 22.04 LTS instance
# Security groups: HTTP (80), HTTPS (443), SSH (22), PostgreSQL (5432)

# Connect and update
ssh -i your-key.pem ubuntu@your-ec2-ip
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL and PostGIS
sudo apt install postgresql postgresql-contrib postgis
\`\`\`

### 2. RDS Database Setup (Recommended)
\`\`\`bash
# Create RDS PostgreSQL instance with PostGIS
# Engine: PostgreSQL 14+
# Instance class: db.t3.micro (free tier) or larger
# Storage: 20GB minimum
# Enable automated backups
# Security group: Allow port 5432 from EC2 security group
\`\`\`

### 3. Application Deployment
\`\`\`bash
# Clone and setup application
git clone https://github.com/your-repo/geodata-marketplace.git
cd geodata-marketplace
npm install
npm run build

# Setup environment variables
sudo nano /etc/environment
# Add your production environment variables

# Setup PM2 for process management
sudo npm install -g pm2
pm2 start npm --name "geodata-marketplace" -- start
pm2 startup
pm2 save
\`\`\`

### 4. Nginx Configuration
\`\`\`nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
\`\`\`

### 5. SSL Certificate (Let's Encrypt)
\`\`\`bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
\`\`\`

## 🧪 Testing

### Run Tests
\`\`\`bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
\`\`\`

### Test Database
\`\`\`bash
# Create test database
createdb geodata_marketplace_test
psql -d geodata_marketplace_test -f scripts/002-create-tables.sql
\`\`\`

## 📈 Performance Optimization

### Database Optimization
- **Spatial Indexes**: GIST indexes on geometry columns
- **Query Optimization**: Efficient spatial queries with proper indexing
- **Connection Pooling**: PostgreSQL connection pool management
- **Caching**: Redis caching for frequently accessed data

### Application Optimization
- **Code Splitting**: Route-based code splitting
- **Image Optimization**: Next.js automatic image optimization
- **API Caching**: Response caching for static data
- **CDN Integration**: Static asset delivery via CDN

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure session management
- **Password Hashing**: bcrypt password encryption
- **Role-based Access**: User and admin role separation
- **Input Validation**: Comprehensive input sanitization

### Database Security
- **SQL Injection Prevention**: Parameterized queries
- **Connection Security**: SSL/TLS database connections
- **Access Control**: Database user permissions
- **Audit Logging**: API usage tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

#### Database Connection Issues
\`\`\`bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check PostGIS extension
psql -d geodata_marketplace -c "SELECT PostGIS_Version();"

# Reset database
dropdb geodata_marketplace
npm run db:setup
\`\`\`

#### API Rate Limiting
Some public APIs have rate limits. The application includes caching to minimize requests.

#### Memory Issues
For large datasets, increase Node.js memory limit:
\`\`\`bash
node --max-old-space-size=4096 node_modules/.bin/next start
\`\`\`

### Support
- **GitHub Issues**: [Create an issue](https://github.com/your-repo/issues)
- **Documentation**: [Full documentation](https://docs.geodata-marketplace.com)
- **Email**: support@geodata-marketplace.com

---

Built with ❤️ using Next.js, PostgreSQL, PostGIS, and real-time geospatial APIs.
