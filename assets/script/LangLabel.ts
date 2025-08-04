import { _decorator, CCInteger, Component, Label, Node } from 'cc';
import { GlobalData } from './GlobalData';
const { ccclass, property } = _decorator;

@ccclass('LangLabel')
export class LangLabel extends Label {
    @property(CCInteger)
    langIdx: number = 0;
    start() {
        var content=GlobalData.getLangByIdx(this.langIdx);
        if(content){

            this.string = content
        }
    }

    update(deltaTime: number) {

    }

}


