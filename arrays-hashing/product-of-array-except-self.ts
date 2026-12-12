function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const ans: number[] = new Array(n);

  // Pass 1: prefix product (product of all elements before i)
  ans[0] = 1;
  for (let i = 1; i < n; i++) {
    ans[i] = nums[i - 1] * ans[i - 1];
  }

  // Pass 2: multiply by suffix product (product of all elements after i)
  let suffix = nums[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    ans[i] = suffix * ans[i];
    suffix = suffix * nums[i];
  }

  return ans;
}
