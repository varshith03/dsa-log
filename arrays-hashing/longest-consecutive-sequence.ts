function longestConsecutive(nums: number[]): number {
    if (nums.length === 0) return 0;

    const newArray = new Set(nums);
    let result = 0;

    for (const ele of newArray) {
        // Only start counting if previous number doesn't exist
        if (!newArray.has(ele - 1)) {
            let count = 1;
            let current = ele;

            while (newArray.has(current + 1)) {
                count++;
                current++;
            }

            result = Math.max(result, count);
        }
    }

    return result;
}
