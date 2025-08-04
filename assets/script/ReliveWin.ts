import { _decorator, Component, Node } from 'cc';
import { BaseWin } from './BaseWin';
import { TimerCounter } from './TimerCounter';
import { GlobalData } from './GlobalData';
import { Platform } from './Platform';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { UIMananger } from './UIMananger';
const { ccclass, property } = _decorator;

@ccclass('ReliveWin')
export class ReliveWin extends BaseWin {
    @property(TimerCounter)
    lb_timer: TimerCounter
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();
        // Platform.customAdShow(true)
        // Platform.bannarAdvShow(true)
        this.lb_timer.startCountdown(GlobalData.config.reliveCounter, this.counterTimeOut.bind(this))
    }
    counterTimeOut() {
        this.closeWin();
        UIMananger.instance.showWin("ResultWin")
    }
    onClickRelive() {
        this.lb_timer.pause();
        if (!Platform.rewardAdv(this.reliveFunc.bind(this), true, this.resumeFunc.bind(this))) {
            this.reliveFunc();
        }
    }
    resumeFunc() {
        this.lb_timer.resume();
    }
    closeWin(): void {
        super.closeWin();
        // Platform.customAdShow(false)
        // Platform.bannarAdvShow(false)
        this.lb_timer.stopCountdown();
    }
    reliveFunc() {
        EventManager.Instance.dispatch(GameEvent.RELIVE_GAME)
        this.closeWin();
    }

}


