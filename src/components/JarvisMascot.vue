<template>
  <div
    class="jarvis-mascot-root"
    :class="{ 'jarvis-mascot-root--center': isCenter }"
  >
    <button
      v-if="!summoned && !isCenter"
      type="button"
      class="mascot-fab"
      aria-label="呼唤珞珞助手"
      @click="summon"
    >
      <span class="fab-ring" />
      <span class="fab-core">珞</span>
    </button>

    <transition :name="isCenter ? 'mascot-none' : 'mascot-pop'">
      <div v-show="summoned" class="mascot-panel" :class="panelClass">
        <button
          v-if="!isCenter"
          type="button"
          class="mascot-minimize"
          aria-label="收起"
          @click="dismiss"
        >
          收起
        </button>

        <div class="mascot-stage" :class="[stageClass, { 'mascot-stage--center': isCenter }]">
          <template v-if="isCenter">
            <div class="mascot-live2d-host">
              <Live2DAgent
                ref="live2d"
                :stage-width="380"
                :stage-height="400"
                :is-speaking="isSpeaking"
                :is-listening="isListening"
                :is-thinking="isThinking"
              />
            </div>
          </template>
          <template v-else>
            <video
              ref="greetVideo"
              class="mascot-greet-video"
              :class="{ 'mascot-greet-video--visible': greetPlaying }"
              :src="greetVideoSrc"
              playsinline
              disablePictureInPicture
              preload="auto"
              @ended="onGreetVideoEnded"
              @error="onGreetVideoError"
            />

            <div v-show="!greetPlaying" class="blob body">
            <div class="antenna">
              <span class="antenna-ball" />
            </div>

            <!-- 表情区 -->
            <div class="face">
              <div class="brow brow-l" />
              <div class="brow brow-r" />
              <div class="eye eye-l">
                <span class="lid" />
                <span class="pupil" />
              </div>
              <div class="eye eye-r">
                <span class="lid" />
                <span class="pupil" />
              </div>

              <div class="mouth-wrap">
                <span
                  class="mouth"
                  :class="['mouth-' + mouthShape, { 'mouth-talk': isSpeaking }]"
                />
              </div>
            </div>

            <!-- 手臂 -->
            <div class="arm arm-l" />
            <div class="arm arm-r" />
          </div>

            <div v-show="!greetPlaying" class="shadow" />
          </template>
        </div>

        <p v-if="!isCenter" class="mascot-caption">{{ caption }}</p>
        <p v-else class="mascot-caption mascot-caption--center">{{ caption }}</p>
      </div>
    </transition>
  </div>
</template>

<script>
import greetVideoAsset from '@/assets/08eb893b1583cc70905a303994293d5b.mp4';
import Live2DAgent from '@/components/Live2DAgent.vue';

const SUMMON_KEYS = /珞珞|吉祥物|出来|在吗|助手/i;

