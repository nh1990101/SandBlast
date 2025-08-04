import { _decorator, Asset, assetManager, Color, Component, EventTouch, Input, JsonAsset, Label, Node, profiler, ProgressBar, Rect, Sprite, tween, Tween, UIOpacity, UITransform, Vec3, Widget } from 'cc';
import { Plat, Platform } from './Platform';
import { AssetMgr } from './AssetMgr';
import { GameConfig, GlobalData } from './GlobalData';
import { GridPiece } from './GridPiece';
import { Tools } from './Tools';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { GridCell } from './GridCell';
import { UIMananger } from './UIMananger';
import { NumberRollEffect } from './NumberRollEffect';
import { FlyScore } from './FlyScore';
import { FlyScore2 } from './FlyScore2';
import { AudioMgr } from './AudioMgr';
import { EffectPlayer } from './EffectPlayer';
import { GuideBombNotice } from './GuideBombNotice';
import { LoadingWin } from './LoadingWin';
import { Guide, GUIDE_TYPE } from './Guide';
import { GuideEndNotice } from './GuideEndNotice';
import { RedPoint } from './RedPoint';

const { ccclass, property } = _decorator;
export enum GAME_STATE {
    READY,
    START,
    END,
}
@ccclass('GameManager')
export class GameManager extends Component {
    static GRID_WIDTH_NUM = 170;
    static GRID_HEIGHT_NUM = 202;
    static GRID_DEAD_ROW = 170;
    @property([Node])
    pieceGrids: Node[] = [];
    @property(Node)
    gameScene: Node
    @property(ProgressBar)
    proBar: ProgressBar;
    @property(NumberRollEffect)
    lb_curScore: NumberRollEffect;
    @property(Label)
    lb_maxScore: Label;
    @property(Label)
    lb_nextScore: Label
    @property(Label)
    lb_lv: Label;
    @property(Label)
    lb_money: Label;
    @property(FlyScore2)
    flyScore2: FlyScore2;
    @property(Sprite)
    bgColor: Sprite
    @property(Node)
    moneyIcon: Node
    @property(GuideBombNotice)
    guideBombNotice: GuideBombNotice;
    @property(Node)
    topNode: Node;
    @property(Node)
    bottomNode: Node;
    @property(Node)
    middleNode: Node;
    @property(Node)
    addNode: Node;
    @property(Label)
    lb_cost: Label;
    @property(Guide)
    guide: Guide;
    @property([Node])
    guidePos: Node[] = []
    @property(GuideEndNotice)
    guideEndNotice: GuideEndNotice;
    @property(UIOpacity)
    redNotice: UIOpacity;
    @property(RedPoint)
    redPoint: RedPoint



    protected bombEffect: Node
    protected gridChanging: boolean;
    protected notUpdateLoopTime = -1;
    protected isClearing: boolean;
    protected maxRemoveNum = 50;
    protected sizeCheckBomb: Rect
    protected loadingWin: LoadingWin
    protected isInit: boolean;

    private _testTime = 0;
    start() {
        // profiler.hideStats();
        // this.initGame();
        // if (GlobalData.isAPP) {
        //     ATSDK.initSDK("your app id", "your app key");
        // }
        EventManager.Instance.addListener(GameEvent.DRAG_PIECE_START, this.onStartDrop, this)
        EventManager.Instance.addListener(GameEvent.GAME_RESTART, this.onInitGame, this)
        EventManager.Instance.addListener(GameEvent.MONEY_CHANGE, this.onUpdateMoney, this)
        EventManager.Instance.addListener(GameEvent.SCORE_CHANGE, this.onUpdateScore, this)
        EventManager.Instance.addListener(GameEvent.RELIVE_GAME, this.onRelive, this)
        EventManager.Instance.addListener(GameEvent.DAY_SIGN_AWARD_UPDATE, this.onCheckDayAwardRed, this)
    }

