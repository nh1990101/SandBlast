import { _decorator, Component, EventTouch, Input, Node } from 'cc';
import { BaseWin } from './BaseWin';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { GlobalData } from './GlobalData';

const { ccclass, property } = _decorator;

@ccclass('HeadSelectWin')
export class HeadSelectWin extends BaseWin {
    @property(Node)
    selecter: Node;
    @property([Node])
    headList: Node[] = []
    start() {
        this.headList.forEach(head => {
            head.on(Input.EventType.TOUCH_START, this.onClickHead, this)
        })
    }

    update(deltaTime: number) {

    }
    showWin(): void {
        super.showWin();
    }
    onClickComfirm() {
        EventManager.Instance.dispatch(GameEvent.HEAD_CHANGE_UPDATE)
        this.closeWin();
    }
    onClickHead(e: EventTouch) {
        var headNode = (e.currentTarget as Node)
        var pos = headNode.getWorldPosition()
        this.selecter.setWorldPosition(pos);
        GlobalData.headId = Number(headNode.name.replace("head", ""))
        console.log("head"+GlobalData.headId)
    }

}


