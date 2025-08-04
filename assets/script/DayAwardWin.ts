import { _decorator, Component, Label, Node, ProgressBar, Sprite } from 'cc';
import { BaseWin } from './BaseWin';
import { GlobalData } from './GlobalData';
import { TimerCounter } from './TimerCounter';
import { DayAwardCell } from './DayAwardCell';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { Tools } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('DayAwardWin')
export class DayAwardWin extends BaseWin {
    @property(Label)
    lb_signDay: Label;
    @property([Node])
    gouList: Node[] = []
    @property(ProgressBar)
    proBar: ProgressBar;
    @property(TimerCounter)
    lb_timer: TimerCounter;
    @property([DayAwardCell])
    list: DayAwardCell[] = [];
    @property(Node)
    getAwardBtn: Node;
    @property(Node)
    nextDayNode: Node;
    @property(Label)
    lb_sevenDay: Label;
    @property(Sprite)
    sp_sevenGift: Sprite;
    @property(Node)
    sevenGiftGotten: Node;
    start() {
        // EventManager.Instance.addListener(GameEvent.)
    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();
        this.onUpdateData();
    }
    closeWin(): void {
        super.closeWin();
    }
    onUpdateData() {
        var arrConfig = GlobalData.config.dayAwards
        var signDay = GlobalData.signDay
        var fromIdx = Math.floor(signDay / 7) * 7

        this.lb_signDay.string = "" + signDay;
        this.proBar.progress = signDay / 28
        var showList = arrConfig.slice(fromIdx, fromIdx + 7)

        for (let i = 0; i < showList.length - 1; i++) {
            this.list[i].setData(fromIdx + i + 1)
        }
        var lastDay = showList[6];
        if (lastDay) {
            var day = (fromIdx + 7);

            this.lb_sevenDay.string = Tools.replacePlaceholders(GlobalData.getLangByIdx(5), day)
            Tools.setSprite(this.sp_sevenGift, "gift" + fromIdx)
            this.sevenGiftGotten.active = signDay >= day
        }
        for (let i = 0; i < this.gouList.length; i++) {
            var day = 7 * (i + 1)
            this.gouList[i].active = signDay >= day
        }
        this.getAwardBtn.active = GlobalData.onCheckIsCanSign();
        this.nextDayNode.active = !this.getAwardBtn.active
        if (this.nextDayNode.active) {
            var leftTime = Math.abs(Tools.getTimeDifferenceFromMidnight(GlobalData.signTime, 1))
            if (leftTime > 0) {
                leftTime += 1000;
                this.lb_timer.startCountdown(leftTime / 1000, this.onUpdateData.bind(this))
            }
        } else {
            this.lb_timer.stopCountdown();
        }
    }
    onClickGetAward() {
        GlobalData.getSignAward();
        this.onUpdateData();
    }
}


