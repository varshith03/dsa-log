# Top K Frequent Elements (Medium)

**Pattern:** arrays & hashing

## Approach: frequency map + sort
Count occurrences of each number in a hashmap.
Sort the (number, count) entries by count descending and take the first `k` numbers.

## Complexity
- Time: O(n log n), dominated by the sort
- Space: O(n)

## Notes
- Bucket sort by frequency (index = count) brings this to O(n).
