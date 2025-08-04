import { _decorator, Component, Label, Node, Tween, tween, Vec3, Widget } from 'cc';
import { BaseWin } from './BaseWin';
const { ccclass, property } = _decorator;

@ccclass('FlyNotice')
export class FlyNotice extends BaseWin {
    @property(Label)
    lb_notice: Label
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(content: string) {
        super.showWin()
        this.lb_notice.string = content;
        this.node.active = true;
        var widget = this.node.getComponent(Widget);
        Tween.stopAllByTarget(this.node)
        Tween.stopAllByTarget(widget)

        widget.verticalCenter = 0;

        this.node.setScale(new Vec3(0.1, 0.1, 0.1))
        tween(this.node).to(0.1, { scale: Vec3.ONE }).start();
        tween(widget).delay(1).to(0.2, { verticalCenter: 200 }).union().call(() => {
            this.node.active = false;
        }).start();
    }
}


