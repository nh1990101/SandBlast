import { _decorator, Component, Node } from 'cc';
import { GlobalData } from './GlobalData';
const { ccclass, property } = _decorator;

export const STORAGE_NAMES = ["newPlayer", "copy", "maxScore", "money", "denySound", "denyShake", "openid", "signDay", "signTime"] as const
type STORAGE_NAMES<S extends string> = S

export class LocalStorage {

    public static setItem(key: STORAGE_NAMES<typeof STORAGE_NAMES[number]>, value: string) {

        localStorage.setItem(key, value)
    }
    public static getItem(key: STORAGE_NAMES<typeof STORAGE_NAMES[number]>) {

        return localStorage.getItem(key)
    }
    public static clear() {
        localStorage.clear()
    }
    public static initData() {
        if (!this.getItem("newPlayer")) {//新用户
            this.setItem("newPlayer", "1")
            this.setItem("maxScore", "0")
            this.setItem("money", "0")
            this.setItem("denySound", "0")
            this.setItem("denyShake", "0")
            this.setItem("signDay", "0")
            this.setItem("signTime", "0")
            GlobalData.useGuide = true;
        }
        GlobalData.maxScore = Number(this.getItem("maxScore"))
        GlobalData.isDenySound = Number(this.getItem("denySound")) == 1
        GlobalData.isDenyShake = Number(this.getItem("denyShake")) == 1
        GlobalData.myOpenId = this.getItem("openid")
        GlobalData.signDay = Number(this.getItem("signDay"))
        GlobalData.signTime = Number(this.getItem("signTime"))
        GlobalData.money = Number(this.getItem("money"))
    }

}

