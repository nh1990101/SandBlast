import { _decorator, Component, Node, tween, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('BaseWin')
export class BaseWin extends Component {
    @property(Node)
    winBg: Node
    start() {

    }

    update(deltaTime: number) {

    }
    showWin(...param) {
        this.node.active = true;
        this.node.setSiblingIndex(this.node.parent.children.length - 1);
        if (this.winBg) {
            this.winBg.setScale(new Vec3(0.1, 0.1, 0.1))
            tween(this.winBg).to(0.2, { scale: Vec3.ONE }).start();
        }
    }
    closeWin() {
        this.node.active = false;
    }
}

