import { _decorator, Component, ImageAsset, Label, Node, Sprite, SpriteFrame } from 'cc';
import { GlobalData, UserGameData } from './GlobalData';
import { AssetMgr } from './AssetMgr';
import { Tools } from './Tools';
const { ccclass, property } = _decorator;

@ccclass('RankCell')
export class RankCell extends Component {
    @property(Label)
    lb_rank: Label;
    @property(Label)
    lb_name: Label;
    @property(Sprite)
    headIcon: Sprite;
    @property(Label)
    lb_score: Label;
    start() {

    }

    update(deltaTime: number) {

    }
    public setData(data: UserGameData, idx: number) {
        this.lb_rank.string = (idx + 1) + ""
        if (!data.nickname) {
            var len = data.openid.length

            this.lb_name.string = GlobalData.getLangByIdx(30) + data.openid.substring(len - 4);
        } else {
            this.lb_name.string = data.nickname;
        }

        this.lb_score.string = Tools.formatNumberWithCommas(data.maxScore)
        if (data.headId >= 0) {
            Tools.setSprite(this.headIcon, `head${data.headId}`, `ui/head`)
        } else {
            if (data.avatar) {
                AssetMgr.getRemoteResByUrl(data.avatar, ImageAsset, '.png').then(data => {

                    this.headIcon.spriteFrame = SpriteFrame.createWithImage(data);
                })
            } else {
                Tools.setSprite(this.headIcon, `head0`, `ui/head`)
            }

        }

    }
    public setMyData() {
        var myData: UserGameData;
        var arrRanks = GlobalData.ranks;
        var len = arrRanks.length;
        for (let i = 0; i < len; i++) {
            let rank = arrRanks[i]
            if (rank.openid == GlobalData.myOpenId) {
                myData = rank;
                this.setData(myData, i)
                break;
            }
        }
        if (!myData) {

            this.lb_rank.string = GlobalData.getLangByIdx(33)
            if (GlobalData.gameData) {

                this.lb_name.string = GlobalData.gameData.nickname;
                this.lb_score.string = Tools.formatNumberWithCommas(GlobalData.gameData.maxScore);
                if (GlobalData.gameData.avatar) {
                    AssetMgr.getRemoteResByUrl(GlobalData.gameData.avatar, ImageAsset, '.png').then(data => {

                        this.headIcon.spriteFrame = SpriteFrame.createWithImage(data);
                    })
                } else {
                    var headId=GlobalData.gameData.headId;
                    if(!headId){
                        headId=GlobalData.headId??0;
                    }
                     Tools.setSprite(this.headIcon, `head${GlobalData.gameData.headId}`, `ui/head`)
                }

            } else {

                this.lb_name.string = GlobalData.getLangByIdx(34)
                this.lb_score.string = Tools.formatNumberWithCommas(GlobalData.maxScore);
            }
        }
    }
}


