// Solution 1: hashmap of character counts
function isAnagram(s: string, t: string): boolean {

    if (s.length !== t.length) return false;

    const map = new Map<string, number>();

    // Insert all characters from s
    for (let i = 0; i < s.length; i++) {
        map.set(s[i], (map.get(s[i]) || 0) + 1);
    }

    // Check characters from t
    for (let i = 0; i < t.length; i++) {
        const ele = t[i];

        if (map.has(ele) && map.get(ele)! > 0) {
            map.set(ele, map.get(ele)! - 1);
        } else {
            return false;
        }
    }

    return true;
}

// Solution 2: fixed 26-slot count array (lowercase a-z only)
function isAnagram26(s: string, t: string): boolean {
    if (s.length !== t.length) return false;

    const count = new Array(26).fill(0);

    for (let i = 0; i < s.length; i++) {
        count[s.charCodeAt(i) - 97]++;
        count[t.charCodeAt(i) - 97]--;
    }

    return count.every(value => value === 0);
}
