#!/bin/bash

# 🔍 Elastic APM Integration Test Script
# This script tests all controllers and generates traces in your APM dashboard

echo "🚀 Testing Elastic APM Integration..."
echo "📊 Service: nestjs-apm"
echo "🌐 APM Dashboard: http://localhost:8200 (or your APM dashboard)"
echo ""

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

# Function to test an endpoint and show APM context
test_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3
    local data=$4
    
    echo -e "${BLUE}Testing:${NC} ${method} ${endpoint} - ${description}"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X GET "${BASE_URL}${endpoint}")
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X POST "${BASE_URL}${endpoint}" \
                   -H "Content-Type: application/json" \
                   -d "${data}")
    elif [ "$method" = "PUT" ]; then
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X PUT "${BASE_URL}${endpoint}" \
                   -H "Content-Type: application/json" \
                   -d "${data}")
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X DELETE "${BASE_URL}${endpoint}")
    fi
    
    # Extract HTTP status code
    status_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
    
    if [[ $status_code -ge 200 && $status_code -lt 300 ]]; then
        echo -e "${GREEN}✅ Success${NC} - HTTP ${status_code}"
        echo -e "   📈 APM Traces: HTTP request + Custom spans + Database queries"
    elif [[ $status_code -ge 400 && $status_code -lt 500 ]]; then
        echo -e "${YELLOW}⚠️  Client Error${NC} - HTTP ${status_code}"
        echo -e "   📈 APM Traces: HTTP request + Error spans"
    else
        echo -e "${RED}❌ Server Error${NC} - HTTP ${status_code}"
        echo -e "   📈 APM Traces: HTTP request + Error spans + Exception capture"
    fi
    echo ""
    
    # Brief pause to let APM process the trace
    sleep 0.5
}

echo -e "${YELLOW}📋 Testing All Controllers with APM Tracing:${NC}"
echo ""

# Test AppController endpoints
echo -e "${BLUE}🏠 AppController (Health Check):${NC}"
test_endpoint "GET" "/" "Health check with APM tracing"

# Test ProductController endpoints  
echo -e "${BLUE}📦 ProductController:${NC}"
test_endpoint "GET" "/products" "Get all products with APM spans"
test_endpoint "POST" "/products" "Create product with APM tracing" '{"name":"Test Product","price":29.99}'

# Test UserController endpoints
echo -e "${BLUE}👥 UserController (Full CRUD with APM):${NC}"
test_endpoint "GET" "/users" "Get all users + service layer spans"
test_endpoint "POST" "/users" "Create user with full APM tracing" '{"name":"APM Test User","email":"apm-test@example.com"}'

# Test some error cases to see error tracing
echo -e "${BLUE}🔍 Error Tracing Tests:${NC}"
test_endpoint "GET" "/users/nonexistent" "Test 404 error tracing"
test_endpoint "GET" "/users/email/nonexistent@test.com" "Test not found error with APM"

echo ""
echo -e "${GREEN}🎉 APM Integration Test Complete!${NC}"
echo ""
echo -e "${YELLOW}📊 What You Should See in Your APM Dashboard:${NC}"
echo ""
echo -e "${BLUE}🔍 Transaction Types:${NC}"
echo "  • 'request' - HTTP requests (auto-instrumented)"
echo "  • Custom spans for each controller method"
echo "  • Database spans (TypeORM auto-instrumented)"
echo ""
echo -e "${BLUE}📈 Span Hierarchy:${NC}"
echo "  HTTP Request (transaction)"
echo "  ├── AppController.getHello (custom span)"
echo "  │   └── app.getHello (nested span)"
echo "  ├── UserController.findAll (custom span)" 
echo "  │   ├── users.findAll (nested span)"
echo "  │   └── UserService.findAll (service span)"
echo "  └── Database Query (auto-instrumented)"
echo ""
echo -e "${BLUE}🏷️ Labels to Filter By:${NC}"
echo "  • operation.type: 'database.query', 'database.insert', etc."
echo "  • entity.name: 'user', 'product'"
echo "  • controller: 'users', 'products', 'app'"
echo "  • service: 'UserService'"
echo ""
echo -e "${YELLOW}⏰ Note:${NC} APM traces may take 10-30 seconds to appear in your dashboard."
echo -e "${YELLOW}🔗 APM Dashboard:${NC} Check your APM interface for the 'nestjs-apm' service."
