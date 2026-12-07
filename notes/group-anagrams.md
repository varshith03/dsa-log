# Group Anagrams (Medium)

**Pattern:** arrays & hashing

## Approach: sorted-string key
Anagrams become identical when their characters are sorted, so use the sorted string as a map key.
For each string, sort its characters, look up that key (creating an empty list if missing), and push the original string.
The map's values are the groups.

## Complexity
- Time: O(n * k log k), n strings of max length k
- Space: O(n * k)

## Notes
- A 26-slot character-count key avoids the sort and gives O(n * k) time.
