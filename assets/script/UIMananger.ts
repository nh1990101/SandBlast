import { _decorator, Component, Node, Vec3 } from 'cc';
import { BaseWin } from './BaseWin';
import { AssetMgr } from './AssetMgr';
const { ccclass, property } = _decorator;
export const WIN_NAMES = ["SetWin", "FlyNotice", "NextNoticeWin", "ReliveWin", "ResultWin", "RankWin", "DayAwardWin", "NoticeWin", "SetInfoWin", "HeadSelectWin"] as const
type WIN_NAMES<S extends string> = S
@ccclass('UIMananger')
export class UIMananger extends Component {
    public static instance: UIMananger
    protected win: Map<string, BaseWin>

    @property(Node)
    parentTemp: Node

    start() {
        this.win = new Map<string, BaseWin>();
        UIMananger.instance = this;
        this.parentTemp=this.node;
    }

    update(deltaTime: number) {

    }

    public showWin(winName: WIN_NAMES<typeof WIN_NAMES[number]>, ...params) {
        var win = this.win.get(winName);
        if (win) {
            win.showWin(...params)

            return win;
        }
        AssetMgr.createPrefab(`win/${winName}`, Vec3.ZERO, this.node).then((winNode) => {
            var win = (winNode as Node).getComponent(BaseWin)
            this.win.set(winName, win);
            win.showWin(...params)
            return win;
        })
    }
    public checkWinIsOpen(winName: WIN_NAMES<typeof WIN_NAMES[number]>): boolean {
        var win = this.getWinByName(winName);
        if (win) {
            return win.node.active
        }
        return false;
    }
    public showFlyNotice(content: string) {
        this.showWin("FlyNotice", content)
    }
    public getWinByName(name: string): BaseWin {
        return this.win.get(name)
    }
    public closeWin(winName: WIN_NAMES<typeof WIN_NAMES[number]>) {
        var win = this.getWinByName(winName)
        if (win) {
            win.closeWin();//.active = false;
        }
    }
}

