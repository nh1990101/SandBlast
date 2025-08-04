import { _decorator, Color, Component, Label, Node, Sprite, Tween, tween, UIOpacity, Vec3 } from 'cc';
import { AssetMgr } from './AssetMgr';
import { Tools } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('FlyScore')
export class FlyScore extends Component {
    @property(Label)
    lb_score: Label;

    protected targetScale: Vec3 = new Vec3(1.2, 1.2, 1)
    protected targetPos: Vec3 = new Vec3(0, 300, 1)

    start() {

    }

    update(deltaTime: number) {

    }
    showScore(val: number, color: Color) {
        var opacity = this.node.getComponent(UIOpacity);
        Tween.stopAllByTarget(opacity)
        Tools.setSpriteAlpha(opacity, 1)
        this.lb_score.string = "+" + val;
        this.lb_score.color = color;
        var labelNode = this.lb_score.node
        Tween.stopAllByTarget(labelNode)
        labelNode.setScale(0.1, 0.1);
        labelNode.setPosition(0, 0);
        tween(labelNode).to(0.2, { scale: this.targetScale }).to(0.1, { scale: Vec3.ONE }).to(1, { position: this.targetPos }).union().call(() => {
            Tools.TweenAlphaAni(opacity, 0, 1).call(() => {
                this.removeThis();
            }).start();
        }).start();
    }
    removeThis() {
        // AssetMgr.removeNode(this.node, "FlyScore")
    }
}


