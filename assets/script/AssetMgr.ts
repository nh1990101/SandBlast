import { _decorator, Asset, AssetManager, assetManager, Component, instantiate, Node, Prefab, Sprite, SpriteAtlas, Vec3 } from 'cc';
import { Plat, Platform } from './Platform';
import { Tools } from './Tools';
import { GlobalData } from './GlobalData';
const { ccclass, property } = _decorator;

@ccclass('AssetMgr')
export class AssetMgr extends Component {
    protected static remoteBundle: AssetManager.Bundle
    public static RES_URL = "https://kongdahong.xyz/ball/wx/"
    private static _poolRemoveNode: Map<string, Node[]> = new Map<string, Node[]>();
    private static _poolActive: Map<string, Node[]> = new Map<string, Node[]>();
    public static async preloadBundle() {
        return new Promise((resolve, reject) => {
            console.log("加载remote包")
            assetManager.loadBundle(this.getUrl() + "remote", (err, data) => {
                if (err) {
                    console.error("bundle加载失败：" + err.message);
                    reject(err);
                } else {
                    this.remoteBundle = data;
                    resolve(data);
                }
            });
        })
    }
    public static getUrl(): string {
        return GlobalData.config.platformUrl[Platform.platform]
        // return this.RES_URL;
    }
    public static createPrefab(name: string, pos: Vec3, parent: Node, keepWorldTransform: boolean = true) {
        return new Promise((resolve, reject) => {
            this.getRes(name, Prefab).then(data => {
                if (data) {
                    var obj = instantiate(data);
                    if (obj) {
                        obj.setWorldPosition(pos);
                        obj.setParent(parent, keepWorldTransform);
                        resolve(obj);
                    } else {
                        reject("Failed to instantiate prefab.");
                    }
                } else {
                    reject("Failed to load prefab data.");
                }
            }).catch(error => {
                reject(error);
            });
        });
    }
    public static instantiate(prefab: Prefab) {
        return instantiate(prefab)
    }
    public static removeInstant(obj: Node) {
        obj.removeFromParent();
    }
    public static getRes<T extends Asset>(name: string, cls: new () => T) {

        return this.getResByBundle(name, cls)

    }
    public static getResByBundle<T extends Asset>(name: string, cls: new () => T): Promise<T> {

        return new Promise<T>((resolve, reject) => {
            this.remoteBundle.load(name, cls, null, (err, data) => {
                if (err) {
                    console.error(err.message);
                    reject(err);
                } else {
                    resolve(data);
                }
            })
        })

    }
    public static getRemoteResByUrl<T extends Asset>(remoteUrl: string, cls: new () => T, ext: string) {

        return new Promise<T>((resolve, reject) => {
            assetManager.loadRemote<T>(remoteUrl, { ext: ext }, function (err, imageAsset) {

                resolve(imageAsset)
                // ...
            });
        })
    }
    public static getActPrefab(prefabName: string): Node[] {
        return this._poolActive.get(prefabName);
    }
    public static createPrefabFromPool(prefabName: string, pos: Vec3, parent: Node, keepWorldTransform: boolean = true) {
        return new Promise((resolve, reject) => {
            var arrRemove = this._poolRemoveNode.get(prefabName);
            var node: Node;
            var arrActive = this._poolActive.get(prefabName);
            if (!arrActive) {
                arrActive = []
                this._poolActive.set(prefabName, arrActive);
            }
            if (arrRemove && arrRemove.length > 0) {
                node = arrRemove.shift();
                if (arrActive.indexOf(node) < 0) {
                    Tools.insertArr(arrActive, node)
                    // arrActive.push(node)
                }
                node.active = true;
                node.setParent(parent, keepWorldTransform)
                node.setWorldPosition(pos)
                
                resolve(node)
            } else {
                this.createPrefab("prefab/" + prefabName, pos, parent, keepWorldTransform).then(data => {
                    node = data as Node;
                    if (arrActive.indexOf(node) < 0) {
                        // arrActive.push(node)
                        Tools.insertArr(arrActive, node)
                    }
                    resolve(node)
                })
            }
        })


    }
    public static removeNode(node: Node, prefabName: string) {
        node.active = false;
        node.removeFromParent();
        var arrActive = this._poolActive.get(prefabName)
        if (arrActive) {
            var idx = arrActive.indexOf(node)
            if (idx > -1) {
                arrActive.splice(idx, 1)
            }
        }
        var arrRemove = this._poolRemoveNode.get(prefabName)
        if (!arrRemove) {
            arrRemove = [];
            this._poolRemoveNode.set(prefabName, arrRemove)
        }
        if (arrRemove.indexOf(node) < 0) {
            // arrRemove.push(node)
            Tools.insertArr(arrRemove, node)
        }
    }
    public static removeAllByType(prefabName: string, callFunc?: Function) {
        var arrActive = this._poolActive.get(prefabName)
        if (arrActive) {
            while (arrActive.length > 0) {
                let item = arrActive.shift()
                if (callFunc) {
                    callFunc(item)
                }
                this.removeNode(item, prefabName);
            }

        }
    }
    public static async setSpriteFromAtlas(resName: string, sprite: Sprite, atlasName = "ui/commonUI") {
        return new Promise((resolve, reject) => {

            AssetMgr.getRes(atlasName, SpriteAtlas).then(atlas => {

                const frame = atlas.getSpriteFrame(resName);
                sprite.spriteFrame = frame;
                resolve(sprite)
            })
        })
    }
}


