import { _decorator, Animation, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('EffectPlayer')
export class EffectPlayer extends Component {
    @property(Animation)
    animation: Animation;

    private _callfunc: (...any: any[]) => void
    private _thm: any;
    start() {

    }

    update(deltaTime: number) {

    }
    play<TFunction extends (...any: any[]) => void>(clipName: string, callFunc: TFunction, thm: any) {
        this._callfunc = callFunc;
        this._thm = thm;
        if (!this.animation) {
            this.animation = this.getComponent(Animation)
        }
        if (callFunc) {
            this.animation.once(Animation.EventType.FINISHED, this._callfunc, this._thm)
        }
        if (!this.animation) {
            return;
        }
        this.animation.play(clipName)
        // if (this._callfunc) {
        //     this._callfunc.bind(thm,...params);
        // }
    }
}


