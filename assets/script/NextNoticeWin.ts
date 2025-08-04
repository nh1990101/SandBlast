import { _decorator, Component, Label, Node, ParticleSystem2D } from 'cc';
import { BaseWin } from './BaseWin';
import { GlobalData } from './GlobalData';
import { Tools } from './Tools';

import { AudioMgr } from './AudioMgr';
import { Platform } from './Platform';

const { ccclass, property } = _decorator;

@ccclass('NextNoticeWin')
export class NextNoticeWin extends BaseWin {
    @property(Label)
    lb_awardNum: Label;
    @property(Label)
    lb_lv: Label;
    @property(ParticleSystem2D)
    particle:ParticleSystem2D
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin()
        AudioMgr.inst.playRemoteSound("upgrade",true)
        var lv = Tools.getLvByScore(GlobalData.curScore)
        this.lb_lv.string = "Lv." + lv;

        var awardMoney = GlobalData.config.perCopyAwardMoney;
        this.lb_awardNum.string = "X" + awardMoney
        // GlobalData.updateMoney(GlobalData.money + awardMoney);
        this.particle.resetSystem();
        
        Platform.interAdvShow(true);
        // Platform.bannarAdvShow(true)
        // Platform.customAdShow(true)
    }
    closeWin(): void {
        super.closeWin();
        var awardMoney = GlobalData.config.perCopyAwardMoney;
        GlobalData.updateMoney(GlobalData.money + awardMoney);
        Platform.interAdvShow(false);
        // Platform.bannarAdvShow(false)
        // Platform.customAdShow(false)
    }
}


