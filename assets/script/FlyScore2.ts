import { _decorator, Color, Component, Node, Sprite, tween, Tween, UIOpacity, Vec3 } from 'cc';
import { NumberTexture } from './NumberTexture';
import { AssetMgr } from './AssetMgr';
import { Tools } from './Tools';
import { AudioMgr } from './AudioMgr';
const { ccclass, property } = _decorator;

@ccclass('FlyScore2')
export class FlyScore2 extends Component {
    @property(Sprite)
    hitFont: Sprite;
    @property(NumberTexture)
    comboNumber: NumberTexture
    @property(Node)
    comboContainer: Node;


    protected fromPos1 = new Vec3(0, 700, 0)
    protected fromPos2 = new Vec3(0, 250, 0)
    start() {
        this.node.active = false;
    }

    update(deltaTime: number) {

    }
    showCombo(comboNum: number) {
        this.node.active = true;
        if (comboNum > 1) {
            var hitType = 6;
            switch (comboNum) {
                case 2:
                case 3:
                    hitType = 1;
                    break;
                case 4:
                case 5:
                    hitType = 2;
                    break;
                case 6:
                case 7:
                    hitType = 3;
                    break;
                case 8:
                case 9:
                    hitType = 4;
                    break;
                case 10:
                case 11:
                    hitType = 5;
                    break;
                default:
                    hitType = 6;
                    break;
            }
            if (comboNum > 3) {

                AudioMgr.inst.playRemoteSound((hitType - 1) + "", true)
            }
            this.hitFont.node.active = true;
            AssetMgr.setSpriteFromAtlas("hit" + hitType, this.hitFont, "ui/commonUI2")
            Tween.stopAllByTarget(this.hitFont.node)
            var opacity = this.hitFont.node.getComponent(UIOpacity);
            Tween.stopAllByTarget(opacity)

            this.hitFont.node.setPosition(this.fromPos1);
            Tools.setSpriteAlpha(opacity, 1)
            tween(this.hitFont.node).to(0.1, { position: new Vec3(0, 350, 0) }).to(0.2, { scale: new Vec3(1.5, 1.5) }).to(0.1, { scale: Vec3.ONE }).delay(1).union().call(() => {
                Tools.TweenAlphaAni(opacity, 0, 1).start();
            }).start();


        } else {
            this.hitFont.node.active = false;
        }
        var opacity2 = this.comboContainer.getComponent(UIOpacity);
        Tween.stopAllByTarget(this.comboContainer)
        Tween.stopAllByTarget(opacity2)
        this.comboNumber.setNum(comboNum)

        Tools.setSpriteAlpha(opacity2, 1)
        this.comboContainer.setScale(new Vec3(0.1, 0.1, 0.1))
        tween(this.comboContainer).to(0.2, { scale: new Vec3(1.5, 1.5) }).to(0.1, { scale: Vec3.ONE }).delay(0.5).union().call(() => {
            Tools.TweenAlphaAni(opacity2, 0, 1).start();
        }).start();

    }
}