export default {
  name: 'JarvisMascot',
  components: { Live2DAgent },
  props: {
    placement: {
      type: String,
      default: 'corner',
      validator: (v) => ['corner', 'center'].includes(v),
    },
    isSpeaking: { type: Boolean, default: false },
    isListening: { type: Boolean, default: false },
    isThinking: { type: Boolean, default: false },
  },
  data() {
    return {
      summoned: false,
      greetVideoSrc: greetVideoAsset,
      greetPlaying: false,
      mouthTick: 0,
      mouthTimer: null,
      waveArm: false,
      waveTimer: null,
    };
  },
  computed: {
    isCenter() {
      return this.placement === 'center';
    },
    panelClass() {
      return {
        'mascot-panel--center': this.isCenter,
        'panel-greeting': this.greetPlaying,
        'panel-thinking': this.isThinking,
        'panel-listening': this.isListening && !this.isSpeaking,
        'panel-talking': this.isSpeaking,
      };
    },
    stageClass() {
      return {
        'stage-wave': this.waveArm,
        'stage-nod': this.isThinking,
        'stage-bounce': this.isSpeaking,
      };
    },
    mouthShape() {
      if (this.isSpeaking) {
        const shapes = ['o', 'e', 'i', 'u'];
        return shapes[this.mouthTick % shapes.length];
      }
      if (this.isListening) return 'small';
      if (this.isThinking) return 'line';
      return 'smile';
    },
    caption() {
      if (this.greetPlaying) return 'Hi — 珞珞';
      if (this.isSpeaking) return '正在回答…';
      if (this.isListening) return '聆听指令中';
      if (this.isThinking) return '演算中…';
      return '珞珞待命';
    },
  },
  watch: {
    isSpeaking(on) {
      if (on) {
        if (!this.isCenter) this.stopGreetVideo();
        this.startMouthLoop();
        this.triggerWave();
      } else {
        this.stopMouthLoop();
      }
    },
    isListening(on) {
      if (on && !this.isCenter) this.stopGreetVideo();
    },
    isThinking(on) {
      if (on && !this.isCenter) this.stopGreetVideo();
    },
    placement: {
      immediate: true,
      handler(v) {
        if (v === 'center') this.summoned = true;
      },
    },
  },
  mounted() {
    if (this.isCenter) {
      this.summoned = true;
      this.$nextTick(() => {
        setTimeout(() => this.playGreeting(), 900);
      });
    }
  },
  beforeDestroy() {
    this.stopMouthLoop();
    if (this.waveTimer) clearTimeout(this.waveTimer);
    this.stopGreetVideo();
  },
  methods: {
    summon() {
      this.summoned = true;
      this.playGreeting();
    },
    dismiss() {
      this.summoned = false;
    },
    summonIfKeyword(text) {
      if (!text || !SUMMON_KEYS.test(text)) return;
      if (this.isCenter) this.playGreeting();
      else this.summon();
    },
    startMouthLoop() {
      this.stopMouthLoop();
      this.mouthTimer = setInterval(() => {
        this.mouthTick += 1;
      }, 140);
    },
    stopMouthLoop() {
      if (this.mouthTimer) {
        clearInterval(this.mouthTimer);
        this.mouthTimer = null;
      }
    },
    triggerWave() {
      this.waveArm = true;
      if (this.waveTimer) clearTimeout(this.waveTimer);
      this.waveTimer = setTimeout(() => {
        this.waveArm = false;
      }, 1200);
    },
    playGreeting() {
      if (this.isCenter) {
        this.$nextTick(() => {
          const c = this.$refs.live2d;
          if (c && typeof c.playGreeting === 'function') c.playGreeting();
        });
        return;
      }
      if (!this.greetVideoSrc) return;
      this.greetPlaying = true;
      this.waveArm = false;
      this.$nextTick(() => {
        const v = this.$refs.greetVideo;
        if (!v) return;
        v.pause();
        v.currentTime = 0;
        const p = v.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            v.muted = true;
            v.play().catch(() => {
              this.greetPlaying = false;
            });
          });
        }
      });
    },
    stopGreetVideo() {
      this.greetPlaying = false;
      const v = this.$refs.greetVideo;
      if (v) {
        v.pause();
        try {
          v.currentTime = 0;
        } catch (e) {
          /* ignore */
        }
      }
    },
    onGreetVideoEnded() {
      this.greetPlaying = false;
    },
    onGreetVideoError() {
      this.greetPlaying = false;
    },
  },
};
</script>

<style lang="scss" scoped>
$neon: #00f3ff;
$neon-dim: rgba(0, 243, 255, 0.35);
$panel-bg: rgba(0, 12, 24, 0.88);

.jarvis-mascot-root {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 200;
  font-family: 'Share Tech Mono', 'Microsoft YaHei', sans-serif;
  pointer-events: auto;
}

.mascot-fab {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid $neon;
  background: radial-gradient(circle at 30% 30%, rgba(0, 243, 255, 0.25), rgba(0, 0, 0, 0.85));
  color: $neon;
  cursor: pointer;
  box-shadow: 0 0 18px rgba(0, 243, 255, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: transform 0.15s ease, box-shadow 0.2s;

  &:hover {
    transform: scale(1.06);
    box-shadow: 0 0 28px rgba(0, 243, 255, 0.65);
  }

  &:active {
    transform: scale(0.96);
  }
}

.fab-ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 1px dashed $neon-dim;
  animation: fab-spin 8s linear infinite;
}

.fab-core {
  font-size: 1.1rem;
  font-weight: 700;
  z-index: 1;
}

