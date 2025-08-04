import { _decorator, Asset, assetManager, Component, ImageAsset, JsonAsset, Label, Node, profiler, ProgressBar, Sprite, SpriteFrame, Tween, tween, UITransform } from 'cc';
import { Plat, Platform } from './Platform';
import { LocalStorage } from './LocalStorage';
import { AssetMgr } from './AssetMgr';
import { GameConfig, GlobalData, LangConfig } from './GlobalData';
import { GameManager } from './GameManager';
import { JSB } from 'cc/env';
import "minigame-api-typings"
const { ccclass, property } = _decorator;

@ccclass('LoadingWin')
export class LoadingWin extends Component {
    @property(ProgressBar)
    proBar: ProgressBar;
    @property(Label)
    lb_pro: Label;
    @property(Label)
    lb_notice: Label;
    @property(Sprite)
    gameName: Sprite
    @property(Node)
    ageNotice: Node
    start() {

        Platform.checkPlatform();

        if (!Platform.isLocal()) {
            if (Platform.isIOSTopOn()) {
                this.lb_notice.node.active = false;
                this.ageNotice.active = false;
            } else {
                this.ageNotice.active = false;
                this.lb_notice.node.active = true;
                wx.showShareMenu({
                    success: (res) => {
                        console.log("分享成功" + res)
                    }
                })
            }

        }
        if(!JSB){
            console.log("非原生环境")
            this.gameLoading();
        }
       
    }
    public gameLoading(){
        this.setPro(10)
        Promise.all([this.loadLangConfig(), this.loadConfig()]).then(() => {
            this.setPro(20)
            this.setGameName();
            AssetMgr.preloadBundle().then(() => {
                AssetMgr.createPrefab("prefab/MainGame", this.node.worldPosition, this.node.parent).then((mainGameNode: Node) => {
                    mainGameNode.setSiblingIndex(0);
                    this.setPro(50);
                    var gameMgr = mainGameNode.getComponentInChildren(GameManager);
                    gameMgr.initGame(this);
                })
            })
        })
    }
    update(deltaTime: number) {
        this.lb_pro.string = (this.proBar.progress * 100).toFixed(1) + "%"
    }
    setPro(rate: number) {
        Tween.stopAllByTarget(this.proBar)
        tween(this.proBar).to(0.2, { progress: rate / 100 }).start();
        // this.proBar.progress = rate / 100;
    }
    public async loadConfig() {
        return new Promise((resolve, reject) => {

            this.getRemoteResByUrl("config", JsonAsset, ".json").then((gameseting) => {
                GlobalData.config = gameseting.json as GameConfig;
                console.log("游戏配置加载完毕")
                Platform.init();
                LocalStorage.initData();
                if (!Platform.isLocal()) {
                    Platform.getUserUnniId().then(() => {
                        Platform.login().then(() => {
                            resolve(this)
                        })
                    })
                } else {
                    resolve(null)
                }

            })
        })
    }
    public async loadLangConfig() {
        return new Promise((resolve, reject) => {
            console.log("语言包加载完毕")
            this.getRemoteResByUrl("LangConfig", JsonAsset, ".json").then((gameseting) => {
                GlobalData.langConfig = gameseting.json as LangConfig;

                resolve(this)

            })
        })
    }
    public getRemoteResByUrl<T extends Asset>(name: string, cls: new () => T, ext: string) {
        // if (Platform.isLocal()) {
        //     return AssetMgr.getRes(remoteUrl, cls)
        // } else {

        return new Promise<T>((resolve, reject) => {
            assetManager.loadRemote<T>(`https://kongdahong.xyz/SandBlast/${name}.json?ver=${new Date().getTime()}`, { ext: ext }, function (err, imageAsset) {

                resolve(imageAsset)
                // ...
            });
        })
        // }
    }
    setGameName() {
        var url = GlobalData.config.gameNameUrl[Platform.platform]+"?"+new Date().getTime();
        AssetMgr.getRemoteResByUrl(url, ImageAsset, '.png').then(data => {
            this.gameName.node.active = true;
            this.gameName.spriteFrame = SpriteFrame.createWithImage(data);
            var uiSize=this.gameName.getComponent(UITransform);
            if(uiSize){
                uiSize.width=data.width;
                uiSize.height=data.height
            }
            // console.log("size="+uiSize.width+","+uiSize.height)
        })
    }
}


