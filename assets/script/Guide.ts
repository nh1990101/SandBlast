import { _decorator, Component, Label, Node, tween, Tween, UITransform, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

export enum GUIDE_TYPE {
    SCALE,
    MOVE,
}
export interface GUIDE_DATA {
    guideType: GUIDE_TYPE
    targetPos?: Vec3
    showText: string
    fromPos: Vec3
}
@ccclass('Guide')
export class Guide extends Component {
    @property(Label)
    lb_guideTxt: Label;
    @property(Node)
    finger: Node
    private _targetScale = new Vec3(1.2, 1.2, 0)
    private _oldScale = new Vec3(1, 1, 1)
    protected step = 0;
    protected curGuide: GUIDE_DATA;
    protected guides: GUIDE_DATA[]

    start() {
        // this.node.active = false;
    }

    update(deltaTime: number) {

    }
    showGuide(data: GUIDE_DATA[]) {
        if (data) {
            this.guides = data;
            this.step = -1;
            this.handlerNextGuide();
        }
    }
    handlerNextGuide(): boolean {
        this.step++;
        if (this.guides.length - 1 < this.step) {
            this.hideGuide();
            return false;
        }
        this.curGuide = this.guides[this.step];
        var guide = this.curGuide;
        var fingerSize = this.finger.getComponent(UITransform).contentSize
        guide.fromPos.x += fingerSize.x * 0.5
        guide.fromPos.y -= fingerSize.y * 0.5

        if (guide.targetPos) {
            guide.targetPos.x += fingerSize.x * 0.5
            guide.targetPos.y -= fingerSize.y * 0.5
        }
        this.lb_guideTxt.string = guide.showText
        this.node.active = true;
        Tween.stopAllByTarget(this.finger)
        this.node.setWorldPosition(guide.fromPos)
        switch (guide.guideType) {
            case GUIDE_TYPE.MOVE:
                if (guide.targetPos) {
                    tween(this.finger).to(0.8, { worldPosition: guide.targetPos }).to(0.8, { worldPosition: guide.fromPos }).union().repeatForever().start();
                }
                break;
            case GUIDE_TYPE.SCALE:
                tween(this.finger).to(0.2, { scale: this._targetScale }).to(0.2, { scale: this._oldScale }).union().repeatForever().start();
                break;
        }
        return true;
    }
    hideGuide() {
        this.node.active = false;
    }
    clearGuide() {
        this.hideGuide()
        this.guides = []
        this.step = -1;
    }
}


