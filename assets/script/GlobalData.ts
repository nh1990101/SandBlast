import { _decorator, Component, Node, Rect } from 'cc';
import { GridCell } from './GridCell';
import { GridPiece } from './GridPiece';
import { GAME_STATE, GameManager } from './GameManager';
import { HighPerformanceColorConnectivityChecker, Position } from './HighPerformanceColorConnectivityChecker';
import { Tools } from './Tools';
import { LocalStorage } from './LocalStorage';
import { EventManager } from './EventMgr';
import { GameEvent } from './GameEvent';
import { Platform } from './Platform';
const { ccclass, property } = _decorator;
export interface GridTypeData {
    scoreReward: number;
    grids: number[]
}
export interface TopOnParams {


    APPID: string;
    APPKEY: string;
    DebugKEY: string;
    InterPlacementId: string;
    BannerPlacementId: string;
    RewardedPlacementId: string;
    NativePlacementId: string;
    AutoRewardedPlacementId: string;
    AutoInterPlacementId: string;
    SplashPlacementId: string;
    YourScenarioId: string;
    channelId: string;
    subChannel: string;
}
export interface GameConfig {
    isShowAdvFunc: boolean;
    isSupportAdv: boolean;
    adv1: string;
    adv2: string;
    adv3: string;
    adv4: string;
    types: GridTypeData[];
    types2: GridTypeData[];
    perCopyAwardMoney: number;
    perCopyMaxScore: number;
    /**复活倒计时秒数 */
    reliveCounter: number;
    /**观看广告获得金币数量 */
    watchAdvReward: number;
    /**炸弹消耗金币数量 */
    bombCost: number;
    platformUrl: string[];
    gameNameUrl: string[];
    dayAwards: number[];
    TopOnParams: TopOnParams;
}
export interface UserGameData {
    openid: string;
    avatar: string;
    nickname: string;
    maxScore: number;
    platform: number;
    money: number;
    headId: number;
}
export interface UserInfo {
    /** 用户头像图片的 URL。URL 最后一个数值代表正方形头像大小（有 0、46、64、96、132 数值可选，0 代表 640x640 的正方形头像，46 表示 46x46 的正方形头像，剩余数值以此类推。默认132），用户没有头像时该项为空。若用户更换头像，原有头像 URL 将失效。 */
    avatarUrl: string
    /** 用户所在城市。不再返回，参考 [相关公告](https://developers.weixin.qq.com/community/develop/doc/00028edbe3c58081e7cc834705b801) */
    city: string
    /** 用户所在国家。不再返回，参考 [相关公告](https://developers.weixin.qq.com/community/develop/doc/00028edbe3c58081e7cc834705b801) */
    country: string
    /** 用户性别。不再返回，参考 [相关公告](https://developers.weixin.qq.com/community/develop/doc/00028edbe3c58081e7cc834705b801)
     *
     * 可选值：
     * - 0: 未知;
     * - 1: 男性;
     * - 2: 女性; */
    gender: 0 | 1 | 2
    /** 显示 country，province，city 所用的语言。强制返回 “zh_CN”，参考 [相关公告](https://developers.weixin.qq.com/community/develop/doc/00028edbe3c58081e7cc834705b801)
     *
     * 可选值：
     * - 'en': 英文;
     * - 'zh_CN': 简体中文;
     * - 'zh_TW': 繁体中文; */
    language: 'en' | 'zh_CN' | 'zh_TW'
    /** 用户昵称 */
    nickName: string
    /** 用户所在省份。不再返回，参考 [相关公告](https://developers.weixin.qq.com/community/develop/doc/00028edbe3c58081e7cc834705b801) */
    province: string
}
export interface LangConfig {
    cn: string[];
    en: string[];
}
@ccclass('GlobalData')
export class GlobalData {
    public static config: GameConfig;
    public static langConfig: LangConfig;
    public static douyinIsCanShowLeftMask: boolean;
    public static isFromDouyinLeftMask: boolean;
    /**当前总颜色数量，原版分数50K/100K/200K增加色块 */
    public static curColorNum = 4;
    public static gridSceneRect: Rect;
    public static gameScene: Node;
    public static gameGridCells: GridCell[][] = [];
    public static checker: HighPerformanceColorConnectivityChecker;
    public static sameColorGrids: GridCell[][] = []
    public static gameState: GAME_STATE = GAME_STATE.READY;
    public static curScore: number = 0;
    public static maxScore: number = 0;
    public static money: number = 0;
    public static lv: number = 0;
    public static combo: number = 0;
    public static isDenySound: boolean;
    public static isDenyShake: boolean;
    public static myOpenId: string;
    public static ranks: UserGameData[];
    public static userInfo: UserInfo
    public static gameData: UserGameData
    public static useGuide: boolean;
    public static headId: number;
    public static nickName: string;
    /**已签到天数 */
    public static signDay: number = 0;
    /**上次签到的时间 */
    public static signTime: number = 0;
    /**是否性能模式 */
    public static isXingnengModel: boolean = true;
    /**是否APP */
    public static isAPP: boolean = false;
    public static lang = "en";

