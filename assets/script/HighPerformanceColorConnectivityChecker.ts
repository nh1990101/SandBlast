import { _decorator, Component, Node } from 'cc';
import { GridCell } from './GridCell';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;
export type Position = [number, number]; // [row, col]
type Coordinate = [number, number];
type Color = number | null;
@ccclass('HighPerformanceColorConnectivityChecker')
export class HighPerformanceColorConnectivityChecker {

    private grid: Color[][];
    private readonly rows: number;
    private readonly cols: number;

    constructor(grid: GridCell[], row: number, col: number) {

        this.rows = row;
        this.cols = col; // 85x85网格
        this.updateData(grid)
        // this.grid = grid;
        this.validateGrid();
    }
    updateData(grid: GridCell[]) {
        this.grid = []
        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = []
            var arr = this.grid[r]
            for (let c = 0; c < this.cols; c++) {
                let idx = c + r * this.rows;
                let cell = grid[idx]
                if (cell) {
                    arr[c] = cell.color;
                } else {
                    arr[c] = null;
                }
            }
        }

    }
    // 主入口方法
    public findPerfectConnections(): { color: number; cells: Position[] }[] {
        const results: { color: number; cells: Position[] }[] = [];
        const colorSet = this.getNonEmptyColors();

        for (const color of colorSet) {
            // 快速验证两端是否存在该颜色
            if (!this.hasColorOnBothEnds(color)) continue;

            // 查找所有连通区域（包含完整8邻域连接）
            const components = this.findConnectedComponents(color);

            // 筛选跨边界的连通区域
            for (const component of components) {
                if (this.isCrossingComponent(component)) {
                    results.push({
                        color,
                        cells: component // 包含所有8邻域相连的同色格子
                    });
                }
            }
        }

        return results;
    }

    // 获取所有非空颜色（去重）
    private getNonEmptyColors(): Set<number> {
        const colors = new Set<number>();
        for (const row of this.grid) {
            for (const color of row) {
                if (color !== null) colors.add(color);
            }
        }
        return colors;
    }

    // 检查颜色是否同时存在于第一列和最后一列（非null）
    private hasColorOnBothEnds(color: number): boolean {
        let hasFirst = false, hasLast = false;
        for (let r = 0; r < this.rows; r++) {
            if (this.grid[r][0] === color) hasFirst = true;
            if (this.grid[r][this.cols - 1] === color) hasLast = true;
            if (hasFirst && hasLast) return true; // 提前退出
        }
        return false;
    }

    // 使用BFS查找完整连通区域（8邻域）
    private findConnectedComponents(color: number): Position[][] {
        const visited = Array.from({ length: this.rows }, () =>
            new Array(this.cols).fill(false));
        const components: Position[][] = [];

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c] === color && !visited[r][c]) {
                    components.push(this.bfs(r, c, color, visited));
                }
            }
        }

        return components;
    }

    // 8邻域BFS搜索
    private bfs(startR: number, startC: number, color: number, visited: boolean[][]): Position[] {
        const queue: Position[] = [[startR, startC]];
        const component: Position[] = [];
        visited[startR][startC] = true;

        while (queue.length > 0) {
            const [r, c] = queue.shift()!;
            component.push([r, c]);

            // 8方向搜索
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue; // 跳过自身

                    const nr = r + dr, nc = c + dc;
                    if (this.isValidPosition(nr, nc) &&
                        this.grid[nr][nc] === color &&
                        !visited[nr][nc]) {
                        visited[nr][nc] = true;
                        queue.push([nr, nc]);
                    }
                }
            }
        }

        return component;
    }

    // 验证连通区域是否跨边界
    private isCrossingComponent(component: Position[]): boolean {
        let hasFirst = false, hasLast = false;
        for (const [_, c] of component) {
            if (c === 0) hasFirst = true;
            if (c === this.cols - 1) hasLast = true;
            if (hasFirst && hasLast) return true;
        }
        return false;
    }

    private isValidPosition(r: number, c: number): boolean {
        return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
    }

    private validateGrid(): void {
        if (this.rows !== 85 || this.cols !== 85) {
            throw new Error("必须使用85x85网格");
        }
    }
    public static findConnectedColors(grids: GridCell[], rows: number, cols: number): Position[] {
        // Step 1: 将一维数组转换为二维网格
        const grid: number[][] = [];
        for (let r = 0; r < rows; r++) {
            grid[r] = [];
            for (let c = 0; c < cols; c++) {
                const idx = r * cols + c; // 行优先转换
                grid[r][c] = grids[idx]?.color ?? 0; // 默认 0 表示无颜色
            }
        }

        const visited: boolean[][] = Array.from({ length: rows }, () => new Array(cols).fill(false));
        const result: Position[] = [];
        const directions: Position[] = [
            [-1, -1], [-1, 0], [-1, 1],  // 左上、上、右上
            [0, -1], [0, 1],     // 左、右
            [1, -1], [1, 0], [1, 1]      // 左下、下、右下
        ];

        // Step 2: 收集所有颜色（>0）
        const colors = new Set<number>();
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] > 0) {
                    colors.add(grid[r][c]);
                }
            }
        }

        // Step 3: 对每种颜色检查是否能连接第一列和最后一列
        for (const color of colors) {
            // 检查第一列是否有该颜色
            let hasColorInFirstCol = false;
            for (let r = 0; r < rows; r++) {
                if (grid[r][0] === color) {
                    hasColorInFirstCol = true;
                    break;
                }
            }

            // 检查最后一列是否有该颜色
            let hasColorInLastCol = false;
            for (let r = 0; r < rows; r++) {
                if (grid[r][cols - 1] === color) {
                    hasColorInLastCol = true;
                    break;
                }
            }

            if (!hasColorInFirstCol || !hasColorInLastCol) {
                continue; // 跳过无法连接的颜色
            }

            // Step 4: BFS 遍历连通块
            for (let r = 0; r < rows; r++) {
                if (grid[r][0] === color && !visited[r][0]) {
                    const queue: Position[] = [[r, 0]];
                    const connected: Position[] = [];
                    let touchesLastColumn = false;

                    while (queue.length > 0) {
                        const [currentR, currentC] = queue.shift()!;

                        if (visited[currentR][currentC]) {
                            continue;
                        }

                        visited[currentR][currentC] = true;
                        connected.push([currentR, currentC]);

                        // 检查是否触及最后一列
                        if (currentC === cols - 1) {
                            touchesLastColumn = true;
                        }

                        // 检查 8 方向相邻块
                        for (const [dr, dc] of directions) {
                            const newR = currentR + dr;
                            const newC = currentC + dc;

                            if (
                                newR >= 0 && newR < rows &&
                                newC >= 0 && newC < cols &&
                                grid[newR][newC] === color &&
                                !visited[newR][newC]
                            ) {
                                queue.push([newR, newC]);
                            }
                        }
                    }

                    if (touchesLastColumn) {
                        result.push(...connected);
                    }
                }
            }
        }

        return result;
    }

}


