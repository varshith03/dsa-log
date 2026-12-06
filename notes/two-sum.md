# Two Sum (Easy)

**Pattern:** arrays & hashing

## Approach: one-pass hashmap
Walk the array once. For each `nums[i]`, compute the complement `target - nums[i]`.
If the complement is already in the map, its stored index and `i` are the answer.
Otherwise store `nums[i] -> i` and continue.

Checking before inserting means an element is never paired with itself.

## Complexity
- Time: O(n)
- Space: O(n)

## Notes
- Brute force (two nested loops) is O(n^2); the map trades memory for speed.
