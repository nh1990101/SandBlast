import { _decorator, Component, Label, Node } from 'cc';
import { BaseWin } from './BaseWin';
const { ccclass, property } = _decorator;

@ccclass('NoticeWin')
export class NoticeWin extends BaseWin {
    @property(Label)
    lb_content: Label
    @property(Node)
    btnAdvComfirm: Node;
    @property(Node)
    btnComfirm: Node;

    private _comfirm: Function;
    private _cancle: Function;
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(showText: string, isAdvModel: boolean, comfirmFunc: Function, cancleFunc: Function): void {
        super.showWin();
        this.lb_content.string = showText;
        this._comfirm = comfirmFunc
        this._cancle = cancleFunc
        if (isAdvModel) {
            this.btnComfirm.active = false;
            this.btnAdvComfirm.active = true;
        } else {
            this.btnComfirm.active = true;
            this.btnAdvComfirm.active = false;
        }
    }
    onClickComfirm() {
        if (this._comfirm) {
            this._comfirm();
        }
        this.closeWin();
    }
    onClickCancle() {
        if (this._cancle) {
            this._cancle();
        }
        this.closeWin();
    }
}


