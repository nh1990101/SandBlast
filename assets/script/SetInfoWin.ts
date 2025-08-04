import { _decorator, Component, EditBox, Node, Sprite } from 'cc';
import { BaseWin } from './BaseWin';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { Tools } from './Tools';
import { GlobalData } from './GlobalData';
import { UIMananger } from './UIMananger';
import { Platform } from './Platform';

const { ccclass, property } = _decorator;

@ccclass('SetInfoWin')
export class SetInfoWin extends BaseWin {
    @property(EditBox)
    ed_name: EditBox;
    @property(Sprite)
    headIcon: Sprite
    start() {
        EventManager.Instance.addListener(GameEvent.HEAD_CHANGE_UPDATE, this.onUpdateHead, this)
    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();

    }
    onUpdateHead() {
        Tools.setSprite(this.headIcon, "head" + GlobalData.headId, `ui/head`)
    }
    onClickHead() {
        UIMananger.instance.showWin("HeadSelectWin")
    }
    onClickSave() {
        var nickName = this.ed_name.textLabel.string;
        if (nickName == "") {
            UIMananger.instance.showFlyNotice(GlobalData.getLangByIdx(29))
        } else {
            GlobalData.nickName = nickName
            GlobalData.gameData.nickname=nickName;
            GlobalData.gameData.headId=GlobalData.headId>=0?GlobalData.headId:0;
            Platform.commitInfo();
            UIMananger.instance.showFlyNotice(GlobalData.getLangByIdx(37))
            this.closeWin();
            
        }
    }
    onClickClose() {
        UIMananger.instance.closeWin("RankWin")
        this.closeWin();
    }
}


