
import { ATInterstitialSDK } from '../TopOnSDK/AnyThinkAds/ATInterstitial';
import { ATBannerSDK } from '../TopOnSDK/AnyThinkAds/ATBanner';
import { GlobalData, TopOnParams } from './GlobalData';
import { ATRewardedVideoSDK } from '../TopOnSDK/AnyThinkAds/ATRewardedVideo';
import * as cc from 'cc';
import { _decorator, Button, Component } from 'cc';
import { ATNativeSDK, AdViewProperty } from '../TopOnSDK/AnyThinkAds/ATNative';
import { ATSplashSDK } from '../TopOnSDK/AnyThinkAds/ATSplash';
import { ATSDK } from '../TopOnSDK/AnyThinkAds/ATSDK';
const { ccclass, property } = _decorator;

@ccclass('TopOnAPI')
export class TopOnAPI {
    private static _instance: TopOnAPI
    public Constant: TopOnParams;
    private isBannerShow: boolean = true;
    private isNativeShow = true;
    private _rewardSuccessFunc: Function;
    private _reawardIsEnd: boolean;
    private _rewardFailFunc: Function;
    private _nativeAdViewProperty: AdViewProperty
    private isInnerShow: boolean = true;
    public static get instance(): TopOnAPI {
        if (!this._instance) {
            this._instance = new TopOnAPI();
        }
        return this._instance;
    }

    constructor() {
        this.Constant = GlobalData.config.TopOnParams;
    }
    public init() {
        this.initSDK();
        this.initListener();
        this.initAD();
        // this.showDebuggerUI();
    }
    public showRewardedAd(success: Function, fail: Function): void {
        this._rewardSuccessFunc = success;
        this._rewardFailFunc = fail;
        this._reawardIsEnd = false;
        ATRewardedVideoSDK.entryAdScenario(this.Constant.RewardedPlacementId, this.Constant.YourScenarioId);
        if (ATRewardedVideoSDK.hasAdReady(this.Constant.RewardedPlacementId)) {
            console.log("show reward ad")
            ATRewardedVideoSDK.showAdInScenario(this.Constant.RewardedPlacementId, this.Constant.YourScenarioId);

        } else {
            ATRewardedVideoSDK.loadAd(this.Constant.RewardedPlacementId);
            console.log("Ad is loading...");
        }
    }

    public showInterstitialAd(idShow: boolean): void {
        this.isInnerShow = idShow;
        ATInterstitialSDK.entryAdScenario(this.Constant.InterPlacementId, this.Constant.YourScenarioId);
        if (ATInterstitialSDK.hasAdReady(this.Constant.InterPlacementId)) {
            if (idShow) {
                ATInterstitialSDK.showAdInScenario(this.Constant.InterPlacementId, this.Constant.YourScenarioId);
            }
        } else {
            ATInterstitialSDK.loadAd(this.Constant.InterPlacementId);
            console.log("Ad is loading...");
        }
    }

    public showBannerAd(isShow: boolean): void {
        this.isBannerShow = isShow
        ATBannerSDK.entryAdScenario(this.Constant.BannerPlacementId, this.Constant.YourScenarioId);
        if (ATBannerSDK.hasAdReady(this.Constant.BannerPlacementId)) {
            if (isShow) {

                ATBannerSDK.showAdInPositionAndScenario(this.Constant.BannerPlacementId, ATBannerSDK.kATBannerAdShowingPositionBottom, this.Constant.YourScenarioId);
            } else {
                ATBannerSDK.removeAd(this.Constant.BannerPlacementId);
            }
            // this.isBannerShow = false;
            console.log("Remove Banner Ad");
        } else {
            // this.isBannerShow = true;
            console.log("Show Banner Ad");
            // ATBannerSDK.removeAd(this.Constant.BannerPlacementId);
            if (isShow) {
                const setting = {};
                setting[ATBannerSDK.kATBannerAdLoadingExtraBannerAdSizeStruct] = ATBannerSDK.createLoadAdSize(cc.screen.windowSize.width, 300);
                setting[ATBannerSDK.kATBannerAdAdaptiveWidth] = cc.screen.windowSize.width;
                setting[ATBannerSDK.kATBannerAdAdaptiveOrientation] = ATBannerSDK.kATBannerAdAdaptiveOrientationPortrait;
                ATBannerSDK.loadAd(this.Constant.BannerPlacementId, setting);

                console.log("Ad is loading...");
            }else {
                ATBannerSDK.removeAd(this.Constant.BannerPlacementId);
            }
        }
    }

