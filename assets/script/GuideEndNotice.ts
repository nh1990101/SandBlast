import { _decorator, Component, Label, labelAssembler, Node, tween, Tween, UIOpacity, Vec3 } from 'cc';
import { Tools } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('GuideEndNotice')
export class GuideEndNotice extends Component {
    @property(UIOpacity)
    line0: UIOpacity;
    @property(UIOpacity)
    line1: UIOpacity;
    @property(Label)
    lb_notice: Label;

    targetScale = new Vec3(1.2, 1.2, 1)
    start() {

    }

    update(deltaTime: number) {

    }
    showGuide(bol: boolean) {
        this.node.active = bol;
        Tween.stopAllByTarget(this.line0)
        Tween.stopAllByTarget(this.line1)
        Tween.stopAllByTarget(this.lb_notice.node)
        if (bol) {
            Tools.TweenAlphaAni(this.line0, 0, 0.2).to(0.2, { opacity: 255 }).union().repeatForever().start();
            Tools.TweenAlphaAni(this.line1, 0, 0.2).to(0.2, { opacity: 255 }).union().repeatForever().start();
            tween(this.lb_notice.node).to(0.5, { scale: this.targetScale }).to(0.5, { scale: Vec3.ONE }).union().repeatForever().start();
        }
    }
    clear() {
        this.showGuide(false);
        // this.node.removeFromParent();
    }

}


