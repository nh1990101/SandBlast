import { _decorator, Color, Component, Node, Rect, Sprite, SpriteAtlas, Tween, tween, UIOpacity, UITransform } from 'cc';
import { GameManager } from './GameManager';
import { GridCell } from './GridCell';
import { Position } from './HighPerformanceColorConnectivityChecker';
import { GlobalData } from './GlobalData';
import { AssetMgr } from './AssetMgr';
const { ccclass, property } = _decorator;

@ccclass('Tools')
export class Tools {
    private static _date: Date;
    static WHIET_COLOR = Color.WHITE;
    static colors = [new Color(255, 68, 68), new Color(90, 255, 68),
    new Color(68, 120, 255), new Color(242, 255, 90),
    new Color(110, 31, 211), new Color(223, 132, 61),
    new Color(83, 218, 218), new Color(206, 206, 206),
    new Color(214, 110, 198), new Color(25, 25, 25)]
    static colors_dark = [new Color(225, 38, 38), new Color(60, 225, 38),
        new Color(38, 90, 225), new Color(212, 225, 60),
        new Color(80, 51, 231), new Color(193, 102, 31),
        new Color(53, 188, 188), new Color(176, 176, 176),
        new Color(184, 90, 168), new Color(15, 15, 15)]
    static directions: Position[] = [
        [-1, -1], [0, -1], [1, -1],  // 左上、上、右上
        [-1, 0], [1, 0],     // 左、右
        [-1, 1], [0, 1], [1, 1]      // 左下、下、右下
    ];
    public static createRect(node: Node, rect?: Rect) {
        const uiTransform = node.getComponent(UITransform);
        if (uiTransform) {
            const worldPos = node.worldPosition;
            if (rect) {
                rect.x = worldPos.x - uiTransform.width * uiTransform.anchorX;
                rect.y = worldPos.y - uiTransform.height * uiTransform.anchorY;
                rect.width = uiTransform.width;
                rect.height = uiTransform.height;
                return rect;
            }
            return new Rect(
                worldPos.x - uiTransform.width * uiTransform.anchorX,
                worldPos.y - uiTransform.height * uiTransform.anchorY,
                uiTransform.width,
                uiTransform.height
            );
        }
        return null;
    }
    /**根据ID获取X和Y */
    public static getRowAndColByIdx(idx: number): Position {
        var max = GameManager.GRID_WIDTH_NUM;
        return [idx % max, Math.floor(idx / max)]
    }
    // /**根据ID获取8格子GridCell */
    // public static getRoundGrids(idx: number): GridCell[] {
    //     return
    // }

    public static findSameColorFromAround(pos: Position, arrGrids: GridCell[][]) {

        var maxCol = GameManager.GRID_WIDTH_NUM;
        var maxRow = GameManager.GRID_HEIGHT_NUM;
        var dirs = this.directions;
        var len = dirs.length;
        var arr = []
        for (let i = 0; i < len; i++) {
            let dir = dirs[i]
            let targetPos = this.addDir(pos, dir)
            if (targetPos[0] < 0 || targetPos[0] >= maxCol || targetPos[1] < 0 || targetPos[1] >= maxRow) {
                continue
            }
            let cell = arrGrids[targetPos[1]][targetPos[0]]
            if (cell) {
                arr.push(cell)
            }
        }
        return arr;
    }
    public static addDir(a: Position, b: Position): Position {
        return [a[0] + b[0], a[1] + b[1]]
    }
    /**获取二维数组第N列的元素 */
    public static getRowsByArr(arr: Array<Array<any>>, idxCol: number): Array<any> {
        if (arr && arr.length > 0) {
            let len = arr.length;
            let results = []
            for (let i = 0; i < len; i++) {
                Tools.insertArr(results, arr[i][idxCol])

            }
            return results;
        }
        return null;
    }
    public static insertArr(arr: Array<any>, item: any) {
        if (!arr) {
            arr = []
        }
        arr[arr.length] = item;
    }
    /**创建二维数组 */
    public static createNullMatrix(rows: number, cols: number): null[][] {
        return Array(rows).fill(null).map(() => Array(cols).fill(null));
    }
    /**
* 格式化数字，自动选择合适单位（K, M, B, T, Q），保留两位小数
* @param num 输入的数字
* @returns 格式化后的字符串（如 "1.50K", "2.50M", "3.45B"）
*/
    public static getNumberShow(num: number) {

        if (num === 0) return "0"; // 处理 0

        const units = ["", "K", "M", "B", "T", "Q"]; // 单位：千(K), 百万(M), 十亿(B), 万亿(T), 千亿(Q)
        const unitThreshold = 1000; // 单位阈值（每增加一级放大 1000 倍）

        let unitIndex = 0;
        let absNum = Math.abs(num);

        // 计算应该使用的单位
        while (absNum >= unitThreshold && unitIndex < units.length - 1) {
            absNum /= unitThreshold;
            unitIndex++;
        }

        // 保留 2 位小数，并去掉末尾的 ".00"
        let formattedNum = absNum.toFixed(2).replace(/\.?0+$/, "");
        if (formattedNum.endsWith(".")) {
            formattedNum = formattedNum.replace(".", ""); // 处理 "100." -> "100"
        }

        // 添加单位（负数保留符号）
        return (num < 0 ? "-" : "") + formattedNum + units[unitIndex];

    }
    public static TweenAlphaAni(opacity: UIOpacity, alpha: number, time: number): Tween<UIOpacity> {
        if (opacity) {
            return tween(opacity).to(time, { opacity: alpha * 255 })
        }
    }
    public static setSpriteAlpha(opacity: UIOpacity, val: number) {
        if (opacity) {

            opacity.opacity = 255 * val;
        }
    }
    public static getLvByScore(score: number) {
        return Math.floor(score / GlobalData.config.perCopyMaxScore)
    }
    public static formatNumberWithCommas(num: number): string {

        let str = num.toString();
        let result = '';
        let count = 0;

        for (let i = str.length - 1; i >= 0; i--) {
            count++;
            result = str[i] + result;
            if (count % 3 === 0 && i !== 0) {
                result = ',' + result;
            }
        }

        return result;

        // return num.toLocaleString('en-US');
    }
    public static getTimeDifferenceFromMidnight(timestamp: number, offDay: number = 0): number {
        // 获取当前日期的凌晨12点（今天的开始时间）
        if (!this._date) {
            this._date = new Date;
        }
        const now = this._date
        const midnight = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + offDay,
            0, 0, 0, 0
        );

        // 计算时间差
        return timestamp - midnight.getTime();
    }
    /**获取当前时间戳 */
    public static getCurTime(): number {
        if (!this._date) {
            this._date = new Date;
        }
        return this._date.getTime();
    }
    static async setSprite(targetSprite: Sprite, resName: string,atlasName:string=`ui/commonUI2`) {
        return new Promise((resolve, reject) => {

            AssetMgr.getRes(atlasName, SpriteAtlas).then(atlas => {
                const frame = atlas.getSpriteFrame(resName);
                targetSprite.spriteFrame = frame;
                resolve(targetSprite)
            })
        })
    }
    static replacePlaceholders(template: string, ...values: any[]): string {
        return template.replace(/#value(\d+)#/g, (match, index) => {
            const valueIndex = parseInt(index, 10); // 转换为0-based索引
            return valueIndex >= 0 && valueIndex < values.length
                ? String(values[valueIndex])
                : match; // 如果没有对应的值，保留原占位符
        });
    }
}


