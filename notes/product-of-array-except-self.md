# Product of Array Except Self (Medium)

**Pattern:** arrays & hashing (prefix / suffix products)

## Approach: two passes, no division
Use the output array to hold prefix products first: `ans[i]` is the product of everything before `i`.
Then walk right to left with a running `suffix` (product of everything after `i`) and multiply it into `ans[i]`.
Each `ans[i]` ends up as prefix × suffix, which is the product of all other elements.

## Complexity
- Time: O(n), two linear passes
- Space: O(1) extra besides the output array

## Notes
- Dividing the total product by `nums[i]` fails when a zero is present, which is why prefix and suffix products are used instead.
