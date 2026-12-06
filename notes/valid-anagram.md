# Valid Anagram (Easy)

**Pattern:** arrays & hashing

If the lengths differ, it cannot be an anagram. Otherwise both strings must have identical character counts.

## Approach 1: hashmap (`isAnagram`)
Count every character of `s` in a `Map`. Then walk `t`: each character must exist in the map with a count above 0; decrement it. A missing or exhausted character means `false`. Equal lengths guarantee every count ends at 0.
- Time: O(n)
- Space: O(k), k = distinct characters
- Works for any character set (Unicode included).

## Approach 2: 26-slot array (`isAnagram26`)
Use an array of 26 counters indexed by `charCode - 97`. For each position, increment for `s[i]` and decrement for `t[i]` in the same loop. If every counter is 0 at the end, it is an anagram.
- Time: O(n)
- Space: O(1), constant 26 slots
- Faster in practice (no hashing), but assumes lowercase a-z only.

## Takeaway
Use the array when the alphabet is fixed and small; use the hashmap when it is not.
