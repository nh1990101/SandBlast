import { _decorator, CCInteger, Component, EventTouch, Input, Node, Rect, Size, tween, Tween, UITransform, Vec2, Vec3 } from 'cc';
import { GridCell } from './GridCell';
import { GlobalData } from './GlobalData';
import { AssetMgr } from './AssetMgr';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { Tools } from './Tools';
import { AudioMgr } from './AudioMgr';
const { ccclass, property } = _decorator;

@ccclass('GridPiece')
export class GridPiece extends Component {

    public static MAX_WIDTH = 24;
    public static MAX_HEIGHT = 24;
    public grids: GridCell[];
    touchPos: Vec3
    isSelect: boolean
    oneRectType = [0, 1]
    public idxPic;
    protected sizeCheck: Size = new Size();
    protected myColors: number[]
    protected isInit: boolean;
    // protected oldScale = new Vec3(1, 1, 1)
    // protected showScale = new Vec3(0.6, 0.6, 0.6)
    @property(CCInteger)
    gridType: number;
    start() {
        this.node.on(Input.EventType.TOUCH_START, this.onTapBegin, this)
        this.node.on(Input.EventType.TOUCH_MOVE, this.onMoveBall, this)
        this.node.on(Input.EventType.TOUCH_END, this.onEndTouch, this)
        this.node.on(Input.EventType.TOUCH_CANCEL, this.onEndTouch, this)
    }

    update(deltaTime: number) {

    }

    async updateData(type: number, colors: number[]) {
        this.isInit = false;
        this.gridType = type;

        const gridArr = GlobalData.getTypeConfig(type).grids
        var pos = this.node.getWorldPosition();
        this.grids = []
        this.myColors = colors;
        var halfGridNums = GlobalData.isXingnengModel ? 12 : 24
        var offset = halfGridNums * GridCell.GRID_SIZE - GridCell.GRID_SIZE * 0.5
        if (gridArr) {
            var len = gridArr.length;
            var row = len / GridPiece.MAX_WIDTH;
            var curVec = new Vec3
            var arrPromis = []
            // this.node.setScale(0.6, 0.6)
            for (let i = 0; i < row; i++) {
                for (let k = 0; k < GridPiece.MAX_WIDTH; k++) {
                    let idx = i * GridPiece.MAX_WIDTH + k
                    let gridId = gridArr[idx]
                    if (gridId) {

                        curVec.x = pos.x + k * GridCell.GRID_SIZE - offset;
                        curVec.y = pos.y - (i * GridCell.GRID_SIZE - offset);
                        Tools.insertArr(arrPromis, this.createGridCell(curVec.clone(), colors[gridId - 1],Math.floor(Math.random()*20)==1))
                        if (arrPromis.length % 300 == 0) {
                            await this.waitTime(0)
                        }
                    }
                }
            }
            Promise.all(arrPromis).then(() => {

                Tween.stopAllByTarget(this.node)
                this.node.setScale(0.1, 0.1, 1)
                tween(this.node).to(0.2, { scale: new Vec3(0.6, 0.6, 1) }).call(() => {
                    this.isInit = true;
                }).start();

            })
            switch (type) {
                case 0:
                    this.sizeCheck.width = 16;
                    this.sizeCheck.height = 16
                    break;
                case 1:
                    this.sizeCheck.width = 24;
                    this.sizeCheck.height = 7;
                    break;
                default:
                    this.sizeCheck.width = 24;
                    this.sizeCheck.height = 14;

            }
            this.sizeCheck.width = this.sizeCheck.width * GridCell.GRID_SIZE
            this.sizeCheck.height = this.sizeCheck.height * GridCell.GRID_SIZE
            if (!GlobalData.isXingnengModel) {
                this.sizeCheck.width *= 2;
                this.sizeCheck.height *= 2;
            }
        }
    }
    createGridCell(pos: Vec3, color: number,isDark:boolean) {
        return new Promise((resolve, reject) => {
            AssetMgr.createPrefabFromPool("GridCell", pos, this.node).then(data => {
                var gridCellNode = data as Node
                var gridCell = gridCellNode.getComponent(GridCell)
                if (gridCell) {
                    gridCell.setColor(color,isDark)
                }
                Tools.insertArr(this.grids, gridCell)
                resolve(gridCell)
                // this.grids.push(gridCell);
            })
        })
    }
    protected offsetPos = new Vec3(0, 160, 0)
    onTapBegin(e: EventTouch) {
        if (!this.isInit) {
            return;
        }
        // EventManager.Instance.dispatch(GameEvent.DRAG_PIECE_START, this)
        this.isSelect = true;
        // GlobalData.curDragBall = this;
        this.touchPos = this.node.getWorldPosition();
        this.node.setScale(1, 1)
        this.node.setWorldPosition(this.node.worldPosition.add(this.offsetPos))
        this.updateMovePos(e.getUIDelta().x, e.getUIDelta().y)
        // this.touchPos.y = e.getLocationY();
    }
    onMoveBall(e: EventTouch) {
        if (!this.isInit) {
            return;
        }
        if (this.isSelect) {
            // this.node.setWorldPosition(this.node.worldPosition.add(this.offsetPos))
            this.updateMovePos(e.getUIDelta().x, e.getUIDelta().y)
            // console.log(this.node.getWorldPosition())
        }
    }
    updateMovePos(deltaX: number, deltaY: number) {
        var pos = this.node.getWorldPosition();
        let targetX = deltaX + pos.x
        let targetY = deltaY + pos.y
        let rect = GlobalData.gridSceneRect
        if (!rect) {
            return;
        }
        let minX = rect.x + this.sizeCheck.width * 0.5;
        let maxX = rect.x + rect.width - this.sizeCheck.width * 0.5;
        // let minY = rect.y + this.sizeCheck.height * 0.5;
        let maxY = rect.y + rect.height - this.sizeCheck.height * 0.5 - 2 * GridCell.GRID_SIZE;
        if (targetX < minX) {
            targetX = minX
        }
        if (targetX > maxX) {
            targetX = maxX;
        }
        // if (targetY < minY) {
        //     targetY = minY
        // }
        if (targetY > maxY) {
            targetY = maxY;
        }
        this.node.setWorldPosition(targetX, targetY, 0)
    }
    onEndTouch() {
        if (!this.isInit) {
            return;
        }
        var arr = this.grids;
        var len = arr.length;
        var isCanDrop = true;
        for (let i = 0; i < len; i++) {
            if (!arr[i].checkGameScenePos()) {
                this.resetGridPos();
                isCanDrop = false;
                break;
            }
        }

        this.isSelect = false;
        if (isCanDrop) {
            arr.forEach(item => {
                item.fillGrid();
                item.node.setParent(GlobalData.gameScene, true)

            })
            arr = [];
            AssetMgr.removeNode(this.node, "GridPiece")
            AudioMgr.inst.playRemoteSound("sandDrop", true)
            EventManager.Instance.dispatch(GameEvent.DRAG_PIECE_START, this.gridType, this.myColors)
        }

    }
    /**复位到原来格子 */
    resetGridPos() {
        console.log("复位")
        this.node.setScale(0.6, 0.6)
        this.node.setWorldPosition(this.touchPos);
    }

    removeAllGridCells() {
        this.grids.forEach(item => {
            if (item) {

                AssetMgr.removeNode(item.node, "GridCell")
            }
        })
        this.grids = [];
    }

    waitTime(time: number) {
        return new Promise((resolve, reject) => {
            this.scheduleOnce(() => {
                resolve(true)
            }, time)
        })
    }
}


