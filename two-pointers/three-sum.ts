function threeSum(nums: number[]): number[][] {
    nums.sort((a, b) => a - b);
    const res: number[][] = [];
    const n = nums.length;

    for (let a = 0; a < n - 2; a++) {
        if (nums[a] > 0) break;                        // smallest is positive, so the sum can't be 0
        if (a > 0 && nums[a] === nums[a - 1]) continue; // skip repeated fixed number

        let b = a + 1, c = n - 1;
        while (b < c) {
            const sum = nums[a] + nums[b] + nums[c];
            if (sum < 0) {
                b++;
            } else if (sum > 0) {
                c--;
            } else {
                res.push([nums[a], nums[b], nums[c]]);
                b++;
                c--;
                while (b < c && nums[b] === nums[b - 1]) b++; // skip repeated b after a match
            }
        }
    }
    return res;
}
