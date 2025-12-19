// src/components/trending/TrendingCarouselConfig.js
import { Dimensions } from "react-native";

export default class TrendingCarouselConfig {
    static SIDE_PAD = 16;
    static GAP = 12;
    static VISIBLE = 3;

    // autoplay / movimento contínuo
    static AUTO_INTERVAL_MS = 2400;
    static RESUME_DELAY_MS = 450;


    static TICK_MS = 16;                 // ~60fps
    static STEP_PX = 4;               // px por tick (ajusta “velocidade”)
    static PAUSE_MS = 1000;               // pausa quando fica centrado
    static CENTER_TOLERANCE_PX = 6;      // quão “perto do centro” conta como centrado

    // infinito
    static MULTIPLIER = 80;





    static getScreenW() {
        return Dimensions.get("window").width;
    }

    static getItemWidth() {
        const w = this.getScreenW();
        const totalGaps = this.GAP * (this.VISIBLE - 1);
        const available = w - this.SIDE_PAD * 2 - totalGaps;
        return Math.floor(available / this.VISIBLE);
    }

    static getItemTotal() {
        return this.getItemWidth() + this.GAP;
    }

    static getSidePadding() {
        return this.SIDE_PAD;
    }
}