@keyframes fab-spin {
  to {
    transform: rotate(360deg);
  }
}

.mascot-pop-enter-active,
.mascot-pop-leave-active {
  transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.mascot-pop-enter,
.mascot-pop-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.92);
}

.mascot-panel {
  width: 200px;
  padding: 14px 14px 10px;
  border-radius: 18px;
  border: 1px solid rgba(0, 243, 255, 0.45);
  background: $panel-bg;
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55), 0 0 24px rgba(0, 243, 255, 0.12);
}

.mascot-minimize {
  position: absolute;
  top: 8px;
  right: 10px;
  font-size: 11px;
  color: $neon-dim;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 6px;
  letter-spacing: 0.05em;

  &:hover {
    color: $neon;
  }
}

.mascot-stage {
  position: relative;
  height: 148px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-top: 8px;
}

.mascot-greet-video {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  height: 168px;
  width: auto;
  max-width: 220px;
  object-fit: contain;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
  z-index: 3;
  filter: drop-shadow(0 10px 28px rgba(0, 243, 255, 0.18));
}

.mascot-greet-video--visible {
  opacity: 1;
}

.panel-greeting .mascot-caption {
  color: rgba(0, 243, 255, 0.95);
}

.shadow {
  position: absolute;
  bottom: 4px;
  width: 72px;
  height: 10px;
  background: radial-gradient(ellipse, rgba(0, 243, 255, 0.25), transparent 70%);
  border-radius: 50%;
  transform: scaleX(1.2);
}

.blob.body {
  position: relative;
  width: 96px;
  height: 104px;
  border-radius: 46% 46% 42% 42%;
  background: linear-gradient(165deg, rgba(0, 40, 55, 0.95), rgba(0, 10, 20, 0.98));
  border: 2px solid rgba(0, 243, 255, 0.55);
  box-shadow: inset 0 -12px 24px rgba(0, 243, 255, 0.08), 0 0 20px rgba(0, 243, 255, 0.15);
  transform-origin: 50% 100%;
  transition: transform 0.25s ease;
}

.antenna {
  position: absolute;
  top: -22px;
  left: 50%;
  width: 3px;
  height: 22px;
  margin-left: -1.5px;
  background: linear-gradient(to top, $neon, transparent);
  transform-origin: bottom center;
  animation: antenna-sway 3s ease-in-out infinite;
}

.antenna-ball {
  position: absolute;
  top: -8px;
  left: 50%;
  width: 10px;
  height: 10px;
  margin-left: -5px;
  border-radius: 50%;
  background: $neon;
  box-shadow: 0 0 10px $neon;
}

@keyframes antenna-sway {
  0%,
  100% {
    transform: rotate(-6deg);
  }
  50% {
    transform: rotate(6deg);
  }
}

.face {
  position: absolute;
  inset: 18px 14px 22px;
}

