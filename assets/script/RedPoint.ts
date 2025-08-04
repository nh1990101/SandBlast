import { _decorator, Component, Node, Tween, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('RedPoint')
export class RedPoint extends Component {
    private _isRed: boolean
    private _targetScale = new Vec3(1.5, 1.5, 1.5)
    start() {

    }

    update(deltaTime: number) {

    }
    get isRed(): boolean {
        return this._isRed
    }
    set isRed(val: boolean) {
        this._isRed = val;
        this.node.active = val;
        Tween.stopAllByTarget(this.node)
        if (val) {
            tween(this.node).to(0.4, { scale: this._targetScale }).to(0.4, { scale: Vec3.ONE }).union().repeatForever().start();
        }
    }
}


