#!/bin/bash

# inZight End-to-End Test Script
# Tests complete viewing key functionality with real Zcash RPC

set -e  # Exit on error

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🧪 inZight End-to-End Test Suite"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Configuration
API_URL="http://localhost:3001"
RPC_URL="http://localhost:18232"
RPC_USER="zcashuser"
RPC_PASS="zcashpass"

# Test counter
TESTS_RUN=0
TESTS_PASSED=0

# Helper function to make RPC calls
rpc_call() {
    local method=$1
    shift
    local params="$@"

    curl -s -X POST $RPC_URL \
        -u $RPC_USER:$RPC_PASS \
        -H 'Content-Type: application/json' \
        -d "{\"jsonrpc\":\"2.0\",\"id\":\"test\",\"method\":\"$method\",\"params\":[$params]}" \
        | jq -r '.result'
}

# Helper function to test API endpoint
test_endpoint() {
    local name=$1
    local endpoint=$2
    local expected_field=$3

    ((TESTS_RUN++))
    echo "Test $TESTS_RUN: $name"

    local response=$(curl -s "$API_URL$endpoint")
    local success=$(echo "$response" | jq -r '.success // .status')

    if [ "$success" = "true" ] || [ "$success" = "healthy" ]; then
        if [ -n "$expected_field" ]; then
            local field_value=$(echo "$response" | jq "$expected_field")
            if [ "$field_value" != "null" ] && [ "$field_value" != "false" ] && [ -n "$field_value" ]; then
                echo "   ✅ PASS: $name"
                ((TESTS_PASSED++))
                return 0
            else
                echo "   ❌ FAIL: Expected field $expected_field not found or invalid"
                echo "   Field value: $field_value"
                return 1
            fi
        else
            echo "   ✅ PASS: $name"
            ((TESTS_PASSED++))
            return 0
        fi
    else
        echo "   ❌ FAIL: $name"
        echo "   Response: $response"
        return 1
    fi
}

# Step 1: Check server health
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📡 Step 1: Checking Server Health"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Server Health Check" "/health" ".rpcConnected"
echo ""

# Step 2: Test network endpoints
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 Step 2: Testing Network Endpoints"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

test_endpoint "Network Stats" "/api/v1/network/stats" ".data.blockHeight"
test_endpoint "Pool Distribution" "/api/v1/network/pool-distribution" ".data.transparent"
test_endpoint "Privacy Metrics" "/api/v1/privacy/metrics" ".data.privacyHealthScore"
test_endpoint "Latest Blocks" "/api/v1/blocks/latest?limit=5" ".data[0].height"
test_endpoint "Latest Transactions" "/api/v1/transactions/latest?limit=5" ".data"
test_endpoint "Price Data" "/api/v1/price" ".data.price"
echo ""

# Step 3: Generate shielded address and viewing key
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔑 Step 3: Generating Shielded Address"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Generate shielded address
ZADDR=$(rpc_call "z_getnewaddress" '"sapling"')
echo "Generated address: $ZADDR"

if [ -z "$ZADDR" ] || [ "$ZADDR" = "null" ]; then
    echo "❌ FAIL: Could not generate shielded address"
    exit 1
fi

# Export viewing key
VIEWING_KEY=$(rpc_call "z_exportviewingkey" "\"$ZADDR\"")
echo "Exported viewing key: ${VIEWING_KEY:0:40}..."

if [ -z "$VIEWING_KEY" ] || [ "$VIEWING_KEY" = "null" ]; then
    echo "❌ FAIL: Could not export viewing key"
    exit 1
fi

echo ""

# Step 4: Send funds to shielded address
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💰 Step 4: Sending Funds to Shielded Address"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Get transparent address with funds
TADDR=$(rpc_call "listaddressgroupings" | jq -r '.[0][0][0]')
echo "From transparent address: $TADDR"

# Check balance
TBALANCE=$(rpc_call "getbalance")
echo "Transparent balance: $TBALANCE ZEC"

if [ "$(echo "$TBALANCE < 0.001" | bc)" -eq 1 ]; then
    echo "⚠️  Insufficient balance for test. Mining blocks..."
    rpc_call "generate" "10" > /dev/null
    TBALANCE=$(rpc_call "getbalance")
    echo "New balance: $TBALANCE ZEC"
fi

# Send to shielded address
echo "Sending 0.5 ZEC to shielded address..."
OPID=$(rpc_call "z_sendmany" "\"$TADDR\", [{\"address\":\"$ZADDR\",\"amount\":0.5}], 1, 0.00015")
echo "Operation ID: $OPID"