.brow {
  position: absolute;
  top: 0;
  width: 22px;
  height: 3px;
  background: rgba(0, 243, 255, 0.55);
  border-radius: 2px;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.brow-l {
  left: 6px;
  transform: rotate(-8deg);
}

.brow-r {
  right: 6px;
  transform: rotate(8deg);
}

.panel-thinking .brow {
  opacity: 1;
}

.eye {
  position: absolute;
  top: 14px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  border: 2px solid rgba(0, 243, 255, 0.5);
  overflow: hidden;
}

.eye-l {
  left: 6px;
}

.eye-r {
  right: 6px;
}

.lid {
  display: none;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(to bottom, rgba(0, 243, 255, 0.2), transparent);
  border-radius: 50% 50% 0 0;
}

.pupil {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: $neon;
  box-shadow: 0 0 6px $neon;
  transition: transform 0.15s ease;
}

.panel-listening .pupil {
  transform: translate(2px, -1px);
}

.panel-talking .pupil {
  animation: pupil-glance 0.6s ease-in-out infinite alternate;
}

@keyframes pupil-glance {
  from {
    transform: translate(-1px, 0);
  }
  to {
    transform: translate(2px, -1px);
  }
}

.panel-thinking .eye {
  height: 10px;
  border-radius: 40%;
  top: 18px;
}

.panel-thinking .pupil {
  transform: translate(0, 2px) scale(0.85);
}

.mouth-wrap {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mouth {
  display: block;
  transition: width 0.12s ease, height 0.12s ease, border-radius 0.12s ease;
}

.mouth-smile {
  width: 28px;
  height: 12px;
  border: 2px solid transparent;
  border-bottom-color: rgba(0, 243, 255, 0.85);
  border-radius: 0 0 50% 50%;
  transform: translateY(-2px);
}

.mouth-line {
  width: 18px;
  height: 2px;
  background: rgba(0, 243, 255, 0.75);
  border-radius: 2px;
}

.mouth-small {
  width: 10px;
  height: 6px;
  border: 2px solid rgba(0, 243, 255, 0.75);
  border-radius: 50%;
}

.mouth-o,
.mouth-e,
.mouth-i,
.mouth-u {
  border: 2px solid rgba(0, 243, 255, 0.85);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
}

.mouth-o {
  width: 18px;
  height: 16px;
}

.mouth-e {
  width: 22px;
  height: 12px;
  border-radius: 45%;
}

.mouth-i {
  width: 8px;
  height: 14px;
  border-radius: 40%;
}

.mouth-u {
  width: 16px;
  height: 14px;
  border-radius: 40% 40% 50% 50%;
}

.mouth-talk.mouth-o,
.mouth-talk.mouth-e,
.mouth-talk.mouth-i,
.mouth-talk.mouth-u {
  animation: mouth-pulse 0.28s ease-in-out infinite alternate;
}

@keyframes mouth-pulse {
  from {
    transform: scale(0.92);
  }
  to {
    transform: scale(1.05);
  }
}

.arm {
  position: absolute;
  top: 42px;
  width: 10px;
  height: 36px;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(0, 243, 255, 0.35), rgba(0, 20, 30, 0.9));
  border: 1px solid rgba(0, 243, 255, 0.35);
  transform-origin: top center;
}

.arm-l {
  left: -4px;
  transform: rotate(18deg);
}

.arm-r {
  right: -4px;
  transform: rotate(-18deg);
}

.stage-wave .arm-r {
  animation: wave-arm 0.45s ease-in-out 3;
}

@keyframes wave-arm {
  0%,
  100% {
    transform: rotate(-18deg);
  }
  50% {
    transform: rotate(-52deg);
  }
}

.stage-nod .blob.body {
  animation: nod-body 0.55s ease-in-out infinite;
}

@keyframes nod-body {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(3px) rotate(-2deg);
  }
}

.stage-bounce .blob.body {
  animation: bounce-body 0.35s ease-in-out infinite alternate;
}

@keyframes bounce-body {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-4px);
  }
}

.mascot-caption {
  margin: 10px 0 0;
  font-size: 11px;
  text-align: center;
  color: rgba(0, 243, 255, 0.65);
  letter-spacing: 0.04em;
}

/* 中央 HUD：替代原「珞珞」核心 */
.jarvis-mascot-root--center {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4;
  pointer-events: none;
}

.mascot-panel.mascot-panel--center {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 300px;
  min-height: 340px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.mascot-stage--center {
  position: relative;
  width: 380px;
  height: 400px;
  flex-shrink: 0;
  margin: 0;
  transform: none;
}

.jarvis-mascot-root--center .mascot-greet-video {
  height: 190px;
  max-width: 260px;
}

.jarvis-mascot-root--center .mascot-caption {
  margin-top: 0;
  font-family: 'Orbitron', sans-serif;
  font-size: 11px;
  letter-spacing: 0.14em;
  color: rgba(0, 243, 255, 0.85);
  text-shadow: 0 0 14px rgba(0, 243, 255, 0.45);
}

.jarvis-mascot-root--center .shadow {
  bottom: 2px;
  transform: scaleX(1.35) scaleY(1.05);
}

.mascot-live2d-host {
  position: absolute;
  inset: 0;
  width: 380px;
  height: 400px;
  overflow: hidden;
}

.mascot-caption--center {
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  margin: 0;
  z-index: 6;
  pointer-events: none;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.9);
}

.mascot-none-enter-active,
.mascot-none-leave-active {
  transition: none;
}

.mascot-none-enter,
.mascot-none-leave-to {
  opacity: 1;
  transform: none;
}
</style>
