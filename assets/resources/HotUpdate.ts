import { _decorator, assetManager, Component, instantiate, Label, Node, Prefab, ProgressBar, Script, sys, Vec3 } from 'cc';
import { DEBUG, JSB } from 'cc/env';
import { GGHotUpdateInstance, GGHotUpdateInstanceObserver } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateInstance';
import { ggHotUpdateManager } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateManager';
import { GGHotUpdateInstanceEnum, GGHotUpdateInstanceState } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateType';
// import { ggHotUpdateManager } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateManager';
// import { GGHotUpdateInstanceEnum, GGHotUpdateInstanceState } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateType';
// import { GGHotUpdateInstance, GGHotUpdateInstanceObserver } from '../../extensions/gg-hot-update/assets/scripts/hotupdate/GGHotUpdateInstance';

const { ccclass, property } = _decorator;

@ccclass('HotUpdate')
export class HotUpdate extends Component implements GGHotUpdateInstanceObserver {
    @property(ProgressBar)
    proBar: ProgressBar
    @property(Label)
    lb_pro: Label;
    @property(Label)
    lb_notice: Label;
    @property(Label)
    downloadRemainTimeLabel: Label;
    @property(Label)
    downloadSpeedLabel: Label;
    @property(Label)
    downloadSizeLabel: Label;
    start() {
        if (JSB) {
            console.log("check update..")

            let packageUrl = "";
            let debugUrl=DEBUG?"debug/":"online/"
            switch (sys.os) {
                case sys.OS.IOS:

                    packageUrl = `https://kongdahong.xyz/SandBlast/ios/${debugUrl}data-gg-hot-update`;
                    break;
                case sys.OS.ANDROID:
                    packageUrl = `https://kongdahong.xyz/SandBlast/android/${debugUrl}data-gg-hot-update`;
                    break;
            }
            ggHotUpdateManager.init({
                enableLog: DEBUG,
                packageUrl: packageUrl,
            });
            ggHotUpdateManager.getInstance(GGHotUpdateInstanceEnum.BuildIn).register(this);
            ggHotUpdateManager.getInstance(GGHotUpdateInstanceEnum.BuildIn).checkUpdate();
        } else {
            this._setUpdateProgressVisability(false)
            this.enterGameLoading();
        }
    }

