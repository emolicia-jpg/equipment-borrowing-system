# Mutation Testing Report

## Mutation Test 1: Due Date Validation
- **File:** `utils/validation.js`
- **Mutation:** Changed the due-date comparison operator from `<` to `>`.
- **Expected Result:** Tests should detect an incorrect due-date validation.
- **Actual Result:** 5 tests failed.
- **Status:** Detected successfully.
- **Action:** Restored the original `<` operator.

## Mutation Test 2: Equipment Validation
- **File:** `utils/validation.js`
- **Mutation:** Temporarily commented out the equipment validation error.
- **Expected Result:** Tests should detect a request without equipment.
- **Actual Result:** 2 tests failed.
- **Status:** Detected successfully.
- **Action:** Restored the equipment validation.

## Mutation Test 3: Start Date Validation
- **File:** `utils/validation.js`
- **Mutation:** Changed `!data.requested_start_date` to `data.requested_start_date`.
- **Expected Result:** Tests should detect incorrect start-date validation.
- **Actual Result:** 7 tests failed.
- **Status:** Detected successfully.
- **Action:** Restored the original condition.

## Final Verification
- **Test Files:** 2 passed
- **Total Tests:** 20 passed
- **Result:** All tests passed after restoring the original code.