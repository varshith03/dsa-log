function isValid(s: string): boolean {
    const stack: string[] = [];

    const brackets = new Map<string, string>()
        .set(')', '(')
        .set('}', '{')
        .set(']', '[');

    const charArr = s.split('');

    for (const item of charArr) {

        if (item === '(' || item === '{' || item === '[') {
            stack.push(item);
            continue;
        }

        if (stack.length > 0) {
            const openBrac = brackets.get(item);

            if (stack[stack.length - 1] === openBrac) {
                stack.pop();
            } else {
                return false;
            }
        } else {
            return false;
        }
    }

    return stack.length === 0;
}
