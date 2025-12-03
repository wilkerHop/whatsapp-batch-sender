#!/bin/bash

echo "Running Health Checks..."

# 1. Run Unit Tests
echo "Step 1: Running Unit Tests..."
npm test
if [ $? -ne 0 ]; then
  echo "❌ Tests failed."
  exit 1
fi

# 2. Run Linting
echo "Step 2: Running Linting..."
npm run lint
if [ $? -ne 0 ]; then
  echo "❌ Linting failed."
  exit 1
fi

# 3. Run Type Checking
echo "Step 3: Running Type Checking..."
npx tsc --noEmit
if [ $? -ne 0 ]; then
  echo "❌ Type checking failed."
  exit 1
fi

# 4. Check Bad Practices
echo "Step 4: Checking Bad Practices..."
bash scripts/check-bad-practices.sh
if [ $? -ne 0 ]; then
  echo "❌ Bad practices found."
  exit 1
fi

# 5. Check Test Coverage (Basic existence check)
echo "Step 5: Verifying Test Existence..."
# Simple check: Ensure at least one .test.ts file exists for utils
if ! ls src/utils/*.test.ts >/dev/null 2>&1; then
  echo "❌ No unit tests found in src/utils."
  exit 1
fi

echo "✅ All health checks passed!"
exit 0
