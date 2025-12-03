#!/bin/bash

echo "Checking for bad practices..."
EXIT_CODE=0

# Check for @ts-ignore
if grep -r "@ts-ignore" src; then
  echo "❌ Found @ts-ignore usage. Please remove it."
  EXIT_CODE=1
fi

# Check for @ts-expect-error
if grep -r "@ts-expect-error" src; then
  echo "❌ Found @ts-expect-error usage. Please remove it."
  EXIT_CODE=1
fi

# Check for eslint-disable
if grep -r "eslint-disable" src; then
  echo "❌ Found eslint-disable usage. Please remove it."
  EXIT_CODE=1
fi

# Check for 'any' type in .ts files (simple grep, might have false positives but good for strictness)
# Exclude node_modules and dist
if grep -r ": any" src --include="*.ts" --include="*.tsx"; then
  echo "❌ Found explicit 'any' type usage. Please use specific types."
  EXIT_CODE=1
fi

if [ $EXIT_CODE -eq 0 ]; then
  echo "✅ No bad practices found."
fi

exit $EXIT_CODE
