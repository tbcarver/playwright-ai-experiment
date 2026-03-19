# Test Plan for RUN-150: Items not removed from recently carousel after marked as Sold

## Objective
Verify that items marked as 'Sold' are automatically removed from the 'Recently Viewed' carousel on Product Detail Pages (PDPs) and Search Component.

## Scenarios

### Scenario 1: Verify Purchased Item is Removed from Recently Viewed (Happy Path)
- **Assumptions:** User is logged in and using the staging site.
- **Steps:**
  1. Login to the staging site using test credentials.
  2. Navigate to PDP 1 (Item A).
  3. Navigate to PDP 2 (Item B).
  4. Observe the 'Recently Viewed' carousel on PDP 2.
- **Expected Outcome (Intermediate):**
  - Item A should be visible in the 'Recently Viewed' carousel on PDP 2.
- **Steps Continued:**
  5. Go back to PDP 1 (Item A).
  6. Add Item A to the cart.
  7. Proceed to checkout and complete the purchase.
  8. Once the order is confirmed, navigate to PDP 2 (Item B) again.
  9. Observe the 'Recently Viewed' carousel.
- **Expected Outcome (Final):**
  - Item A should **NOT** be visible in the 'Recently Viewed' carousel on PDP 2.

### Scenario 2: Verify "Coming Soon" and "Retail Active" items remain visible (Edge Case)
- **Assumptions:** There are items with status "Coming Soon" and "Retail Active".
- **Steps:**
  1. Visit PDP of a "Coming Soon" + "Retail Active" item.
  2. Visit another PDP and observe the carousel.
- **Expected Outcome:**
  - The "Coming Soon" + "Retail Active" item should remain visible in the 'Recently Viewed' carousel.

### Scenario 3: Verify Other Hold Statuses result in removal (Edge Case)
- **Assumptions:** There are items with other hold statuses or non-purchasable products.
- **Steps:**
  1. Visit PDP of a non-purchasable item (if visitable) or simulate a hold status.
  2. Observe the 'Recently Viewed' carousel on another page.
- **Expected Outcome:**
  - The item should be removed from the carousel.

## Success Criteria
- Purchased items are consistently removed from the 'Recently Viewed' carousel across PDPs and the Search Component.
- "Coming Soon" and "Retail Active" items stay visible as per requirements.
- The carousel updates correctly without manual refresh of the Recently Viewed state by the user.
