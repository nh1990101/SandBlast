import { _decorator, Component, Label, Node } from 'cc';
import { BaseWin } from './BaseWin';
import { Tools } from './Tools';
import { GlobalData } from './GlobalData';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { Plat, Platform } from './Platform';
const { ccclass, property } = _decorator;

@ccclass('ResultWin')
export class ResultWin extends BaseWin {
    @property(Label)
    lb_score: Label;
    @property(Label)
    lb_bestScore: Label;
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();
        this.lb_score.string = Tools.formatNumberWithCommas(GlobalData.curScore)
        this.lb_bestScore.string = Tools.formatNumberWithCommas(GlobalData.maxScore)
        Platform.commitResult(GlobalData.maxScore)
        // Platform.customAdShow(true)
        // Platform.bannarAdvShow(true)
        Platform.interAdvShow(true)
    }
    closeWin(): void {
        super.closeWin();
        // Platform.interAdvShow(false)
        // Platform.customAdShow(false)
        Platform.bannarAdvShow(false)
    }
    onClickRestart() {
        EventManager.Instance.dispatch(GameEvent.GAME_RESTART)
        this.closeWin();
    }
}


