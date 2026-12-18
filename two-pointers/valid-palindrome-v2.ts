function isPalindrome(s: string): boolean {

    let a = 0;
    let b = s.length - 1;

    while (a <= b) {

        if (!/[a-zA-Z0-9]/.test(s[a])) {
            a++;
            continue;
        }

        if (!/[a-zA-Z0-9]/.test(s[b])) {
            b--;
            continue;
        }

        if (s[a].toLowerCase() !== s[b].toLowerCase()) {
            return false;
        }

        a++;
        b--;
    }

    return true;
}
