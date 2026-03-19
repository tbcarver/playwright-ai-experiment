# Test Plan for RUN-1429: Saved Search Loading Logo Overlap Fix

## Objective
Verify that the 'Saved Searches' pop-up on the 'Following' page does not overlap with the Fashionphile loading logo.

## Scenarios

### Scenario 1: Verify Saved Searches Pop-up on Following Page (Happy Path)
- **Assumptions:** User is logged in and has a fresh session.
- **Steps:**
  1. Sign in to the staging site.
  2. Navigate to the 'Following' page: `https://staging.fashionphile.com/pages/following`.
  3. Observe the loading state (FP logo) and the appearance of the pink 'Saved Searches' pop-up.
- **Expected Outcome:**
  - The loading logo (spinner) should appear first.
  - The 'Saved Searches' pop-up should appear without overlapping the loading logo or any other UI elements.
  - The pop-up should be clearly visible and functional.

### Scenario 2: Verify Mobile View (Edge Case)
- **Assumptions:** User is logged in and using a mobile device (emulated).
- **Steps:**
  1. Set viewport to mobile (e.g., iPhone 13).
  2. Navigate to `https://staging.fashionphile.com/pages/following`.
  3. Observe the loading state and the 'Saved Searches' pop-up.
- **Expected Outcome:**
  - The pop-up should be responsive and correctly positioned on smaller screens.
  - No overlap between the loading logo and the pop-up on mobile view.

### Scenario 3: Rapid Page Reload (Edge Case)
- **Assumptions:** User is logged in and on the 'Following' page.
- **Steps:**
  1. Refresh the 'Following' page multiple times in quick succession.
  2. Observe the loading and pop-up behavior during each reload.
- **Expected Outcome:**
  - The loading logo and pop-up should maintain their correct relative positions even during frequent reloads.
  - No flickering or temporary overlaps should occur.

## Success Criteria
- No visual overlap between the loading logo and the 'Saved Searches' pop-up is observed in any scenario.
- The UI elements are correctly layered according to their intended design.
