function twoSum(numbers: number[], target: number): number[] {
    let a = 0;
    let b = numbers.length - 1;

    while (a < b) {
        const sum = numbers[a] + numbers[b];

        if (sum > target) {
            b--;
        } else if (sum < target) {
            a++;
        } else {
            return [a + 1, b + 1];
        }
    }

    return [];
}
