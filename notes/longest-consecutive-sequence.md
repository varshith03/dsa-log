# Longest Consecutive Sequence (Medium)

**Pattern:** arrays & hashing

## Approach: hash set, count only from sequence starts
Put all numbers in a set for O(1) lookups.
For each number, skip it unless `ele - 1` is missing; that makes it the start of a run.
From a start, keep walking `current + 1` while it exists and track the longest run.
Each number is visited at most twice overall, once as a loop element and once inside a walk from its run's start.

## Complexity
- Time: O(n), each element is part of at most one run walk
- Space: O(n) for the set

## Notes
- The `has(ele - 1)` check is what keeps this linear. Without it, every element would start its own walk and the worst case becomes O(n^2).
- Sorting first gives O(n log n), which is simpler but doesn't meet the problem's O(n) requirement.