    public static initModel() {

        var bol = GlobalData.isXingnengModel
        if (bol) {
            GameManager.GRID_HEIGHT_NUM = 101;
            GameManager.GRID_WIDTH_NUM = 85;
            GameManager.GRID_DEAD_ROW = 85;
            GridCell.GRID_SIZE = 7;
            GridPiece.MAX_HEIGHT = GridPiece.MAX_WIDTH = 24
        } else {
            GameManager.GRID_HEIGHT_NUM = 202;
            GameManager.GRID_WIDTH_NUM = 170;
            GameManager.GRID_DEAD_ROW = 170;
            GridCell.GRID_SIZE = 3.5;
            GridPiece.MAX_HEIGHT = GridPiece.MAX_WIDTH = 48
        }

    }


    public static addSameColorCell(cell: GridCell) {
        let color = cell.color;
        if (!this.sameColorGrids[color]) {
            this.sameColorGrids[color] = []
        }
        let arr = this.sameColorGrids[color]
        if (arr.indexOf(cell) < 0) {
            // arr[arr.length] = cell
            Tools.insertArr(arr, cell)
        }
    }

    public static updateMoney(money: number) {
        this.money = money;
        LocalStorage.setItem("money", money + "")
        Platform.updateMoney()
        EventManager.Instance.dispatch(GameEvent.MONEY_CHANGE)
    }
    public static updateScore(score: number) {
        this.curScore = score;
        if (GlobalData.maxScore < score) {
            LocalStorage.setItem("maxScore", "" + score)
            GlobalData.maxScore = score;
        }
        EventManager.Instance.dispatch(GameEvent.SCORE_CHANGE)
    }
    public static getSoundDenyState(): boolean {
        return this.isDenySound
    }
    public static updateSoundState(bol: boolean) {
        this.isDenySound = bol;
        LocalStorage.setItem("denySound", bol ? "1" : "0")
    }
    public static updateShakeState(bol: boolean) {
        this.isDenyShake = bol;
        LocalStorage.setItem("denyShake", bol ? "1" : "0")
    }
    public static getSignAward() {
        if (this.onCheckIsCanSign()) {
            var awards = this.config.dayAwards;
            this.updateMoney(this.money + awards[this.signDay])
            this.signDay++;
            //一个循环
            if (this.signDay > awards.length - 1) {
                this.signDay = 0;
            }
            GlobalData.signTime = Tools.getCurTime();
            LocalStorage.setItem("signDay", this.signDay + "")
            LocalStorage.setItem("signTime", GlobalData.signTime + "")
            EventManager.Instance.dispatch(GameEvent.DAY_SIGN_AWARD_UPDATE)
        }

    }
    public static onCheckIsCanSign() {
        var leftTime = Tools.getTimeDifferenceFromMidnight(GlobalData.signTime)
        return leftTime < 0
    }
    public static onChangeXingNengModel(bol: boolean) {
        this.isXingnengModel = bol;

    }
    public static getTypeConfig(type: number) {
        if (this.isXingnengModel) {

            return GlobalData.config.types[type]
        } else {
            return GlobalData.config.types2[type]
        }
    }
    public static getLangByIdx(idx: number): string {
        if (!this.langConfig || !this.langConfig[this.lang]) {
            return ""
        }
        return this.langConfig[this.lang][idx]
    }
    public static updateData(gameData: UserGameData) {
        console.log("数据库返回值："+JSON.stringify(gameData))
        if(gameData.money){
             GlobalData.money = gameData.money;
        }
       
        GlobalData.maxScore = gameData.maxScore;
        GlobalData.headId = gameData.headId;
        GlobalData.nickName = gameData.nickname;
    }
}


