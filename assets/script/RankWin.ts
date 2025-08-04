import { _decorator, Component, Node, tween, Tween, UITransform } from 'cc';
import { RankCell } from './RankCell';
import { BaseWin } from './BaseWin';
import { Plat, Platform } from './Platform';
import { GlobalData, UserGameData } from './GlobalData';
import { AssetMgr } from './AssetMgr';
const { ccclass, property } = _decorator;

@ccclass('RankWin')
export class RankWin extends BaseWin {
    @property(Node)
    list: Node;
    @property(RankCell)
    myRank: RankCell;
    @property(Node)
    noneNotice: Node;
    @property(Node)
    loadingNode: Node
    @property(Node)
    loadingIcon: Node
    @property(UITransform)
    rightBtnUI: UITransform;
    private _rankCells: RankCell[] = [];
    private _isGeting: boolean
    start() {

    }

    update(deltaTime: number) {
        this.loadingIcon.angle += deltaTime * 100
        if (this.loadingIcon.angle > 360) {
            this.loadingIcon.angle = 0;
        }
    }
    showWin(): void {
        super.showWin();
        Platform.customAdShow(true);
        Platform.bannarAdvShow(true);
        this.showLoading(true);
        this.myRank.node.active = false;
        this.noneNotice.active = false;
        if (!this._isGeting) {
            this._isGeting = true;
            Platform.getRank(this.rightBtnUI).then(() => {

                var arrs = GlobalData.ranks;
                arrs = arrs.sort((a: UserGameData, b: UserGameData) => {
                    return a.maxScore > b.maxScore ? -1 : 1;
                })
                var len = arrs.length;
                if (len > 0) {
                    for (let i = 0; i < len; i++) {
                        if (this._rankCells[i]) {
                            this._rankCells[i].setData(arrs[i], i)
                        } else {
                            AssetMgr.createPrefabFromPool("RankCell", this.list.worldPosition, this.list).then((cellNode: Node) => {
                                var cell = cellNode.getComponent(RankCell)
                                if (cell) {
                                    cell.setData(arrs[i], i)
                                    this._rankCells.push(cell)
                                }
                            })
                        }
                    }
                } else {
                    this.noneNotice.active = true;
                }
                this.myRank.node.active = true;
                this.myRank.setMyData();
                this.showLoading(false);
                this._isGeting = false;
            })
        }
    }
    closeWin(): void {
        super.closeWin();
        Platform.customAdShow(false);
        Platform.bannarAdvShow(false);
        Tween.stopAllByTarget(this.loadingNode)
        this._isGeting = false;
    }
    showLoading(bol: boolean) {
        this.loadingNode.active = bol;

    }
}


