import { _decorator, CCInteger, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TestGridCell')
export class TestGridCell extends Component {
    @property(CCInteger)
    strContent: number;
    start() {

    }

    update(deltaTime: number) {

    }
    updateCell(content: number) {
        this.strContent = content;
    }
}