    async update(deltaTime: number) {
        if (this.isInit && GlobalData.gameState == GAME_STATE.START && !this.isClearing) {
            await this.updateGame();
            await this.updateGame();
            await this.updateGame();
            await this.updateGame();
            if (!GlobalData.isXingnengModel) {
                await this.updateGame();
                await this.updateGame();
                await this.updateGame();
                await this.updateGame();
            }
        }
    }
    protected async updateGame() {

        let arr = GlobalData.gameGridCells
        var rowMax = GameManager.GRID_HEIGHT_NUM;
        var colNum = GameManager.GRID_WIDTH_NUM
        var colMax = Math.ceil(colNum / 2);
        var isUpdate: boolean = false;
        for (let row = rowMax - 1; row >= 0; row--) {
            for (let col = 0; col < colMax; col++) {

                var gridCell = arr[row][col]
                if (gridCell) {
                    if (gridCell.updateLayout()) {
                        isUpdate = true;

                    }
                }

                gridCell = arr[row][colNum - col - 1]
                if (gridCell) {
                    if (gridCell.updateLayout()) {
                        isUpdate = true;
                    }
                }
            }
        }
        if (isUpdate) {
            this.notUpdateLoopTime = 5
            this.unschedule(this.checkResult)
        } else if (this.notUpdateLoopTime >= 0) {
            this.notUpdateLoopTime--
        }
        if (this.notUpdateLoopTime == 0) {
            this._testTime = new Date().getTime();
            if (await this.checkSameColor()) {
                this.unschedule(this.checkResult)
            } else {
                this.scheduleOnce(this.checkResult, 1)
            }
            console.log("检测所用时间：" + (new Date().getTime() - this._testTime) + "ms")
            // this.unschedule(this.checkResult)
            // this.scheduleOnce(this.checkResult, 1)


        }
    }
    public initGame(loadingWin: LoadingWin) {

        this.loadingWin = loadingWin;
        // GlobalData.config.isShowAdvFunc=false;
        this.addNode.active = GlobalData.config.isShowAdvFunc
        this.scheduleOnce(this.initLayout.bind(this), 1)

    }


    onInitGame() {
        if (!this.isInit) {
            this.loadingWin.setPro(100);
            this.scheduleOnce(() => {
                this.loadingWin.node.removeFromParent();
            }, 0.5)
        }
        GlobalData.initModel();
        AssetMgr.removeAllByType("GridPiece", (piece) => {
            (piece as Node).getComponent(GridPiece).removeAllGridCells();
        })

        this.createPiece();

        var arr = GlobalData.gameGridCells;
        arr.forEach(rowGrids => {
            rowGrids.forEach(item => {
                if (item) {
                    AssetMgr.removeNode(item.node, "GridCell")
                }
            })
        })

        arr.length = 0
        var maxRow = GameManager.GRID_HEIGHT_NUM;
        var maxCol = GameManager.GRID_WIDTH_NUM;

        GlobalData.gameGridCells = Tools.createNullMatrix(maxRow, maxCol)
        GlobalData.curScore = 0;
        GlobalData.combo = 0;
        this.onUpdateScore();
        this.onUpdateMoney();
        this.onCheckDayAwardRed();
        this.isInit = true;

    }
    initLayout() {
        GlobalData.gridSceneRect = Tools.createRect(this.gameScene)
        GlobalData.gameScene = this.gameScene;
        GlobalData.gameState = GAME_STATE.START
        // UIMananger.instance.showFlyNotice("开始游戏")

        var aniTime = 0.2
        var topWidget = this.topNode.getComponent(Widget);
        topWidget.top = -this.topNode.getComponent(UITransform).height;
        tween(topWidget).to(aniTime, { top: 0 }).start();

        var bottomWidget = this.bottomNode.getComponent(Widget);
        bottomWidget.bottom = -this.bottomNode.getComponent(UITransform).height;
        tween(bottomWidget).to(aniTime, { bottom: 0 }).start();

        this.middleNode.setScale(0.1, 0.1, 0.1)
        tween(this.middleNode).to(aniTime, { scale: Vec3.ONE }).start();

        this.loadingWin.setPro(80)
        this.scheduleOnce(this.onInitGame.bind(this), aniTime + 0.1)
        // this.onInitGame();
        // this.test();
    }
    async onCreatePiece(idx: number) {
        var pieceParent = this.pieceGrids[idx]
        var types = GlobalData.config.types
        console.log(idx + "块创建")
        var pieceNode: Node = await AssetMgr.createPrefabFromPool("GridPiece", pieceParent.getWorldPosition(), pieceParent) as Node;//.then(data => {
        //  data as Node;
        pieceNode.setScale(Vec3.ONE)
        var piece = pieceNode.getComponent(GridPiece)
        piece.idxPic = idx;
        var type = Math.floor(Math.random() * types.length);
        var lv = Tools.getLvByScore(GlobalData.curScore)
        GlobalData.curColorNum = Math.floor(lv / 2) + 4;
        if (GlobalData.curColorNum > Tools.colors.length) {
            GlobalData.curColorNum = Tools.colors.length;
        }
        var color = GlobalData.useGuide ? 0 : Math.floor(Math.random() * GlobalData.curColorNum)
        var colors = [color]
        if (!GlobalData.useGuide && GlobalData.curScore > GlobalData.config.perCopyMaxScore * 0.5) {
            colors.push(Math.floor(Math.random() * GlobalData.curColorNum))
        } else {
            colors.push(color)
        }
        await piece.updateData(type, colors)
        // this.gridPieces.push(piece)
        // })

    }

