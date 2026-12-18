# 3Sum (Medium)

**Pattern:** two pointers (after sorting)

## Approach: sort, fix one number, two-pointer scan for the rest
Sort the array so duplicates sit next to each other and the two-pointer scan has a direction to move.
Fix `nums[a]` as the first element of a triplet, then scan `b = a + 1` and `c = n - 1` towards each other.
If the sum is too small, move `b` right; too large, move `c` left; on a match, record it and move both pointers.

## Dedup
- Skip `a` when it equals the previous value, so each fixed number is handled once.
- After a match, skip `b` values equal to the previous `b`, so the same pair isn't recorded twice.

## Early exit
- Once `nums[a] > 0`, every later sum is positive, so stop the outer loop.

## Complexity
- Time: O(n²), sort is O(n log n) and the nested scan is O(n²)
- Space: O(1) extra, not counting the output (sorting in place)

## Notes
- Sorting mutates the input array. Copy it first if the caller needs the original order.
