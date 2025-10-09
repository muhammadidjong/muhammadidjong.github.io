#!/bin/bash

echo "🏥 Setting up RSUDP NTB ERP System..."
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB is not installed. Please install MongoDB first."
    exit 1
fi

echo "✅ Node.js and MongoDB are installed"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..

# Create uploads directory
echo "📁 Creating uploads directory..."
mkdir -p uploads

# Start MongoDB (if not running)
echo "🗄️ Starting MongoDB..."
if ! pgrep -x "mongod" > /dev/null; then
    mongod --fork --logpath /tmp/mongodb.log
    echo "✅ MongoDB started"
else
    echo "✅ MongoDB is already running"
fi

# Seed the database
echo "🌱 Seeding database with sample data..."
node server/scripts/seed.js

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "To start the application:"
echo "1. Run 'npm run dev' to start both backend and frontend"
echo "2. Open http://localhost:3000 in your browser"
echo ""
echo "Default login credentials:"
echo "Admin: admin / admin123"
echo "Doctor: doctor1 / doctor123"
echo "Nurse: nurse1 / nurse123"
echo ""
echo "Happy coding! 🚀"