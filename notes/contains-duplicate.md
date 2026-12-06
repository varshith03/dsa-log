# Contains Duplicate (Easy)

**Pattern:** arrays & hashing

## Approach: hashset
Walk the array once, keeping a set of values seen so far.
If the current value is already in the set, a duplicate exists, so return `true`.
Otherwise add it and continue. Reaching the end means all values are distinct.

## Complexity
- Time: O(n)
- Space: O(n)

## Notes
- Sorting first is O(n log n) time with O(1) extra space, a trade-off if memory matters.