    public showNativeAd(isShow: boolean): void {
        this.isNativeShow = isShow;
        ATNativeSDK.entryAdScenario(this.Constant.NativePlacementId, this.Constant.YourScenarioId);
        if (ATNativeSDK.hasAdReady(this.Constant.NativePlacementId)) {
            // if (!isShow) {
            //     ATNativeSDK.removeAd(this.Constant.NativePlacementId)
            // } else {
            if (isShow) {
                this.showNatvieBegin();
            }

            // }
        } else if (isShow) {
            ATNativeSDK.loadAd(this.Constant.NativePlacementId);
            console.log("Ad is loading...");
        }
    }
    private showNatvieBegin() {
        if (!this._nativeAdViewProperty) {
            const windowSize = cc.screen.windowSize;
            const windowWidth = windowSize.width;
            const windowHeight = windowSize.height;
            const padding = windowSize.width / 35;

            const parentWidth = windowWidth;
            const parentHeight = windowWidth * 4 / 5;
            const appIconSize = windowWidth / 7;


            const nativeAdViewProperty = new AdViewProperty();
            nativeAdViewProperty.parent = nativeAdViewProperty.createItemViewProperty(0, windowHeight - parentHeight, parentWidth, parentHeight, "#ffffff", "", 0);

            nativeAdViewProperty.appIcon = nativeAdViewProperty.createItemViewProperty(0, parentHeight - appIconSize, appIconSize, appIconSize, "", "", 0);
            nativeAdViewProperty.cta = nativeAdViewProperty.createItemViewProperty(parentWidth - appIconSize * 2, parentHeight - appIconSize, appIconSize * 2, appIconSize, "#2095F1", "#ffffff", appIconSize / 3);

            nativeAdViewProperty.mainImage = nativeAdViewProperty.createItemViewProperty(padding, padding, parentWidth - 2 * padding, parentHeight - appIconSize - 2 * padding, "#ffffff", "#ffffff", 14);

            nativeAdViewProperty.title = nativeAdViewProperty.createItemViewProperty(appIconSize + padding, parentHeight - appIconSize, parentWidth - 3 * appIconSize - 2 * padding, appIconSize / 2, "", "#000000", appIconSize / 3);
            nativeAdViewProperty.desc = nativeAdViewProperty.createItemViewProperty(appIconSize + padding, parentHeight - appIconSize / 2, parentWidth - 3 * appIconSize - 2 * padding, appIconSize / 2, "#ffffff", "#000000", appIconSize / 4);
            // nativeAdViewProperty.adLogo = nativeAdViewProperty.createItemViewProperty(0,0,0,0,"#ffffff","#ffffff",14);
            // nativeAdViewProperty.rating = nativeAdViewProperty.createItemViewProperty(0,0,0,0,"#ffffff","#ffffff",14);
            nativeAdViewProperty.dislike = nativeAdViewProperty.createItemViewProperty(parentWidth - appIconSize / 2, 0, appIconSize / 2, appIconSize / 2, "#00ffffff", "#ffffff", 14);
            nativeAdViewProperty.elements = nativeAdViewProperty.createItemViewProperty(0, parentHeight - appIconSize / 2, parentWidth, appIconSize / 2, "#7f000000", "#ffffff", 14)
            this._nativeAdViewProperty = nativeAdViewProperty
        }

        ATNativeSDK.showAdInScenario(this.Constant.NativePlacementId, this._nativeAdViewProperty, this.Constant.YourScenarioId);
    }
    public showSplashAd(): void {
        ATSplashSDK.entryAdScenario(this.Constant.SplashPlacementId, this.Constant.YourScenarioId);
        if (ATSplashSDK.hasAdReady(this.Constant.SplashPlacementId)) {
            ATSplashSDK.showAd(this.Constant.SplashPlacementId);
        } else {
            ATSplashSDK.loadAd(this.Constant.SplashPlacementId);
            console.log("Ad is loading...");
        }
    }

    public showDebuggerUI() {
        console.log("show debugUI")
        ATSDK.showDebuggerUI(this.Constant.DebugKEY);
    }

    public gotoAutoLoad(): void {
        cc.director.loadScene("AutoLoadAds");
    }

    private initSDK() {

        const customMap = {
            "appCustomKey1": "appCustomValue1",
            "appCustomKey2": "appCustomValue2"
        };
        ATSDK.initCustomMap(customMap);

        ATSDK.setChannel(this.Constant.channelId);
        ATSDK.setSubChannel(this.Constant.subChannel);

        const customPlacementId = "";

        const placementCustomMap = {
            "placementCustomKey1": "placementCustomValue1",
            "placementCustomKey2": "placementCustomValue2"
        };
        ATSDK.setPlacementCustomMap(customPlacementId, placementCustomMap);

        ATSDK.setLogDebug(true);

        // ----------------------- GDPR start------------------------------
        /*ATSDK.getUserLocation(function (userLocation: string | number) {

            if (userLocation === ATSDK.kATUserLocationInEU) {
                if (ATSDK.getGDPRLevel() === ATSDK.UNKNOWN) {
                    ATSDK.showGDPRConsent(function () {
                        console.log("initSDK:  " + Constant.APPID + "     " + Constant.APPKEY);
                        ATSDK.initSDK(Constant.APPID, Constant.APPKEY);
                    });
                }
            }
        });*/
        // ----------------------- GDPR end------------------------------

        console.log("initSDK:  " + this.Constant.APPID + "     " + this.Constant.APPKEY);
        ATSDK.initSDK(this.Constant.APPID, this.Constant.APPKEY);
    }

