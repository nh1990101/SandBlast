import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameEvent')
export class GameEvent {
    public static DRAG_PIECE_START = "DRAG_PIECE_START";
    public static GAME_RESTART = "GAME_RESTART"
    public static MONEY_CHANGE = "MONEY_CHANGE"
    public static SCORE_CHANGE = "SCORE_CHANGE"
    /**复活 */
    public static RELIVE_GAME = "RELIVE_GAME"
    /**签到状态更新 */
    public static DAY_SIGN_AWARD_UPDATE = "DAY_SIGN_AWARD_UPDATE"
    /**更新头像 */
    public static HEAD_CHANGE_UPDATE="HEAD_CHANGE_UPDATE"
}


