import { _decorator, Component, Node, RichText } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('NumberTexture')
export class NumberTexture extends Component {
    @property(RichText)
    richText: RichText;
    start() {

    }

    update(deltaTime: number) {

    }
    setNum(num: number) {
        var strNum = num + ""
        var arrNum = strNum.split("")
        var result = ""
        for (let i = 0; i < arrNum.length; i++) {

            result += `<img src="${arrNum[i]}"/>`
        }
        this.richText.string = result;
    }
}


