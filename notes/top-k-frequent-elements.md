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

## v2: bucket sort by frequency
Implemented in `arrays-hashing/top-k-frequent-elements-v2.ts`.
Count frequencies in a map, then put each number into `bucket[count]`. A count can be at most `n`, so the buckets array has `n + 1` slots.
Walk the buckets from highest count down and collect numbers until there are `k`.

## v2 Complexity
- Time: O(n), one pass to count, one pass to bucket, and at most one pass over the buckets
- Space: O(n) for the map and buckets
