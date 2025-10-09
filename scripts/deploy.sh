#!/bin/bash

# RSUDP NTB ERP Deployment Script
# This script helps deploy the application to production

set -e

echo "🏥 RSUDP NTB ERP Deployment Script"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    print_warning "MongoDB is not installed or not in PATH. Please ensure MongoDB is running."
fi

# Check if .env file exists
if [ ! -f .env ]; then
    print_warning ".env file not found. Creating from template..."
    cp .env.example .env
    print_warning "Please edit .env file with your configuration before continuing."
    read -p "Press Enter to continue after editing .env file..."
fi

# Install dependencies
print_status "Installing backend dependencies..."
npm install

print_status "Installing frontend dependencies..."
cd client
npm install
cd ..

# Build frontend
print_status "Building frontend for production..."
cd client
npm run build
cd ..

# Initialize database
print_status "Initializing database..."
node database/init.js

# Create uploads directory if it doesn't exist
mkdir -p uploads

# Set permissions
chmod 755 uploads

print_status "Deployment completed successfully!"
echo ""
echo "🚀 To start the application:"
echo "   npm start"
echo ""
echo "🌐 Application will be available at:"
echo "   Backend: http://localhost:5000"
echo "   Frontend: http://localhost:3000 (development)"
echo "   Frontend: http://localhost:5000 (production)"
echo ""
echo "🔐 Default login credentials:"
echo "   Admin: admin / admin123"
echo "   Doctor: dr.surya / doctor123"
echo ""
print_warning "Remember to change default passwords in production!"