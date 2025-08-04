
import { _decorator, Camera, Color, Component, director, Material, Node, RenderTexture, Sprite, SpriteFrame, tween, UIStaticBatch } from 'cc';
import { AssetMgr } from './AssetMgr';
import { Platform } from './Platform';
const { ccclass, property } = _decorator;

@ccclass('TestBreakCompose')
export class TestBreakCompose extends Component {


    @property(Camera)
    camera: Camera;
    @property(Sprite)
    targetSprite: Sprite
    // @property(Camera)
    // private batchCamera: Camera;


    start() {
        Platform.checkPlatform();
        Platform.init();
        AssetMgr.preloadBundle().then(() => {

            this.setupBatchRendering();
        })
    }

    private setupBatchRendering() {
        // 1. 创建 RenderTexture
        // this.renderTexture = new RenderTexture();
        // this.renderTexture.reset({
        //     width: 1024,
        //     height: 1024,
        // });



        // 3. 配置 Camera
        // this.batchCamera.targetTexture = this.renderTexture;
        // this.batchCamera.clearColor = new Color(0, 0, 0, 0); // 透明背景




        // 6. 创建并应用材质
        this.setupResultSprite();
    }

    private setupResultSprite() {
        // if (this.gridSprite) {
        //     var mtl = this.gridSprite.customMaterial
        //     var result = { rate: 0 };
        //     tween(result).to(2, { rate: 1 }, {
        //         onUpdate: (value, radio) => {
        //             mtl.setProperty("dissolveThreshold", radio)
        //         }   
        //     }).start()
        // }
        const renderTexture = new RenderTexture();
        renderTexture.reset({ width: 1024, height: 1024 });

        this.scheduleOnce(() => {
            this.camera.targetTexture = renderTexture;
            const mergedSpriteFrame = new SpriteFrame();
            mergedSpriteFrame.texture = this.camera.targetTexture;
            this.targetSprite.spriteFrame = mergedSpriteFrame
        }, 1)



    }

    // 如果需要动态更新
    update() {
        // 在3.x中不需要手动调用render()
        // 相机会自动渲染到targetTexture
    }
}