    update(deltaTime: number) {

    }
    protected onDisable(): void {
        if (JSB) {
            ggHotUpdateManager.getInstance(GGHotUpdateInstanceEnum.BuildIn).unregister(this);
        }
    }
    /**
     * 检查更新失败后，最大重试次数
     */
    private _checkUpdateRetryMaxTimes = 3;
    /**
     * 检查更新失败后，累计重试次数
     */
    private _checkUpdateRetryCurTimes = 0;
    /**
     * 检查更新失败后，重试间隔(秒)
     */
    private _checkUpdateRetryIntervalInSecond = 5;
    /**
     * 热更新失败后，最大重试次数
     */
    private _hotUpdateRetryMaxTimes = 3;
    /**
     * 热更新失败后，累计重试次数
     */
    private _hotUpdateRetryCurTimes = 0;
    /**
     * 热更新失败后，重试间隔(秒)
     */
    private _hotUpdateRetryIntervalInSecond = 5;
    onGGHotUpdateInstanceCallBack(instance: GGHotUpdateInstance): void {
        this.updateState(instance.state);
        switch (instance.state) {
            case GGHotUpdateInstanceState.Idle:
                break;
            case GGHotUpdateInstanceState.CheckUpdateInProgress:
                break;
            case GGHotUpdateInstanceState.CheckUpdateFailedParseLocalProjectManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedParseRemoteVersionManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedDownloadRemoteProjectManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedParseRemoteProjectManifestError: {
                // 检查更新失败
                if (this._checkUpdateRetryCurTimes >= this._checkUpdateRetryMaxTimes) {
                    console.log(
                        `检查更新失败：${instance.state}，当前累计重试次数：${this._checkUpdateRetryCurTimes}，最大重试次数：${this._checkUpdateRetryMaxTimes}，已达到最大重试次数，将弹出重试弹窗`
                    );
                    // 如果是解析本地信息失败导致的检查更新失败，那么可以考虑清除本地的下载缓存目录，以清空所有缓存，提高下次能正确更新的概率
                    if (instance.state == GGHotUpdateInstanceState.CheckUpdateFailedParseLocalProjectManifestError) {
                        instance.clearDownloadCache();
                    }
                    // 弹窗提示检查失败以及提供重试机制
                    // showAlertDialog({
                    //     titleLabel: "Check for Updates Failed",
                    //     msgLabel: "There seems to be a problem during the update check.\nPlease check if your network connection is active.",
                    //     cancelBtnVisable: false,
                    //     confirmBtnVisable: true,
                    //     confirmBtnLabel: "Retry",
                    //     onConfirmBtnClick: () => {
                    //         this.checkUpdateRetryCurTimes = 0;
                    //         instance.checkUpdate();
                    //         hideAlertDialog();
                    //     },
                    // });
                } else {
                    console.log(
                        `检查更新失败：${instance.state}，当前累计重试次数：${this._checkUpdateRetryCurTimes}，最大重试次数：${this._checkUpdateRetryMaxTimes}，还没达到最大重试次数，将在${this._checkUpdateRetryIntervalInSecond}s后重试`
                    );
                    this.scheduleOnce(() => {
                        this._checkUpdateRetryCurTimes++;
                        instance.checkUpdate();
                    }, this._checkUpdateRetryIntervalInSecond);
                }
                break;
            }
            case GGHotUpdateInstanceState.CheckUpdateSucNewVersionFound:
                // 检查更新成功，并且发现现版本，开始热更新
                instance.hotUpdate();
                break;
            case GGHotUpdateInstanceState.CheckUpdateSucAlreadyUpToDate:
                // 检查更新成功，但没有发现新版本，跳过热更新
                this.enterGameLoading();
                break;
            case GGHotUpdateInstanceState.HotUpdateInProgress: {
                // 热更新：下载中

                this.setPro(instance.totalBytes, instance.downloadedBytes, instance.downloadSpeedInSecond, instance.downloadRemainTimeInSecond);

                break;
            }
            case GGHotUpdateInstanceState.HotUpdateSuc: {
                // 热更新：成功，重启游戏
                // 等一小段时间在重启
               this.enterGameLoading();
                break;
            }
            case GGHotUpdateInstanceState.HotUpdateFailed: {
                // 热更新：失败，尝试进行一定次数的重试
                if (this._hotUpdateRetryCurTimes >= this._hotUpdateRetryMaxTimes) {
                    console.log(`热更新过程中出现下载失败的文件，当前累计重试次数：${this._hotUpdateRetryCurTimes}，最大重试次数：${this._hotUpdateRetryMaxTimes}，已达到最大重试次数，将弹出重试弹窗`);
                    // 如果尝试一定次数之后，依旧失败，那么弹窗提示
                    // showAlertDialog({
                    //     titleLabel: "Update Resources Failed",
                    //     msgLabel: "There seems to be a problem during the resources update process.\nPlease check if your network connection is active.",
                    //     cancelBtnVisable: false,
                    //     confirmBtnVisable: true,
                    //     confirmBtnLabel: "Retry",
                    //     onConfirmBtnClick: () => {
                    //         this.hotUpdateRetryCurTimes = 0;
                    //         instance.hotUpdate();
                    //         hideAlertDialog();
                    //     },
                    // });
                } else {
                    console.log(
                        `热更新过程中出现下载失败的文件，当前累计重试次数：${this._hotUpdateRetryCurTimes}，最大重试次数：${this._hotUpdateRetryMaxTimes}，还没有达到最大重试次数，将在${this._hotUpdateRetryIntervalInSecond}s后重试`
                    );
                    this.scheduleOnce(() => {
                        this._hotUpdateRetryCurTimes++;
                        instance.hotUpdate();
                    }, this._hotUpdateRetryIntervalInSecond);
                }
                break;
            }
        }
    }
    protected setPro(totalBytes: number, downloadedBytes: number, byteSpeedInSecond: number, remainTimeInScond: number) {
        let percent = 0;
        if (totalBytes > 0) {
            percent = downloadedBytes / totalBytes;
        }
        this.proBar.progress = percent;
        this.lb_pro.string = (percent * 100).toFixed(2) + "%";
        this.lb_notice.string = `Size: ${this._byte2MB(downloadedBytes).toFixed(2)}MB/${this._byte2MB(totalBytes).toFixed(2)}MB`;
        this.lb_notice.string = `Speed: ${this._byte2MB(byteSpeedInSecond).toFixed(2)}MB/s`;
        if (remainTimeInScond >= 0) {
            this.downloadRemainTimeLabel.string = `Remaining Time: ${remainTimeInScond}s`;
        } else {
            this.downloadRemainTimeLabel.string = `Remaining Time: -- s`;
        }
    }
    updateState(state: GGHotUpdateInstanceState) {
        switch (state) {
            case GGHotUpdateInstanceState.Idle:
                this.lb_notice.string = "";
                this._setUpdateProgressVisability(false);
                break;
            case GGHotUpdateInstanceState.CheckUpdateInProgress:
                this.lb_notice.string = "Checking for Updates";
                this._setUpdateProgressVisability(false);
                break;
            case GGHotUpdateInstanceState.CheckUpdateFailedParseLocalProjectManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedParseRemoteVersionManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedDownloadRemoteProjectManifestError:
            case GGHotUpdateInstanceState.CheckUpdateFailedParseRemoteProjectManifestError:
                this.lb_notice.string = "Check for Updates Failed";
                break;
            case GGHotUpdateInstanceState.CheckUpdateSucNewVersionFound:
                this.lb_notice.string = "New version found";
                break;
            case GGHotUpdateInstanceState.CheckUpdateSucAlreadyUpToDate:
                this.lb_notice.string = "Already up to date";
                break;
            case GGHotUpdateInstanceState.HotUpdateInProgress:
                this.lb_notice.string = "Updating Resources";
                this._setUpdateProgressVisability(true);
                break;
            case GGHotUpdateInstanceState.HotUpdateSuc:
                this.lb_notice.string = "Resources update successful";
                break;
            case GGHotUpdateInstanceState.HotUpdateFailed:
                this.lb_notice.string = "Resources update failed";
                break;
        }
    }

    private _byte2MB(bytes: number): number {
        return bytes / 1024 / 1024;
    }
    /**
 * 设置下载进度可见性
 */
    private _setUpdateProgressVisability(visable: boolean) {
        // this.proBar.node.active = visable;
        // this.lb_pro.node.active = visable;
        this.lb_notice.node.active = visable;
        this.downloadSpeedLabel.node.active = visable;
        this.downloadSizeLabel.node.active = visable;
        this.downloadRemainTimeLabel.node.active = visable;
    }
    enterGameLoading() {
        assetManager.loadBundle("script", (err, data) => {
            if (err) {
                console.error("bundle加载失败：" + err.message);

            } else {

                data.load("GameLoad", Prefab, (err,gameLoad) => {
                    var obj :Node= instantiate(gameLoad);
                    if (obj) {
                        obj.setWorldPosition(Vec3.ZERO);
                        obj.setParent(this.node.parent);
                    }
                    this.node.removeFromParent();
                })
            }

            // this.enabled = false;
        }
        );


    }
 
}

