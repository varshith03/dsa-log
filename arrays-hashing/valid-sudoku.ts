var isValidSudoku = function(board: string[][]): boolean {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] === '.') continue;

            if (f1(board, i, j) || f2(board, i, j) || f3(board, i, j)) {
                return false;
            }
        }
    }
    return true;
};

function f1(board: string[][], i: number, j: number): boolean {
    for (let k = j + 1; k < 9; k++) {
        if (board[i][k] === board[i][j]) {
            return true;
        }
    }
    return false;
}

function f2(board: string[][], i: number, j: number): boolean {
    for (let k = i + 1; k < 9; k++) {
        if (board[k][j] === board[i][j]) {
            return true;
        }
    }
    return false;
}

function f3(board: string[][], i: number, j: number): boolean {
    let startI = Math.floor(i / 3) * 3;
    let startJ = Math.floor(j / 3) * 3;

    for (let a = startI; a < startI + 3; a++) {
        for (let b = startJ; b < startJ + 3; b++) {
            if (a === i && b === j) continue;

            if (board[a][b] === board[i][j]) {
                return true;
            }
        }
    }
    return false;
}
