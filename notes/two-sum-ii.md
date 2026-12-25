# Two Sum II - Input Array Is Sorted (LC 167, Medium)

**Pattern:** two pointers (sorted input)

## Approach: two pointers from both ends
Because the array is sorted, the sum of the two ends tells you which pointer to move.
Start `a` at index 0 and `b` at the last index.
- If `numbers[a] + numbers[b] > target`, the sum is too big, so move `b` left.
- If it is too small, move `a` right.
- On a match, return the 1-based indices `[a + 1, b + 1]`.

## Complexity
- Time: O(n), each step moves `a` or `b` inward, so the loop runs at most n times
- Space: O(1), only two indices

## Notes
- The problem guarantees exactly one solution, so the loop can return as soon as it finds the pair.
- The `return []` at the end is only a fallback for inputs with no valid pair.
