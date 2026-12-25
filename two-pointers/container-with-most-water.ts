// LC 11 · Container With Most Water
function maxArea(height: number[]): number {

    // Edge case 1: Empty or single-element array
    if (height.length < 2) return 0;

    // Edge case 2: Exactly two elements
    if (height.length === 2) {
        return Math.min(height[0], height[1]);
    }

    let maxarea = 0;

    let a = 0;
    let b = height.length - 1;

    while (a < b) {

        let currentarea = (b - a) * Math.min(height[a], height[b]);

        maxarea = Math.max(currentarea, maxarea);

        if (height[a] > height[b]) {
            b--;
        } else {
            a++;
        }
    }

    return maxarea;
}
