# Valid Palindrome (Easy)

**Pattern:** two pointers

## v1: filter, then compare
Lowercase the string and keep only letters and digits.
Then compare the filtered array from both ends with two pointers `a` and `b`.
Any mismatch returns `false`.

## v2: two pointers on the original string
Move `a` and `b` inward over the original string, skipping any character that is not alphanumeric.
Compare the two current characters case-insensitively, and stop on the first mismatch.
No filtered copy is built.

## Complexity
- v1 Time: O(n), Space: O(n) for the filtered array
- v2 Time: O(n), Space: O(1)

## Notes
- v2 avoids the extra array. The regex test runs on single characters, so it stays O(1) per step.