if [ -z "$OPID" ] || [ "$OPID" = "null" ]; then
    echo "❌ FAIL: Could not initiate transaction"
    exit 1
fi

# Wait for operation to complete
echo "Waiting for proof generation (10 seconds)..."
sleep 10

# Check operation status
STATUS=$(rpc_call "z_getoperationstatus" "[\"$OPID\"]" | jq -r '.[0].status')
echo "Operation status: $STATUS"

if [ "$STATUS" = "success" ]; then
    TXID=$(rpc_call "z_getoperationstatus" "[\"$OPID\"]" | jq -r '.[0].result.txid')
    echo "✅ Transaction successful: $TXID"

    # Mine block to confirm transaction
    echo "Mining block to confirm transaction..."
    rpc_call "generate" "1" > /dev/null
    echo "✅ Block mined"
else
    echo "⚠️  Operation status: $STATUS"
    rpc_call "z_getoperationstatus" "[\"$OPID\"]"
fi

echo ""

# Step 5: Test viewing key import
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 Step 5: Testing Viewing Key Import"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

((TESTS_RUN++))
IMPORT_RESPONSE=$(curl -s -X POST "$API_URL/api/v1/viewing-keys/import" \
    -H "Content-Type: application/json" \
    -d "{\"viewingKey\":\"$VIEWING_KEY\",\"label\":\"Test Key\"}")

IMPORT_SUCCESS=$(echo "$IMPORT_RESPONSE" | jq -r '.success')

if [ "$IMPORT_SUCCESS" = "true" ]; then
    echo "✅ PASS: Viewing key import"
    ((TESTS_PASSED++))
else
    echo "❌ FAIL: Viewing key import"
    echo "Response: $IMPORT_RESPONSE"
fi

echo ""

# Step 6: Test balance query
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💵 Step 6: Testing Balance Query"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

((TESTS_RUN++))
BALANCE_RESPONSE=$(curl -s -X POST "$API_URL/api/v1/viewing-keys/balance" \
    -H "Content-Type: application/json" \
    -d "{\"viewingKey\":\"$VIEWING_KEY\"}")

BALANCE_SUCCESS=$(echo "$BALANCE_RESPONSE" | jq -r '.success')
BALANCE=$(echo "$BALANCE_RESPONSE" | jq -r '.data.balance')

echo "Balance response: $BALANCE ZEC"

if [ "$BALANCE_SUCCESS" = "true" ] && [ "$(echo "$BALANCE >= 0" | bc)" -eq 1 ]; then
    echo "✅ PASS: Balance query (Balance: $BALANCE ZEC)"
    ((TESTS_PASSED++))
else
    echo "❌ FAIL: Balance query"
    echo "Response: $BALANCE_RESPONSE"
fi

echo ""

# Step 7: Test transaction history
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📜 Step 7: Testing Transaction History"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

((TESTS_RUN++))
TX_RESPONSE=$(curl -s -X POST "$API_URL/api/v1/viewing-keys/transactions" \
    -H "Content-Type: application/json" \
    -d "{\"viewingKey\":\"$VIEWING_KEY\",\"limit\":10}")

TX_SUCCESS=$(echo "$TX_RESPONSE" | jq -r '.success')
TX_COUNT=$(echo "$TX_RESPONSE" | jq -r '.data | length')

echo "Transaction count: $TX_COUNT"

if [ "$TX_SUCCESS" = "true" ]; then
    echo "✅ PASS: Transaction history query"
    ((TESTS_PASSED++))

    if [ "$TX_COUNT" -gt 0 ]; then
        echo "   Transactions found: $TX_COUNT"
        echo "$TX_RESPONSE" | jq -r '.data[0]' | head -10
    fi
else
    echo "❌ FAIL: Transaction history query"
    echo "Response: $TX_RESPONSE"
fi

echo ""

# Final Results
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Test Results"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Tests Run: $TESTS_RUN"
echo "Tests Passed: $TESTS_PASSED"
echo "Tests Failed: $((TESTS_RUN - TESTS_PASSED))"
echo ""

if [ "$TESTS_PASSED" -eq "$TESTS_RUN" ]; then
    echo "✅ ALL TESTS PASSED!"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🎉 inZight is fully functional!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    exit 0
else
    echo "❌ SOME TESTS FAILED"
    echo ""
    echo "Please review the failures above and fix them."
    exit 1
fi
