#!/bin/bash

echo "🚀 Smart Yatra - Automated Setup Script"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

print_success "Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm."
    exit 1
fi

print_success "npm found: $(npm --version)"

# Install server dependencies
print_info "Installing server dependencies..."
cd server
if npm install; then
    print_success "Server dependencies installed"
else
    print_error "Failed to install server dependencies"
    exit 1
fi
cd ..

# Install client dependencies
print_info "Installing client dependencies..."
cd client
if npm install; then
    print_success "Client dependencies installed"
else
    print_error "Failed to install client dependencies"
    exit 1
fi
cd ..

# Create .env files if they don't exist
print_info "Setting up environment files..."

# Server .env
if [ ! -f "server/.env" ]; then
    cat > server/.env << 'EOF'
MONGODB_URI=mongodb://localhost:27017
DATABASE=smart_yatra
JWT_SECRET=your_jwt_secret_change_this_in_production
JWT_REFRESH_SECRET=your_refresh_secret_change_this_in_production
PORT=8000
NODE_ENV=development
EOF
    print_success "Server .env file created"
else
    print_info "Server .env file already exists"
fi

# Client .env
if [ ! -f "client/.env" ]; then
    cat > client/.env << 'EOF'
VITE_BASE_URL=http://localhost:8000/api/v1
VITE_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
EOF
    print_success "Client .env file created"
else
    print_info "Client .env file already exists"
fi

echo ""
print_success "Setup completed successfully!"
echo ""
print_info "Next steps:"
echo "1. Make sure MongoDB is running"
echo "2. Update .env files with your credentials"
echo "3. Start the server: cd server && npm run dev"
echo "4. Start the client: cd client && npm run dev"
echo ""
print_info "Default Admin Credentials:"
echo "   Email: admin@smartyatra.com"
echo "   Password: admin123"
echo ""
print_success "Happy coding! 🎉"
