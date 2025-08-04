import { _decorator, Component, game, Node, Toggle } from 'cc';
import { BaseWin } from './BaseWin';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { GlobalData } from './GlobalData';
import { LocalStorage } from './LocalStorage';
import { Plat, Platform } from './Platform';
import { GameManager } from './GameManager';
import { GridCell } from './GridCell';
import { UIMananger } from './UIMananger';
import { TopOnAPI } from './TopOnAPI';

const { ccclass, property } = _decorator;

@ccclass('SetWin')
export class SetWin extends BaseWin {
    @property(Toggle)
    soundToggle: Toggle;
    @property(Toggle)
    shakeToggle: Toggle;
    @property(Toggle)
    xingnengModel: Toggle;
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();
        if(Platform.isIOSTopOn()){
            // TopOnAPI.instance.showDebuggerUI();
        }
        Platform.bannarAdvShow(true)
        Platform.customAdShow(true)
        this.soundToggle.isChecked = GlobalData.isDenySound
        this.shakeToggle.isChecked = GlobalData.isDenyShake
        this.xingnengModel.isChecked = GlobalData.isXingnengModel
    }
    closeWin(): void {
        super.closeWin();
        Platform.bannarAdvShow(false)
        Platform.customAdShow(false)
    }
    onClickReplay() {
        EventManager.Instance.dispatch(GameEvent.GAME_RESTART)
        this.closeWin();
    }
    onChangeSoundDeny() {

        GlobalData.updateSoundState(this.soundToggle.isChecked)
    }
    onChangeShakeDeny() {
        GlobalData.updateShakeState(this.shakeToggle.isChecked)
    }
    onClickClearData() {
        LocalStorage.clear();
    }
    onChangeXingneng() {
        var bol = this.xingnengModel.isChecked;

        if (bol != GlobalData.isXingnengModel) {
            //性能改变
            UIMananger.instance.showWin("NoticeWin", "模式改变后游戏将重新开始，是否改变？", false, this.onChangeModel.bind(this),this.cancelModel.bind(this))
        }

    }
    cancelModel() {
        this.xingnengModel.isChecked = GlobalData.isXingnengModel
    }
    onChangeModel() {
        var bol = this.xingnengModel.isChecked;
        GlobalData.isXingnengModel = bol;
        EventManager.Instance.dispatch(GameEvent.GAME_RESTART)
        this.closeWin();
    }
    onClickDelete(){
        UIMananger.instance.showWin("NoticeWin",GlobalData.getLangByIdx(36),false,()=>{
            LocalStorage.clear();
            Platform.commitResult(0);
            game.restart();
        })
    }
}


