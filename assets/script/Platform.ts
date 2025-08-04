import { _decorator, Component, native, Node, sys, UITransform, view } from 'cc';
import "minigame-api-typings"
import { UIMananger } from './UIMananger';
import { GlobalData, UserGameData } from './GlobalData';
import { HttpClient } from './HttpClient';
import { LocalStorage } from './LocalStorage';
import { ATRewardedVideoSDK } from '../TopOnSDK/AnyThinkAds/ATRewardedVideo';
import { TopOnAPI } from './TopOnAPI';
import { IOS, JSB } from 'cc/env';

const { ccclass, property } = _decorator;
export enum Plat {
    LOCAL = 0,
    WX = 1,
    DOUYIN = 2,
    IOS_TOP_ON = 3,
}
var tt: WechatMinigame.Wx = window["tt"];
@ccclass('Platform')
export class Platform {
    public static platform: Plat;
    protected static curBannar: WechatMinigame.CustomAd;
    protected static curBannar2: WechatMinigame.BannerAd;
    protected static curInterAdv: WechatMinigame.InterstitialAd
    protected static advReward: WechatMinigame.RewardedVideoAd
    protected static customAd: WechatMinigame.CustomAd
    protected static uniUrl: string = "https://fc-mp-08dd282f-d6fb-4a87-b266-2f476523bf3f.next.bspapp.com";
    /**平台检测初始化 */
    public static checkPlatform() {
        console.log("平台检测")
        if (Platform.isWX()) {
            Platform.platform = Plat.WX;
        } else if (Platform.isDouYin()) {
            Platform.platform = Plat.DOUYIN;
            const tmplIds = ["MSGxx", "MSGxx"];
            tt.requestSubscribeMessage({//必接订阅项
                tmplIds: tmplIds,
                complete: (res) => {
                    // tt.showModal({
                    //     title: "订阅完成",
                    //     content: JSON.stringify(res),
                    // });
                    console.log("订阅完成")
                },
            });
        } else if (JSB&&IOS) {
            Platform.platform = Plat.IOS_TOP_ON;
        } else {
            Platform.platform = Plat.LOCAL;
        }
        if (Platform.isDouYin()) {
            var checkScenceFunc = tt["checkScene"]
            if (checkScenceFunc) {
                checkScenceFunc({
                    scene: "sidebar", success: res => {
                        console.log("checkScene回调成功：" + res)
                        GlobalData.douyinIsCanShowLeftMask = res.isExist;

                    }
                })
            }
            GlobalData.isFromDouyinLeftMask = window["isFromDouyinLeftMask"]

        }
        console.log("平台" + Platform.platform)
    }
    public static isWX(): boolean {
        return window["wx"] && !this.isDouYin()
    }
    public static isLocal(): boolean {
        return Plat.LOCAL == Platform.platform;
    }
    public static isDouYin(): boolean {
        return window["tt"]
    }
    public static isIOSTopOn(): boolean {
        return Plat.IOS_TOP_ON == Platform.platform;
    }
    public static init() {
        if (Platform.platform != Plat.LOCAL) {
            if (this.isIOSTopOn()) {
                console.log("初始化TOPON API")
                TopOnAPI.instance.init();
            } else {
                console.log("预加载广告")
                if (!Platform.isLocal()) {

                    this.advReward = wx.createRewardedVideoAd({ adUnitId: GlobalData.config.adv1 })
                    let rewardedVideoAd = this.advReward;
                    rewardedVideoAd.onLoad(() => {
                        console.log('激励视频 广告加载成功')
                    })
                    rewardedVideoAd.onError(err => {
                        console.log(err)
                    })

                    // let interstitialAd = wx.createInterstitialAd({ adUnitId: GlobalData.config.adv3 })
                    // interstitialAd.onLoad(() => {
                    //     console.log('插屏 广告加载成功')

                    // })
                    // this.curInterAdv = interstitialAd
                }
            }
        }

    }
    private static ATRewardVideoListerner() {

    }
    public static rewardAdv(success: Function, isWatchAdv: boolean = true, fail?: Function) {

        if (GlobalData.config.isSupportAdv && !Platform.isLocal()) {
            if (Platform.isIOSTopOn()) {
                TopOnAPI.instance.showRewardedAd(success, fail)
            } else {
                let rewardedVideoAd = this.advReward;//wx.createRewardedVideoAd({ adUnitId: AssetMgr.instance.RES_CONFIG.advID })

                rewardedVideoAd.show().catch(err => console.log(err))
                rewardedVideoAd.offClose();

                rewardedVideoAd.onClose(res => {
                    // 用户点击了【关闭广告】按钮
                    // 小于 2.1.0 的基础库版本，res 是一个 undefined
                    if (res && res.isEnded || res === undefined) {
                        // 正常播放结束，可以下发游戏奖励
                        // LocalStorage.setMissionPro(1)
                        success();
                    }
                    else {
                        // 播放中途退出，不下发游戏奖励
                        if (fail) {
                            fail();

                        } else {
                            UIMananger.instance.showFlyNotice(GlobalData.getLangByIdx(8))

                        }
                    }
                })
            }
            return true;
        } else {
            if (isWatchAdv) {

                // LocalStorage.setMissionPro(1)
            }

            UIMananger.instance.showFlyNotice("成功观看广告（测试）")
            return false;
        }

    }
    /**插屏广告展示 */
    public static interAdvShow(isShow: boolean) {
        var config = GlobalData.config
        if (!this.isLocal() && config.isSupportAdv) {
            if (Platform.isIOSTopOn()) {
                TopOnAPI.instance.showInterstitialAd(isShow)
            } else {
                if (this.curInterAdv) {
                    this.curInterAdv.destroy();
                }
                if (isShow) {

                    let interstitialAd = wx.createInterstitialAd({ adUnitId: config.adv3 })
                    interstitialAd.onLoad(() => {
                        console.log('插屏 广告加载成功')
                        interstitialAd.show().catch((err) => {
                            console.error(err)
                        })
                    })
                    this.curInterAdv = interstitialAd
                }
            }
        }
    }
    /**BANNAR广告 */
    public static bannarAdvShow(isShow: boolean) {
        var config = GlobalData.config
        if (!this.isLocal() && config.isSupportAdv) {
            if (Platform.isIOSTopOn()) {
                TopOnAPI.instance.showBannerAd(isShow)
            } else {
                if (this.curBannar) {
                    this.curBannar.destroy();
                }
                if (isShow) {
                    let bannerAd = wx.createCustomAd({
                        adIntervals: 30,
                        adUnitId: config.adv2,
                        style: {
                            left: (wx.getSystemInfoSync().screenWidth - 360) * 0.5,
                            top: 40,
                            width: 360,
                            fixed: true // fixed 只适用于小程序环境
                        }
                    })
                    bannerAd.onError(err => {
                        console.log(err)
                    })
                    bannerAd.onLoad(() => {
                        console.log('banner 广告加载成功')
                        bannerAd.show().then(() => console.log('banner 广告显示')).catch(err => console.log(err))
                    })
                    // bannerAd.onResize(res => {
                    //     let info = wx.getSystemInfoSync()
                    //     console.log("屏幕宽高:" + info.screenWidth, info.screenHeight)
                    //     console.log("BANNAR宽高：" + bannerAd.style.realWidth, bannerAd.style.realHeight)
                    //     bannerAd.style.left = (info.screenWidth - bannerAd.style.realWidth) * 0.5
                    // })

                    this.curBannar = bannerAd;
                }
            }
        }
    }
    /**BANNAR广告2 */
    public static bannarAdvShow2(isShow: boolean) {
        var config = GlobalData.config
        if (!this.isLocal() && config.isSupportAdv) {
            if (this.curBannar2) {
                this.curBannar2.destroy();
            }
            if (isShow) {
                let bannerAd = wx.createBannerAd({
                    adUnitId: config.adv4,
                    style: {
                        left: (wx.getSystemInfoSync().screenWidth - 360) * 0.5,
                        top: wx.getSystemInfoSync().screenHeight - 120,
                        width: 360,
                        height: 106,
                    }
                })
                bannerAd.onError(err => {
                    console.log(err)
                })
                bannerAd.onLoad(() => {
                    console.log('banner2 广告加载成功')
                    bannerAd.show().then(() => console.log('banner2 广告显示')).catch(err => console.log(err))
                })
                bannerAd.onResize(res => {
                    let info = wx.getSystemInfoSync()
                    console.log("屏幕宽高:" + info.screenWidth, info.screenHeight)
                    console.log("BANNAR2宽高：" + bannerAd.style.realWidth, bannerAd.style.realHeight)
                    bannerAd.style.left = (info.screenWidth - bannerAd.style.realWidth) * 0.5
                })

                this.curBannar2 = bannerAd;
            }
        }
    }
    /**原生广告 */
    public static customAdShow(isShow: boolean) {
        var config = GlobalData.config
        if (!this.isLocal() && config.isSupportAdv) {
            if (Platform.isIOSTopOn()) {
                // TopOnAPI.instance.showNativeAd(isShow)
            }
            else if (this.isWX()) {
                if (this.customAd) {
                    this.customAd.destroy();
                }
                if (isShow) {
                    let customAd = wx.createCustomAd({
                        adIntervals: 30,
                        adUnitId: config.adv4,
                        style: {
                            left: (wx.getSystemInfoSync().screenWidth - 360) * 0.5,
                            top: wx.getSystemInfoSync().screenHeight - 150,
                            width: 360,
                            fixed: true // fixed 只适用于小程序环境
                        }
                    })
                    customAd.onError(err => {
                        console.log(err)
                    })
                    customAd.show().then(() => console.log('原生广告显示')).catch(err => console.log(err))
                    customAd.onLoad(() => {
                        console.log('原生广告加载成功')
                    })

                    this.customAd = customAd;
                }
            } else if (this.isDouYin()) {
                this.bannarAdvShow2(isShow)
            }
        }
    }
    public static shake() {
        if (GlobalData.isDenyShake) {
            return;
        }
        if (Platform.isWX()) {
            wx.vibrateShort({ type: "heavy" })
        }else if(Platform.isIOSTopOn()){
            native.reflection?.callStaticMethod("IDFAPlugin", "VibrateShort");
        }
    }
    public static getRank(rightBtn: UITransform) {
        return new Promise((resolve, reject) => {

            if (Platform.platform != Plat.LOCAL) {

                if (GlobalData.userInfo || GlobalData.nickName) {
                    HttpClient.get(`${Platform.uniUrl}/BallRankGetRanks`, {
                        params: {
                            openid: GlobalData.myOpenId,
                            platform: Platform.platform
                        }
                    }).then((res) => {

                        // if (res["code"]) {
                        console.log("获取排行榜成功")
                        console.log(JSON.stringify(res))
                        GlobalData.ranks = res.data as UserGameData[];
                        resolve(GlobalData.ranks)
                        // }

                    })

                } else {

                    if (Platform.isIOSTopOn()) {
                        UIMananger.instance.showWin("SetInfoWin")
                    } else {
                        this.wxLoginGetUserInfo(rightBtn).then(() => {
                            this.login().then(() => {
                                this.getRank(rightBtn).then((ranks: UserGameData[]) => {
                                    resolve(ranks)
                                })
                            })
                        })
                    }
                }
            }
        })
    }
    public static async getOpenId(code: string) {

        return new Promise((resolve, reject) => {
            if (Platform.platform != Plat.LOCAL) {
                if (GlobalData.myOpenId) {
                    resolve({ data: { openid: GlobalData.myOpenId } })
                }
                wx.request({
                    url: `${Platform.uniUrl}/BallRankGetOpenId`, //仅为示例，并非真实的接口地址
                    data: {

                        js_code: code, grant_type: "authorization_code",
                        platform: Platform.platform,
                    },
                    header: {
                        'content-type': 'application/json' // 默认值
                    },
                    success(res) {
                        // if (res["code"]) {
                        console.log("收到密钥请求后获得的openid" + res.data["data"].openid)
                        resolve(res.data)
                        // }
                    }
                })

            }
        })

    }
    public static getUserUnniId() {
        return new Promise((resolve, reject) => {
            console.log("获取登录授权")
            if (GlobalData.myOpenId) {
                resolve(GlobalData.myOpenId)
            } else {
                if (Platform.isIOSTopOn()) {
                    if (sys.os === sys.OS.IOS) {
                        // 调用原生代码获取IDFA

                        var id = native.reflection?.callStaticMethod("IDFAPlugin", "getIDFA");
                        if (!id) {
                            console.log("id为空，用时间戳创建id")
                            id = "ios" + new Date().getTime();
                        }
                        console.log("获取到ID为：" + id)
                        GlobalData.myOpenId = id
                        console.log("赋值后openid=" + id)
                        LocalStorage.setItem("openid", id)
                        resolve(id)
                    }
                } else {

                    wx.login({
                        success: res => {
                            console.log("wx.login回调成功:" + res)

                            if (res.code) {
                                console.log("登录成功，code=" + res.code)
                                Platform.getOpenId(res.code).then(keyObj => {
                                    console.log("获取openid成功")
                                    GlobalData.myOpenId = keyObj["data"]["openid"]
                                    console.log("赋值后openid=" + GlobalData.myOpenId)
                                    LocalStorage.setItem("openid", GlobalData.myOpenId)
                                    resolve(keyObj)
                                })
                            }
                        },
                        fail: res => {
                            console.log("wx.login回调失败:" + res)
                        }
                    })
                }


            }
        })


    }
    public static async wxLoginGetUserInfo(uiTransform: UITransform) {
        return new Promise((resolve, reject) => {

            this.getUserUnniId().then(keyObj => {
                console.log("获取用户隐私头像信息")
                wx.getSetting({
                    success(res) {
                        if (Platform.isDouYin() || res.authSetting['scope.userInfo'] === true) {
                            uiTransform.node.active = false;
                            wx.getUserInfo({
                                success: (res) => {
                                    console.log("用户已授权头像等信息：" + res)
                                    // 已经授权，直接获取用户信息
                                    GlobalData.userInfo = res.userInfo;

                                    resolve(null)
                                },
                                fail: (res) => {
                                    console.log("用户拒绝授权")

                                    UIMananger.instance.showFlyNotice("授权失败")
                                    GlobalData.userInfo = { avatarUrl: "", city: "", gender: 0, nickName: "未授权用户", country: "", province: "", language: "zh_CN" }
                                    resolve(null)
                                }
                            });
                        } else {
                            uiTransform.node.active = true;
                            console.log("创建授权按钮")
                            Platform.createUserInfoButton(uiTransform, (res) => {
                                console.log(res)
                                if (res) {
                                    GlobalData.userInfo = res.userInfo;
                                    uiTransform.node.active = false;
                                    resolve(null)
                                }
                            })

                        }
                    },
                });

            })

        }
        )

    }
    public static commitResult(score: number) {
        if (Platform.platform != Plat.LOCAL) {

            HttpClient.get(`${Platform.uniUrl}/BallRankReportScore`, {
                params: {
                    openid: GlobalData.myOpenId,
                    maxScore: score,
                }
            }).then(() => {

                console.log("提交结果成功")
            })

        }
    }
    public static  commitInfo() {
        if (Platform.platform != Plat.LOCAL) {

            HttpClient.get(`${Platform.uniUrl}/BallRankUpdateInfo`, {
                params: {
                    openid: GlobalData.myOpenId,
                    headId: GlobalData.headId,
                    nickName: GlobalData.nickName,
                    avatar: GlobalData.userInfo ? GlobalData.userInfo.avatarUrl : ""
                }
            }).then(() => {
                console.log("提交结果成功")
                UIMananger.instance.closeWin("RankWin")
                UIMananger.instance.showWin("RankWin")
            })

        }
    }
    public static updateMoney() {
        if (Platform.platform != Plat.LOCAL) {

            HttpClient.get(`${Platform.uniUrl}/BallRankUpdateMoney`, {
                params: {
                    // userinfo: JSON.stringify(GlobalData.userInfo),
                    openid: GlobalData.myOpenId,
                    money: GlobalData.money,

                }
            }).then(() => {
                console.log("更新金币成功")

            })

        }
    }
    public static async login() {
        return new Promise((resolve, reject) => {

            if (Platform.platform != Plat.LOCAL) {

                console.log("云函数login，openid=" + GlobalData.myOpenId)
                HttpClient.get(`${Platform.uniUrl}/BallRankLogin`, {
                    params: {
                        // userinfo: JSON.stringify(GlobalData.userInfo),
                        openid: GlobalData.myOpenId,
                        platform: Platform.platform,
                        maxScore: GlobalData.maxScore,
                        money: GlobalData.money,

                    }
                }).then(res => {
                    console.log(JSON.stringify(res));

                    let userData = res
                    console.log("登录成功：res=" + userData)
                    if (!userData.data) {
                        console.log("res.data[0]为空")
                        resolve(null)
                    } else {
                        
                        GlobalData.gameData = userData.data;
                        GlobalData.updateData(GlobalData.gameData)
                        resolve(GlobalData.gameData)
                    }
                });

            }
        })
    }
    /**
 * 通过Node获取微信Rect
 */
    public static getWxRect(uiTransform: UITransform) {
        let sysInfo = wx.getSystemInfoSync()
        let rect = uiTransform.getBoundingBoxToWorld();
        let ratio = window.devicePixelRatio;
        let scale = view.getScaleX();
        let factor = scale / ratio;
        var left = rect.x * factor;
        var top = sysInfo.windowHeight - (rect.y + rect.height) * factor;
        var width = rect.width * factor;
        var height = rect.height * factor;
        return { left: left, top: top, width: width, height: height };
    }
    /**
     * 创建用户信息按钮
     */
    public static createUserInfoButton(uiTransform: UITransform, callback: any): WechatMinigame.UserInfoButton {
        var rect = this.getWxRect(uiTransform);
        var button = wx.createUserInfoButton({
            type: "text",
            text: "",
            style: {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                // backgroundColor: '#ff0000',
                height: rect.height,
                backgroundColor: ''
            }
        });
        button.onTap((res) => {
            //授权成功
            if (res.userInfo) {
                if (callback) {
                    callback(res);
                    button.destroy();
                }
                // res.userInfo.nickName;  //昵称
                // res.userInfo.avatarUrl; //头像链接
            }
            //授权失败
            else {
            }
        })
        /*
        button.show();      //显示
        button.hide();      //隐藏
        */
        return button;
    }
}



