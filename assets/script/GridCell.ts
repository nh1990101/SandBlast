import { _decorator, Color, Component, Node, random, Rect, Sprite, SpriteAtlas, Tween, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import { GridPiece } from './GridPiece';
import { AssetMgr } from './AssetMgr';
import { GlobalData } from './GlobalData';
import { Tools } from './Tools';
import { GameManager } from './GameManager';
import { Position } from './HighPerformanceColorConnectivityChecker';
const { ccclass, property } = _decorator;
export enum DIR {
    DOWN,
    LEFT_DOWN,
    RIGHT_DOWN,
}
@ccclass('GridCell')
export class GridCell extends Component {
    public gridPiece: GridPiece;
    public static GRID_SIZE = 3.5;
    public gridRect: Rect
    public color: number;
    protected checkIdx: Position = [0, 0];
    protected isStart: boolean;
    public isFinded: boolean;
    public pos: Position;

    start() {

    }

    update(deltaTime: number) {

    }
    updateLayout() {
        if (this.isStart) {
            var arrGrids = GlobalData.gameGridCells;
            var maxCol = GameManager.GRID_WIDTH_NUM
            var maxRow = GameManager.GRID_HEIGHT_NUM;
            if (this.pos) {
                var x = this.pos[0]
                var y = this.pos[1]
                if (y + 1 < maxRow && !arrGrids[y + 1][x]) {
                    //向下
                    arrGrids[y][x] = null;
                    arrGrids[y + 1][x] = this
                    this.pos[1] += 1
                    this.move(DIR.DOWN)
                    return true;
                } else if (x - 1 >= 0 && y + 1 < maxRow && !arrGrids[y + 1][x - 1]) {
                    //下左
                    arrGrids[y][x] = null;
                    arrGrids[y + 1][x - 1] = this;
                    this.pos[1] += 1
                    this.pos[0] -= 1
                    this.move(DIR.LEFT_DOWN)
                    return true;
                } else if (x + 1 < maxCol && y + 1 < maxRow && !arrGrids[y + 1][x + 1]) {
                    //下右
                    arrGrids[y][x] = null;
                    arrGrids[y + 1][x + 1] = this;
                    this.pos[1] += 1
                    this.pos[0] += 1
                    this.move(DIR.RIGHT_DOWN)
                    return true;
                }
            }
        }
        return false;
    }
    setColor(color: number,isDark:boolean) {
        this.node.setScale(Vec3.ONE);
        Tween.stopAllByTarget(this.node)

        this.isStart = false;
        this.color = color;
        var sprite = this.getComponent(Sprite)
        Tween.stopAllByTarget(this.getComponent(UITransform))
        var opacity = this.getComponent(UIOpacity);
        Tools.setSpriteAlpha(opacity, 1)
        Tween.stopAllByTarget(opacity)

        if(isDark)
        {
            sprite.color =Tools.colors_dark[color];
        }else{
            
            sprite.color = Tools.colors[color];
        }

        var uitranceform = this.node.getComponent(UITransform)
        uitranceform.width = GridCell.GRID_SIZE
        uitranceform.height = GridCell.GRID_SIZE
    }
    checkGameScenePos() {
        this.gridRect = Tools.createRect(this.node, this.gridRect)
        var sceneRect = GlobalData.gridSceneRect;
        var max = GridCell.GRID_SIZE
        if (this.gridRect.intersects(sceneRect)) {
            var pos = this.node.worldPosition;
            var x = Math.floor((pos.x - sceneRect.x) / max);
            var y = GameManager.GRID_HEIGHT_NUM - 1 - Math.floor((pos.y - sceneRect.y) / max);
            // max - 1 - Math.floor((myPos.y - rect.y) / GridCell.GRID_SIZE);
            // var idx = x + y * GameManager.GRID_WIDTH_NUM
            if (y > -1 && x > -1 && !GlobalData.gameGridCells[y][x]) {
                this.checkIdx[0] = x;
                this.checkIdx[1] = y;

                // console.log(idx)
                return true;
            }
        }
        return false;
    }
    fillGrid() {

        GlobalData.gameGridCells[this.checkIdx[1]][this.checkIdx[0]] = this;
        var [col, row] = this.checkIdx
        this.pos = this.checkIdx;
        var parentPos = GlobalData.gridSceneRect
        var gridWidth = GridCell.GRID_SIZE
        var offset = gridWidth * 0.5
        this.node.setWorldPosition(new Vec3(parentPos.x + col * gridWidth + offset, parentPos.y + (GameManager.GRID_HEIGHT_NUM - row) * gridWidth + offset - gridWidth, 0))
        this.isStart = true;
    }
    move(dir: DIR) {


        var curPos = this.node.getWorldPosition();
        var max = GridCell.GRID_SIZE
        switch (dir) {
            case DIR.DOWN:
                this.node.setWorldPosition(curPos.x, curPos.y - max, curPos.z);
                break;
            case DIR.LEFT_DOWN:
                this.node.setWorldPosition(curPos.x - max, curPos.y - max, curPos.z);
                break;
            case DIR.RIGHT_DOWN:
                this.node.setWorldPosition(curPos.x + max, curPos.y - max, curPos.z);
                break;
        }

    }
    RemoveAnimation(targetPos: Vec3) {
        var uitranceform = this.node.getComponent(UITransform)
        var opacity = this.node.getComponent(UIOpacity)

        var delayTime = 0.005 * (GameManager.GRID_WIDTH_NUM - this.pos[0]);
        if(targetPos){
            delayTime=Vec3.distance(targetPos,this.node.worldPosition)*0.005
        }
        tween(uitranceform).delay(delayTime).to(0.1, { width: 12 * Math.random(), height: 12 * Math.random() }).call(() => {

            Tools.setSpriteAlpha(opacity, random())
        }).start();

        var pos = this.node.worldPosition;

        tween(this.node).delay(delayTime).to(0.3, { worldPosition: targetPos ? targetPos : new Vec3(pos.x + random() * GridCell.GRID_SIZE * 2, pos.y + random() * GridCell.GRID_SIZE * 2, 0) }).start();
        tween(opacity).delay(delayTime + 0.12).to(0.2, { opacity: 0 }).call(() => {
            AssetMgr.removeNode(this.node, "GridCell")
            var arrGrids = GlobalData.gameGridCells;
            arrGrids[this.pos[1]][this.pos[0]] = null;
        }).start()


    }
    public findSameGridAround() {
        if (this.isFinded) {
            return;
        }
        this.isFinded = true;
        var arr: GridCell[] = Tools.findSameColorFromAround(this.pos, GlobalData.gameGridCells);
        GlobalData.addSameColorCell(this)
        arr.forEach(item => {
            if (item && item.color == this.color) {
                item.findSameGridAround();
            }
        })

    }
    

}


