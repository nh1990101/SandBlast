import { _decorator, Component, Label, Node } from 'cc';
import { GlobalData } from './GlobalData';
import { Tools } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('DayAwardCell')
export class DayAwardCell extends Component {
    @property(Label)
    lb_day: Label;
    @property(Label)
    lb_awardNum: Label;
    @property(Node)
    gotten: Node;
    start() {

    }

    update(deltaTime: number) {

    }
    setData(day: number) {
        var arrConfig = GlobalData.config.dayAwards
        this.lb_day.string = Tools.replacePlaceholders(GlobalData.getLangByIdx(5), day)
        var signDay = GlobalData.signDay;
        if (signDay >= day) {
            this.gotten.active = true;
        } else {
            this.gotten.active = false;
            this.lb_awardNum.string = GlobalData.config.dayAwards[day - 1] + ""
        }
        this.lb_awardNum.string = "" + arrConfig[day - 1]


    }
}


