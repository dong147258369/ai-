/**
 * 须在 window.Live2DCubismCore 可用后再 import（见 main.js）。
 */
import * as PIXI from 'pixi.js';
import { Live2DModel } from 'pixi-live2d-display/cubism4';

window.PIXI = PIXI;
Live2DModel.registerTicker(PIXI.Ticker);