    private initAD() {
        // ATInterstitialSDK.loadAd(this.Constant.InterPlacementId);

        // const setting = {};
        // setting[ATBannerSDK.kATBannerAdLoadingExtraBannerAdSizeStruct] = ATBannerSDK.createLoadAdSize(cc.screen.windowSize.width, 300);
        // setting[ATBannerSDK.kATBannerAdAdaptiveWidth] = cc.screen.windowSize.width;
        // setting[ATBannerSDK.kATBannerAdAdaptiveOrientation] = ATBannerSDK.kATBannerAdAdaptiveOrientationPortrait;
        // ATBannerSDK.loadAd(this.Constant.BannerPlacementId, setting);

        // ATRewardedVideoSDK.loadAd(this.Constant.RewardedPlacementId);
        // // 加载原生广告时需要传入广告展示的宽高
        // // 特别说明：如果是原生模板广告，传入的size跟后面展示的 nativeAdViewProperty.parent = size最好要一致，不然可能出现裁剪或显示不全的问题。
        // ATNativeSDK.loadAd(this.Constant.NativePlacementId, ATNativeSDK.createLoadAdSize(cc.screen.windowSize.width, cc.screen.windowSize.width * 4 / 5));
        // ATSplashSDK.loadAd(this.Constant.SplashPlacementId);
    }

    private initListener = () => {
        ATBannerSDK.setAdListener(this.BannerAdListener);
        ATNativeSDK.setAdListener(this.NativeAdListener);
        ATRewardedVideoSDK.setAdListener(this.RewardedVideoListener);
        ATInterstitialSDK.setAdListener(this.InterstitialListener);
        ATSplashSDK.setAdListener(this.SplashAdListener);
    }
    private SplashAdListener = {
        onSplashAdLoaded: (placementId: any) => {
            console.log("onSplashAdLoaded", placementId)

            ATSplashSDK.showAd(this.Constant.SplashPlacementId);
        },

        onSplashAdLoadFail: (placementId: any, errorInfo: any) => {
            console.log("onSplashAdLoadFail", placementId, errorInfo)

        },

        onSplashAdShow: (placementId: any, callbackInfo: any) => {
            console.log("onSplashAdShow", placementId, callbackInfo)
        },

        onSplashAdClick: (placementId: any, callbackInfo: any) => {
            console.log("onSplashAdClick", placementId, callbackInfo)
        },

        onSplashAdClose: (placementId: any) => {
            console.log("onSplashAdClose", placementId)
        }
    };

    private NativeAdListener = {
        onNativeAdLoaded: (placementId: any) => {
            console.log("onNativeAdLoaded", placementId)
            if (this.isNativeShow) {
                setTimeout(() => {
                    this.showNatvieBegin();
                }, 2000);

            }
        },

        onNativeAdLoadFail: (placementId: any, errorInfo: any) => {
            console.log("onNativeAdLoadFail", placementId, errorInfo)

        },

        onNativeAdShow: (placementId: any, callbackInfo: any) => {
            console.log("onNativeAdShow", placementId, callbackInfo)
        },

        onNativeAdClick: (placementId: any, callbackInfo: any) => {
            console.log("onNativeAdClick", placementId, callbackInfo)
        },

        onNativeAdVideoStart: (placementId: any) => {
            console.log("onNativeAdVideoStart", placementId)
        },

        onNativeAdVideoEnd: (placementId: any) => {
            console.log("onNativeAdVideoEnd", placementId)
        },

        onNativeAdCloseButtonTapped: (placementId: any, callbackInfo: any) => {
            console.log("onNativeAdCloseButtonTapped", placementId, callbackInfo)

            ATNativeSDK.removeAd(this.Constant.NativePlacementId);
        }
    };

