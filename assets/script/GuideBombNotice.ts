import { _decorator, Component, Label, Node, tween, Tween, UIOpacity } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GuideBombNotice')
export class GuideBombNotice extends Component {
    @property(Label)
    lb_notice: Label;
    
    start() {

    }

    update(deltaTime: number) {

    }
    show(bol: boolean) {
        this.node.active = bol;
        var opacity = this.lb_notice.node.getComponent(UIOpacity)
        Tween.stopAllByTarget(opacity)
        if (bol) {
            tween(opacity).to(0.5, { opacity: 0 }).to(0.5, { opacity: 255 }).union().repeatForever().start();
        }
    }
}


