<template>
  <div ref="wrap" class="live2d-agent" :style="wrapStyle">
    <canvas ref="canvas" class="live2d-agent__canvas" />
    <p v-if="loadError" class="live2d-agent__err">{{ loadError }}</p>
    <p v-else-if="loading" class="live2d-agent__loading">珞珞加载中…</p>
  </div>
</template>

<script>
import * as PIXI from 'pixi.js';
import { Live2DModel, ParamMouthOpenY } from 'pixi-live2d-display/cubism4';

export const DEFAULT_LIVE2D_MODEL =
  'https://cdn.jsdelivr.net/gh/guansss/pixi-live2d-display@master/test/assets/haru/haru_greeter_t03.model3.json';

const MIN_STAGE = 120;

export default {
  name: 'Live2DAgent',
  props: {
    modelUrl: { type: String, default: DEFAULT_LIVE2D_MODEL },
    stageWidth: { type: Number, default: 380 },
    stageHeight: { type: Number, default: 400 },
    isSpeaking: { type: Boolean, default: false },
    isListening: { type: Boolean, default: false },
    isThinking: { type: Boolean, default: false },
  },
  data() {
    return {
      app: null,
      model: null,
      loadError: null,
      loading: true,
      resizeObserver: null,
      lipTicker: null,
      initialized: false,
    };
  },
  computed: {
    wrapStyle() {
      return {
        width: `${this.stageWidth}px`,
        height: `${this.stageHeight}px`,
      };
    },
  },
  watch: {
    isSpeaking(on) {
      if (on) this.startLipSync();
      else {
        this.stopLipSync();
        this.syncExpression();
      }
    },
    isListening: 'syncExpression',
    isThinking: 'syncExpression',
    stageWidth() {
      this.resizeStage();
    },
    stageHeight() {
      this.resizeStage();
    },
  },
  mounted() {
    this.$nextTick(() => this.tryInitStage());
  },
  beforeDestroy() {
    this.stopLipSync();
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.app) {
      this.app.destroy(true, { children: true, texture: true });
      this.app = null;
    }
    this.model = null;
  },
  methods: {
    getStageSize() {
      const wrap = this.$refs.wrap;
      const w = Math.max(this.stageWidth, wrap?.clientWidth || 0, MIN_STAGE);
      const h = Math.max(this.stageHeight, wrap?.clientHeight || 0, MIN_STAGE);
      return { w, h };
    },
    waitModelReady(model) {
      if (model.internalModel?.originalWidth > 0) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        model.once('ready', resolve);
        setTimeout(resolve, 8000);
      });
    },
    fitModel() {
      if (!this.model?.internalModel) return;
      const { w, h } = this.getStageSize();
      const im = this.model.internalModel;
      const mw = im.originalWidth || im.width || 1;
      const mh = im.originalHeight || im.height || 1;

      const scale = Math.min(w / mw, h / mh) * 0.82;
      this.model.scale.set(scale);
      this.model.anchor.set(0.5, 0.5);
      this.model.position.set(w / 2, h * 0.48);
    },
    resizeStage() {
      if (!this.app) return;
      const { w, h } = this.getStageSize();
      this.app.renderer.resize(w, h);
      const canvas = this.$refs.canvas;
      if (canvas) {
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      this.fitModel();
    },
    tryInitStage() {
      if (this.initialized) return;
      const { w, h } = this.getStageSize();
      if (w < MIN_STAGE || h < MIN_STAGE) {
        this.resizeObserver = new ResizeObserver(() => this.tryInitStage());
        this.resizeObserver.observe(this.$refs.wrap);
        return;
      }
      this.initialized = true;
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }
      this.initStage(w, h);
    },
    async initStage(w, h) {
      const canvas = this.$refs.canvas;
      if (!canvas) return;

      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      this.app = new PIXI.Application({
        view: canvas,
        width: w,
        height: h,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });

      try {
        const model = await Live2DModel.from(this.modelUrl, {
          autoInteract: false,
          autoUpdate: true,
        });
        this.model = model;

        await this.waitModelReady(model);
        this.app.stage.addChild(model);
        this.fitModel();

        model.on('ready', () => this.fitModel());

        await model.motion('Idle');
        this.fitModel();
        this.syncExpression();
        this.loading = false;

        requestAnimationFrame(() => {
          this.fitModel();
          requestAnimationFrame(() => this.fitModel());
        });
      } catch (e) {
        console.error('[Live2DAgent]', e);
        this.loadError = 'Live2D 模型加载失败，请检查网络';
        this.loading = false;
      }

      this.resizeObserver = new ResizeObserver(() => this.resizeStage());
      this.resizeObserver.observe(this.$refs.wrap);
    },
    async playGreeting() {
      if (!this.model) return;
      try {
        await this.model.motion('Tap');
        this.fitModel();
        await this.model.motion('Idle');
        this.fitModel();
      } catch (e) {
        console.warn('[Live2DAgent] playGreeting', e);
      }
    },
    syncExpression() {
      if (!this.model?.internalModel?.motionManager?.expressionManager) return;
      if (this.isSpeaking) return;
      if (this.isThinking) {
        this.model.expression('f04').catch(() => {});
        return;
      }
      if (this.isListening) {
        this.model.expression('f02').catch(() => {});
        return;
      }
      this.model.expression('f00').catch(() => {});
    },
    startLipSync() {
      this.stopLipSync();
      const core = this.model?.internalModel?.coreModel;
      if (!core) return;
      this.lipTicker = () => {
        if (!this.isSpeaking || !this.model) return;
        const t = performance.now() / 160;
        const v = (Math.sin(t) * 0.5 + 0.5) * 0.9;
        try {
          core.setParameterValueById(ParamMouthOpenY, v, 1);
        } catch (e) {
          /* ignore */
        }
      };
      PIXI.Ticker.shared.add(this.lipTicker, this);
    },
    stopLipSync() {
      if (this.lipTicker) {
        PIXI.Ticker.shared.remove(this.lipTicker, this);
        this.lipTicker = null;
      }
      const core = this.model?.internalModel?.coreModel;
      if (core) {
        try {
          core.setParameterValueById(ParamMouthOpenY, 0, 1);
        } catch (e) {
          /* ignore */
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.live2d-agent {
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  pointer-events: none;
}

.live2d-agent__canvas {
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
}

.live2d-agent__err,
.live2d-agent__loading {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 8px;
  margin: 0;
  padding: 6px 8px;
  font-size: 11px;
  text-align: center;
  z-index: 2;
}

.live2d-agent__err {
  color: #ff6b6b;
  background: rgba(0, 0, 0, 0.55);
}

.live2d-agent__loading {
  color: rgba(0, 243, 255, 0.75);
  background: rgba(0, 0, 0, 0.35);
}
</style>