    private BannerAdListener = {
        onBannerAdLoaded: (placementId: any) => {
            console.log("onBannerAdLoaded", placementId)
            if (ATBannerSDK.hasAdReady(this.Constant.BannerPlacementId)) {
                if (this.isBannerShow) {

                    ATBannerSDK.showAdInPositionAndScenario(this.Constant.BannerPlacementId, ATBannerSDK.kATBannerAdShowingPositionBottom, this.Constant.YourScenarioId);
                }
            }
        },

        onBannerAdLoadFail: (placementId: any, errorInfo: any) => {
            console.log("onBannerAdLoadFail", placementId, errorInfo)

        },

        onBannerAdShow: (placementId: any, callbackInfo: any) => {
            console.log("onBannerAdShow", placementId, callbackInfo)
        },

        onBannerAdClick: (placementId: any, callbackInfo: any) => {
            console.log("onBannerAdClick", placementId, callbackInfo)
        },

        onBannerAdAutoRefresh: (placementId: any, callbackInfo: any) => {
            console.log("onBannerAdAutoRefresh", placementId, callbackInfo)
        },

        onBannerAdAutoRefreshFail: (placementId: any, errorInfo: any) => {
            console.log("onBannerAdAutoRefreshFail", placementId, errorInfo)
        },

        onBannerAdCloseButtonTapped: (placementId: any, callbackInfo: any) => {
            console.log("onBannerAdCloseButtonTapped", placementId, callbackInfo)
        }
    };

    private RewardedVideoListener = {
        onRewardedVideoAdLoaded: (placementId: any) => {
            console.log("onRewardedVideoAdLoaded", placementId)
            if (ATRewardedVideoSDK.hasAdReady(this.Constant.RewardedPlacementId)) {
                console.log("show reward ad")
                ATRewardedVideoSDK.showAdInScenario(this.Constant.RewardedPlacementId, this.Constant.YourScenarioId);

            }
        },

        onRewardedVideoAdFailed: (placementId: any, errorInfo: any) => {
            console.log("onRewardedVideoAdFailed", placementId, errorInfo)

        },

        onRewardedVideoAdPlayStart: (placementId: any, callbackInfo: any) => {
            console.log("onRewardedVideoAdPlayStart", placementId, callbackInfo)
        },

        onRewardedVideoAdPlayEnd: (placementId: any, callbackInfo: any) => {
            console.log("onRewardedVideoAdPlayEnd", placementId, callbackInfo)
            this._reawardIsEnd = true;
        },

        onRewardedVideoAdPlayFailed: (placementId: any, errorInfo: any, callbackInfo: any) => {
            console.log("onRewardedVideoAdPlayFailed", placementId, callbackInfo, errorInfo)
        },

        onRewardedVideoAdClosed: (placementId: any, callbackInfo: any) => {
            console.log("onRewardedVideoAdClosed", placementId, callbackInfo)
            if (this._reawardIsEnd) {
                if (this._rewardSuccessFunc) {
                    this._rewardSuccessFunc();
                }
            }
            else if (this._rewardFailFunc) {
                this._rewardFailFunc();
            }
        },

        onRewardedVideoAdPlayClicked: (placementId: any, callbackInfo: any) => {
            console.log("onRewardedVideoAdPlayClicked", placementId)
        },
        onAgainReward: function (placementId: string, callbackInfo: string) {
            ATSDK.printLog("ATRewardedVideoSDK.ATRewardedVideoListener.onAgainReward(" + placementId + ", " + callbackInfo + ")");


        },
        onReward: (placementId: any, callbackInfo: any) => {
            console.log("onReward", placementId, callbackInfo)

        }
    };

    private InterstitialListener = {
        onInterstitialAdLoaded: (placementId: any) => {
            console.log("onInterstitialAdLoaded", placementId);
            if (this.isInnerShow) {
                ATInterstitialSDK.showAdInScenario(this.Constant.InterPlacementId, this.Constant.YourScenarioId);
            }
        },

        onInterstitialAdLoadFail: (placementId: any, errorInfo: any) => {
            console.log("onInterstitialAdLoadFail", placementId, errorInfo);

        },

        onInterstitialAdShow: (placementId: any, callbackInfo: any) => {
            console.log("onInterstitialAdShow", placementId, callbackInfo);
        },

        onInterstitialAdStartPlayingVideo: (placementId: any, callbackInfo: any) => {
            console.log("onInterstitialAdStartPlayingVideo", placementId, callbackInfo);
        },

        onInterstitialAdEndPlayingVideo: (placementId: any, callbackInfo: any) => {
            console.log("onInterstitialAdEndPlayingVideo", placementId, callbackInfo);
        },

        onInterstitialAdFailedToPlayVideo: (placementId: any, errorInfo: any) => {
            console.log("onInterstitialAdFailedToPlayVideo", placementId, errorInfo);
        },

        onInterstitialAdFailedToShow: (placementId: any, errorInfo: any, callbackInfo: any) => {
            console.log("onInterstitialAdFailedToShow", placementId, callbackInfo, errorInfo);
        },

        onInterstitialAdClose: (placementId: any, callbackInfo: any) => {
            console.log("onInterstitialAdClose", placementId, callbackInfo);
        },

        onInterstitialAdClick: (placementId: any, callbackInfo: any) => {
            console.log("onInterstitialAdClick", placementId, callbackInfo);
        }
    };
}