    async checkSameColor() {
        console.log("检测相同颜色")
        var grids = GlobalData.gameGridCells

        if (grids && grids.length > 0) {
            //清除标记
            grids.forEach(rows => {
                rows.forEach(item => {
                    if (item) {
                        item.isFinded = false;
                    }
                })
            })

            GlobalData.sameColorGrids = []
            var arr: GridCell[] = Tools.getRowsByArr(grids, 0)
            if (arr) {
                var lenArr = arr.length;
                var hasClear = false;
                for (let i = 0; i < lenArr; i++) {
                    let rowGrid = arr[i]
                    if (rowGrid) {
                        if (!rowGrid.isFinded) {
                            GlobalData.sameColorGrids = []
                            rowGrid.findSameGridAround();
                            var isCanClear = await this.onCheckCurColSameColor();
                            if (isCanClear) {
                                hasClear = true;
                            }
                        }
                    }
                }
                if (hasClear) {
                    if (GlobalData.useGuide) {
                        GlobalData.useGuide = false;
                        this.guide.clearGuide();
                        this.guideEndNotice.showGuide(true)
                    } else {
                        this.guideEndNotice.showGuide(false)
                    }
                    return true;
                }

            }

            if (GlobalData.useGuide) {
                this.guide.handlerNextGuide();
            }
        }
        return false;
    }
    initComboTime() {
        GlobalData.combo = 0;
    }
    async onCheckCurColSameColor() {
        var samColorGrids = GlobalData.sameColorGrids
        if (samColorGrids) {
            var maxCol = GameManager.GRID_WIDTH_NUM
            for (let sameColorArr of samColorGrids) {
                if (!sameColorArr) {
                    continue;
                }
                for (let cell of sameColorArr) {
                    //找到两端相连的色块
                    if (cell && cell.pos[0] == maxCol - 1) {
                        sameColorArr.sort((a: GridCell, b: GridCell) => {
                            return a.pos[0] * maxCol + a.pos[1] > b.pos[0] * maxCol + b.pos[1] ? -1 : 1
                        })
                        var score = sameColorArr.length;

                        GlobalData.combo++
                        this.showScore(score, [cell.color])
                        this.flyScore2.showCombo(GlobalData.combo)
                        this.showBgEffect(Tools.colors[cell.color])
                        this.unschedule(this.checkResult)
                        await this.ClearGridsFunc(sameColorArr);

                        this.unschedule(this.initComboTime)
                        this.scheduleOnce(this.initComboTime, 10)




                        return true;


                    }
                }

            }

        }
        return false;
    }
    checkResult() {
        console.log("失败检测")
        var grids = GlobalData.gameGridCells
        var deadRow = GameManager.GRID_DEAD_ROW;
        var maxRow = GameManager.GRID_HEIGHT_NUM;
        var deadArr = grids[maxRow - deadRow];
        var len = deadArr.length;
        var noticeRow = maxRow - deadRow + 10;
        for (let i = 0; i < len; i++) {
            if (deadArr[i]) {
                // UIMananger.instance.showWin("FlyNotice", "游戏结束")
                // this.onInitGame();
                if (GlobalData.config.isShowAdvFunc) {

                    UIMananger.instance.showWin("ReliveWin")
                } else {
                    UIMananger.instance.showWin("ResultWin")
                }
                break;
            }

        }
        var noticeArr = grids[noticeRow]
        var notice = false;
        for (let cell of noticeArr) {
            if (cell) {
                notice = true;
                break;
            }
        }
        this.setRedNotice(notice)
    }
    async ClearGridsFunc(sameColorArr: GridCell[], targetPos?: Vec3) {
        this.isClearing = true;
        Platform.shake();
        AudioMgr.inst.playRemoteSound("delete", true)
        while (sameColorArr.length > 0) {

            if (sameColorArr.length > this.maxRemoveNum) {
                var curHandlerArrs = sameColorArr.slice(0, this.maxRemoveNum)
                sameColorArr.splice(0, this.maxRemoveNum)
                for (var griidCell of curHandlerArrs) {
                    if (griidCell) {
                        griidCell.RemoveAnimation(targetPos)
                    }
                }
                await this.waitTime(0);

            } else {
                sameColorArr.forEach(item => {

                    if (item) {
                        item.RemoveAnimation(targetPos)
                    }
                })
                sameColorArr.length = 0;

            }

        }
        this.scheduleOnce(() => {
            this.isClearing = false;

        }, 0.8)
    }
    async createPiece() {
        console.log("创建色块")
        var arrPieces = this.pieceGrids;
        for (var i = 0; i < arrPieces.length; i++) {
            await this.onCreatePiece(i)
            await this.waitTime(0);
        }
        this.scheduleOnce(() => {

            if (GlobalData.useGuide) {
                var guideArr = []
                for (let i = 0; i < 3; i++) {

                    guideArr.push({ guideType: GUIDE_TYPE.MOVE, showText: GlobalData.getLangByIdx(17), targetPos: this.guidePos[i].worldPosition.clone(), fromPos: this.pieceGrids[i].worldPosition.clone() })
                }
                this.guide.showGuide(guideArr)
            }
        }, 1)
    }
    onClickOpenSet() {
        UIMananger.instance.showWin("SetWin")
    }
    waitTime(time: number) {
        return new Promise((resolve, reject) => {
            this.scheduleOnce(() => {
                resolve(true)
            }, time)
        })
    }
    onClickOpenRankWin() {
        UIMananger.instance.showWin("RankWin")
    }
    onUpdateMoney() {
        if (this.lb_money.string != "") {
            var curMoney = Number(this.lb_money.string)
            var addNum = GlobalData.money - curMoney;
            if (addNum > 0) {

                this.showMoneyFlyEff(addNum)
                this.scheduleOnce(() => {
                    this.lb_money.string = GlobalData.money + "";
                }, 2.8)
            } else {
                this.lb_money.string = GlobalData.money + "";
            }
        } else {
            this.lb_money.string = GlobalData.money + "";
        }
        this.lb_cost.string = "x" + GlobalData.config.bombCost;
    }
    onUpdateScore() {
        var score = GlobalData.curScore
        this.lb_curScore.targetNumber = score;
        this.lb_curScore.startRoll()
        var MAX_SCORE = GlobalData.config.perCopyMaxScore
        var lv = Tools.getLvByScore(score)
        this.lb_lv.string = "" + lv;
        var nextScore = (lv + 1) * MAX_SCORE
        this.proBar.progress = (score % MAX_SCORE) / MAX_SCORE
        this.lb_nextScore.string = Tools.getNumberShow(nextScore);
        this.lb_maxScore.string = Tools.getNumberShow(GlobalData.maxScore);
    }
    onStartDrop(type: number, myColors: number[]) {
        var rewardScore = GlobalData.getTypeConfig(type).scoreReward;
        this.showScore(rewardScore, myColors)
        var arr = AssetMgr.getActPrefab("GridPiece")
        if (!arr || arr.length < 1) {
            this.createPiece();
        }
    }
    showScore(score: number, myColors: number[]) {
        AssetMgr.createPrefabFromPool("FlyScore", UIMananger.instance.node.worldPosition, UIMananger.instance.node).then((data: Node) => {

            data.getComponent(FlyScore)?.showScore(score, Tools.colors[myColors[0]])
            var curLv = Tools.getLvByScore(GlobalData.curScore)
            var nextLv = Tools.getLvByScore(GlobalData.curScore + score)
            GlobalData.updateScore(GlobalData.curScore + score);
            if (nextLv > curLv) {
                UIMananger.instance.showWin("NextNoticeWin")
            }
        }
        )
    }
    showBgEffect(color: Color) {
        this.bgColor.color = color;
        var opacity = this.bgColor.node.getComponent(UIOpacity);
        Tween.stopAllByTarget(opacity);
        Tools.setSpriteAlpha(opacity, 0);
        Tools.TweenAlphaAni(opacity, 0.5, 0.2).to(0.3, { opacity: 0 }).union().start();
    }
    onRelive() {
        var grids = GlobalData.gameGridCells
        var deadRow = GameManager.GRID_DEAD_ROW;
        var maxRow = GameManager.GRID_HEIGHT_NUM;
        var reduceRow = maxRow - deadRow + 10;
        var deadArr = grids.slice(0, reduceRow)

        var row = deadArr.length;
        this.isClearing = true;
        for (let i = 0; i < row; i++) {
            var rowCells = deadArr[i]
            var colLen = rowCells.length;
            for (let c = 0; c < colLen; c++) {
                let cell = deadArr[i][c]
                if (cell) {
                    cell.RemoveAnimation(null);
                }
            }
        }
        this.scheduleOnce(() => {
            this.isClearing = false;
        }, 0.8)

    }
    showMoneyFlyEff(addMoney: number) {

        var uiNode = UIMananger.instance.node;
        AssetMgr.createPrefabFromPool("moneyIcon", uiNode.worldPosition, uiNode).then((moneyNode: Node) => {
            var moneyOpacity = moneyNode.getComponent(UIOpacity);
            Tools.setSpriteAlpha(moneyOpacity, 0)
            Tools.TweenAlphaAni(moneyOpacity, 1, 1.5).call(() => {
                for (let i = 1; i < 3; i++) {

                    this.createMoney(new Vec3(i * 45, 0, 0), i)
                    this.createMoney(new Vec3(-i * 45, 0, 0), i + 1)
                }
            }).delay(0.3).call(() => {

                this.flyAction(moneyNode, 0);

            }).start()
            // this.lb_money.string = GlobalData.money + "";
            UIMananger.instance.showFlyNotice("+" + addMoney)
        })
    }
    createMoney(pos: Vec3, idx: number) {
        var uiNode = UIMananger.instance.node;

        AssetMgr.createPrefabFromPool("moneyIcon", uiNode.worldPosition, uiNode).then((otherMoney: Node) => {
            var moneyOpacity = otherMoney.getComponent(UIOpacity);
            Tools.setSpriteAlpha(moneyOpacity, 1)

            tween(otherMoney).to(0.3, { position: pos }).call(() => {
                this.flyAction(otherMoney, idx);
            }).start();
        })
    }
    onClickAddMoney() {
        var content = Tools.replacePlaceholders(GlobalData.getLangByIdx(15), GlobalData.config.watchAdvReward)
        UIMananger.instance.showWin("NoticeWin", content, true, this.watchAdvAddMoney.bind(this))

    }
    watchAdvAddMoney() {
        if (!Platform.rewardAdv(this.addMoneyFunc.bind(this))) {
            this.addMoneyFunc();
        }
    }
    addMoneyFunc() {
        GlobalData.updateMoney(GlobalData.config.watchAdvReward + GlobalData.money)
        // this.showMoneyFlyEff(GlobalData.config.watchAdvReward)
    }
    flyAction(moneyNode: Node, idx: number) {
        var moneyIconPos = this.moneyIcon.worldPosition.clone();
        moneyIconPos.y -= 80
        moneyIconPos.x += 50
        var moneyOpacity = moneyNode.getComponent(UIOpacity);
        tween(moneyNode).delay(idx * 0.2).to(0.5, { worldPosition: moneyIconPos }, { easing: "quadIn" }).to(0.2, { worldPosition: this.moneyIcon.worldPosition }, { easing: "quadIn" }).call(() => {
            tween(moneyOpacity).to(0.3, { opacity: 0 }).start();
        }).union().start()
    }
    onClickBomb() {
        if (GlobalData.config.bombCost <= GlobalData.money) {
            this.onSelectBombFunc();

        } else if (!GlobalData.config.isShowAdvFunc) {
            UIMananger.instance.showFlyNotice("钻石不足")
        } else {
            this.onClickAddMoney();
        }
        // else if (!Platform.rewardAdv(this.onSelectBombFunc.bind(this))) {

        //     this.onSelectBombFunc();
        // }
    }
    onSelectBombFunc() {
        var uiNode = UIMananger.instance.node;

        if (!this.bombEffect) {
            console.log("创建炸弹")
            AssetMgr.createPrefabFromPool("Effect1", uiNode.worldPosition, uiNode).then((data: Node) => {
                this.bombEffect = data;
                if (!this.sizeCheckBomb) {
                    this.sizeCheckBomb = Tools.createRect(data)
                }
                this.bombShow();
            })
        } else {
            this.bombShow();
        }
    }
    bombShow() {
        var uiNode = UIMananger.instance.node;
        uiNode.on(Input.EventType.TOUCH_MOVE, this.onMoveBomb, this)
        uiNode.on(Input.EventType.TOUCH_END, this.onDropBomb, this)
        uiNode.on(Input.EventType.TOUCH_CANCEL, this.onDropBomb, this)
        this.bombEffect.setWorldPosition(UIMananger.instance.node.worldPosition)
        this.bombEffect.active = true;
        var effectplayer = this.bombEffect.getComponent(EffectPlayer)
        if (effectplayer) {
            effectplayer.play("effect2", null, null)
            // effectplayer.play("effect1", this.onBombFunc, this)
        }
        this.guideBombNotice.show(true)
    }
    onMoveBomb(e: EventTouch) {
        if (this.guideBombNotice.node.active) {
            this.guideBombNotice.show(false)
        }
        this.updateMovePos(e.getUIDelta().x, e.getUIDelta().y)

    }
    onDropBomb(e: EventTouch) {
        if (this.guideBombNotice.node.active) {
            this.guideBombNotice.show(false)
            this.bombPosSet(e.getUILocation().x, e.getUILocation().y)
        }
        Tools.createRect(this.bombEffect, this.sizeCheckBomb)
        if (this.sizeCheckBomb.intersects(GlobalData.gridSceneRect)) {
            console.log("炸开1")
            var effectplayer = this.bombEffect.getComponent(EffectPlayer)
            if (effectplayer) {
                effectplayer.play("effect1", this.resetBomb, this)
                this.onBombFunc();
            }
        } else {
            this.resetBomb()
        }

    }
    onBombFunc() {
        if (GlobalData.config.bombCost <= GlobalData.money) {
            GlobalData.updateMoney(GlobalData.money - GlobalData.config.bombCost)
        }
        AudioMgr.inst.playRemoteSound("bomb", true)
        console.log("炸开2")
        // this.resetBomb()
        var targetPos = this.bombEffect.worldPosition;
        var arrGrids = GlobalData.gameGridCells
        var range = this.bombEffect.getComponent(UITransform).width;
        var resultArrs = []
        for (var rows of arrGrids) {
            if (rows) {
                rows.forEach(cell => {
                    if (cell && Vec3.distance(cell.node.worldPosition, targetPos) <= range) {
                        resultArrs.push(cell)
                    }
                })
            }
        }
        this.ClearGridsFunc(resultArrs, targetPos)
    }
    updateMovePos(deltaX: number, deltaY: number) {
        Tools.createRect(this.bombEffect, this.sizeCheckBomb)
        var pos = this.bombEffect.getWorldPosition();
        let targetX = deltaX + pos.x
        let targetY = deltaY + pos.y
        this.bombPosSet(targetX, targetY)
    }
    bombPosSet(targetX: number, targetY: number) {

        let rect = GlobalData.gridSceneRect
        if (!rect) {
            return;
        }
        let minX = rect.x + this.sizeCheckBomb.width * 0.5;
        let maxX = rect.x + rect.width - this.sizeCheckBomb.width * 0.5;

        let maxY = rect.y + rect.height - this.sizeCheckBomb.height * 0.5 - 2 * GridCell.GRID_SIZE;
        if (targetX < minX) {
            targetX = minX
        }
        if (targetX > maxX) {
            targetX = maxX;
        }

        if (targetY > maxY) {
            targetY = maxY;
        }
        this.bombEffect.setWorldPosition(targetX, targetY, 0)
    }
    resetBomb() {
        this.bombEffect.active = false;
        var uiNode = UIMananger.instance.node;
        uiNode.off(Input.EventType.TOUCH_MOVE, this.onMoveBomb, this)
        uiNode.off(Input.EventType.TOUCH_END, this.onDropBomb, this)
        uiNode.off(Input.EventType.TOUCH_CANCEL, this.onDropBomb, this)
    }
    onClickHelp() {
        this.guideEndNotice.showGuide(true)
    }

    setRedNotice(bol: boolean) {
        this.redNotice.node.active = bol;
        Tween.stopAllByTarget(this.redNotice)
        if (bol) {
            Tools.TweenAlphaAni(this.redNotice, 0, 0.5).to(0.5, { opacity: 255 }).union().repeat(5).call(() => {
                this.setRedNotice(false)
            }).start()
        }
    }
    onClickOpenDayAward() {
        UIMananger.instance.showWin("DayAwardWin")
    }
    onCheckDayAwardRed() {
        this.redPoint.isRed = GlobalData.onCheckIsCanSign()
    }
}


