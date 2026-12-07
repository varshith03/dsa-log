function topKFrequent(nums: number[], k: number): number[] {
    const map = new Map<number, number>();

    // Count frequency
    for (const ele of nums) {
        map.set(ele, (map.get(ele) || 0) + 1);
    }

    // Sort by frequency (descending)
    const sorted = Array.from(map.entries())
        .sort((a, b) => b[1] - a[1]);

    // Return top K elements
    return sorted.slice(0, k).map(item => item[0]);
}
