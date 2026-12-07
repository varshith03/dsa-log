function groupAnagrams(strs: string[]): string[][] {
    // 1. Create a map where key = sorted string, value = array of original strings
    const map = new Map<string, string[]>();

    // 2. Iterate through each original string
    for (const ele of strs) {
        // 3. Sort the characters of the string to create the key
        const sortedKey = ele.split('').sort().join('');

        // 4. If the sorted key isn't in the map yet, initialize an empty array
        if (!map.has(sortedKey)) {
            map.set(sortedKey, []);
        }

        // 5. Always push the original string into the array for that sorted key
        map.get(sortedKey)!.push(ele);
    }

    // 6. Convert the map's values iterator into an array and return it
    return Array.from(map.values());
}
