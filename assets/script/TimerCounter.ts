import { _decorator, Component, EventHandler, Label, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TimerCounter')
export class TimerCounter extends Component {
    @property(Label)
    countdownLabel: Label = null; // 用于显示倒计时的Label组件

    private totalSeconds: number = 0; // 总秒数
    private remainingSeconds: number = 0; // 剩余秒数
    private timer: number = null; // 计时器ID
    private callFunc: Function;
    private _isPause: boolean
    start() {

    }

    update(deltaTime: number) {

    }
    /**
      * 开始倒计时
      * @param seconds 倒计时的总秒数
      */
    startCountdown(seconds: number, callFunc?: Function): void {
        // 清除之前的计时器
        this.stopCountdown();
        this.node.active = true;
        this._isPause=false;
        this.totalSeconds = seconds;
        this.remainingSeconds = seconds;
        this.callFunc = callFunc
        // 立即更新一次显示
        this.updateCountdownDisplay();

        // 每秒更新一次
        this.timer = setInterval(() => {
            if (!this._isPause) {
                this.remainingSeconds--;
                this.updateCountdownDisplay();

                if (this.remainingSeconds <= 0) {
                    this.stopCountdown();
                    // 可以在这里添加倒计时结束的回调或事件
                    if (this.callFunc) {
                        this.callFunc();
                    }
                }
            }
        }, 1000);
    }

    /**
     * 停止倒计时
     */
    stopCountdown(): void {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
            this.node.active = false;
        }
    }
    pause() {
        this._isPause = true;
    }
    resume(){
        this._isPause = false;
    }

    /**
     * 更新倒计时显示
     */
    private updateCountdownDisplay(): void {
        if (this.countdownLabel) {
            this.countdownLabel.string = this.formatTime(this.remainingSeconds);
        }
    }
    /**
    * 将秒数格式化为 HH:MM:SS
    * @param seconds 剩余秒数
    * @returns 格式化后的时间字符串
    */
    private formatTime(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60 >> 0;



        return `${this.padZero(hours)}:${this.padZero(minutes)}:${this.padZero(secs)}`;
    }
    padZero(num: number): string {
        return num < 10 ? `0${num}` : `${num}`;
    }
    onDestroy() {
        this.stopCountdown();
    }
}


