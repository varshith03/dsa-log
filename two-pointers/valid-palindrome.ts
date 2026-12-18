function isPalindrome(s: string): boolean {

    let newstr = s.toLowerCase().split('').filter(i =>
        (i >= 'a' && i <= 'z') || (i >= '0' && i <= '9')
    );

    if (newstr.length <2) return true;

    // Create 2 pointers a, b
    // a at start index 0 and b at end index
    let a = 0;
    let b = newstr.length - 1;

    while (a <= b) {
        if (newstr[a] !== newstr[b]) {
            return false;
        }

        a++;
        b--;
    }

    return true;
}
