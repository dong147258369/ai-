<template>
  <div id="app" class="app-root">
    <!-- 首页：全屏图（抽屉打开时在其下，由遮罩压暗） -->
    <div class="splash">
      <img
        class="splash__img"
        :src="heroImage"
        alt=""
        decoding="async"
      />
    </div>

    <!-- 右下角悬浮：打开控制台抽屉 -->
    <button
      v-show="!drawerOpen"
      type="button"
      class="open-console-fab"
      aria-label="打开珞珞控制台"
      @click="openDrawer"
    >
      <span class="open-console-fab__ring" />
      <span class="open-console-fab__core">珞</span>
    </button>

    <!-- 抽屉：现有对话 / 手势 / Live2D 界面 -->
    <transition name="drawer-backdrop">
      <div
        v-show="drawerOpen"
        class="drawer-backdrop"
        role="presentation"
        @click="closeDrawer"
      />
    </transition>
    <transition name="drawer-panel">
      <aside
        v-show="drawerOpen"
        class="drawer-panel"
        aria-label="珞珞控制台"
      >
        <header class="drawer-head">
          <span class="drawer-title">LUOLUO · GESTURE-Link</span>
          <button
            type="button"
            class="drawer-close"
            aria-label="关闭"
            @click="closeDrawer"
          >
            关闭
          </button>
        </header>
        <div class="drawer-body">
          <LuoLuoConsole v-if="drawerOpen" />
        </div>
      </aside>
    </transition>
  </div>
</template>

<script>
import heroImage from '@/assets/image.png';
import LuoLuoConsole from '@/components/LuoLuoConsole.vue';

export default {
  name: 'App',
  components: { LuoLuoConsole },
  data() {
    return {
      heroImage,
      drawerOpen: false,
    };
  },
  methods: {
    openDrawer() {
      this.drawerOpen = true;
    },
    closeDrawer() {
      this.drawerOpen = false;
    },
  },
};
</script>

<style lang="scss">
body {
  margin: 0;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');

.app-root {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #000;
}

.splash {
  position: fixed;
  inset: 0;
  z-index: 0;
}

.splash__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.open-console-fab {
  position: fixed;
  z-index: 50;
  right: 24px;
  bottom: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid #00f3ff;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(0, 243, 255, 0.25),
    rgba(0, 0, 0, 0.9)
  );
  color: #00f3ff;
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

.open-console-fab__ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 1px dashed rgba(0, 243, 255, 0.35);
  animation: fab-spin 8s linear infinite;
}

.open-console-fab__core {
  font-size: 1.1rem;
  font-weight: 700;
  z-index: 1;
}

@keyframes fab-spin {
  to {
    transform: rotate(360deg);
  }
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
}

.drawer-backdrop-enter-active,
.drawer-backdrop-leave-active {
  transition: opacity 0.28s ease;
}

.drawer-backdrop-enter,
.drawer-backdrop-leave-to {
  opacity: 0;
}

.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 110;
  width: min(100vw, 960px);
  height: 100vh;
  max-width: 100%;
  background: #05080c;
  border-left: 1px solid rgba(0, 243, 255, 0.35);
  box-shadow: -12px 0 40px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
}

.drawer-panel-enter-active,
.drawer-panel-leave-active {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-panel-enter,
.drawer-panel-leave-to {
  transform: translateX(100%);
}

.drawer-head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 243, 255, 0.25);
  background: linear-gradient(
    to bottom,
    rgba(0, 243, 255, 0.08),
    transparent
  );
}

.drawer-title {
  font-family: 'Orbitron', 'Segoe UI', sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  color: #00f3ff;
}

.drawer-close {
  background: transparent;
  border: 1px solid rgba(0, 243, 255, 0.4);
  color: rgba(0, 243, 255, 0.85);
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  letter-spacing: 0.08em;

  &:hover {
    background: rgba(0, 243, 255, 0.12);
  }
}

.drawer-body {
  flex: 1;
  position: relative;
  min-height: 0;
  overflow: hidden;
}
</style>
