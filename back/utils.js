export function canDoThisMove(grid,data) {
    if (grid[0][data]) {
        return false;
    }
    console.log(grid)
    console.log(grid[0][data])
    console.log(data)
    return true;
}

export function addToGrid(grid, col, turn) {
    
    for (let i = 5; i >= 0; i--) {
        if (grid[i][col] === 0) {
            grid[i][col] = turn;
            break;
        }
    }
    return grid

}

export function checkCanNotDo(grid) {
    for (let i = 0; i < 7; i++) {
        if (!grid[0][i]) {
            return false;
        }
    }
    return true;
}



export function nextMove(move) {
    return move === 'r' ? 'y'  : 'r'  
}


export function checkBoard(grid, turn) {
    for (let i = 0; i < 6; i++) {
        for (let c = 0; c < 7; c++) {
            if (grid[i][c] == turn) {
                if (helper(grid,0, [1, 1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [1, 0], i, c, grid[i][c])) return true;
                if (helper(grid,0, [1, -1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [0, 1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [-1, 1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [-1, -1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [0, -1], i, c, grid[i][c])) return true;
                if (helper(grid,0, [-1, 0], i, c, grid[i][c])) return true;
            }
        }
    }

    return false;
}


export function helper(grid, tot, dir, x, y, color) {
    if ((x < 0) || (x > 5) || (y < 0) || (y > 6)) {
        return false;
    }

    if (grid[x][y] == color) {
        tot++;

        if (tot == 4) {
            return true;
        }

        return helper(grid,tot, dir, x + dir[0], y + dir[1], color);
    }

    return false;
}