function topKFrequent(nums: number[], k: number): number[] {
    const map = new Map<number, number>();

    // 1. Count frequency
    for (const ele of nums) {
        map.set(ele, (map.get(ele) || 0) + 1);
    }

    // 2. Create buckets
    const bucket: number[][] = Array.from(
        { length: nums.length + 1 },
        () => []
    );

    // 3. Store numbers at their frequency index
    for (const [ele, freq] of map.entries()) {
        bucket[freq].push(ele);
    }

    // 4. Traverse backwards and collect top K
    const result: number[] = [];

    for (let i = bucket.length - 1; i >= 0; i--) {
        for (const ele of bucket[i]) {
            result.push(ele);

            if (result.length === k) {
                return result;
            }
        }
    }

    return result;
}
