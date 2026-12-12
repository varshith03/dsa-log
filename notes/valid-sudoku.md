# Valid Sudoku (Medium)

**Pattern:** arrays & hashing

## Approach: check each filled cell against its row, column and box
For every filled cell, check the rest of its row (`f1`), the rest of its column (`f2`), and the rest of its 3x3 box (`f3`) for the same digit.
Rows and columns only look forward (`k > j`, `k > i`), since a duplicate pair is found once from its earlier cell.
The box check scans all nine cells and skips the current one, so it catches duplicates in both directions.
Any match returns `false`; a full scan with no match returns `true`.

## Complexity
- Time: O(1) for the fixed 9x9 board, at most 81 cells × 27 comparisons
- Space: O(1)

## Notes
- A set per row, column and box (one pass, O(81) space) is the common alternative. It does the same checks with one pass over the board.
