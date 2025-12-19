/**
 * Live2D Widget Auto Loader
 * 自动加载Live2D面板娘
 */

(function() {
  'use strict';

  // Live2D Widget配置
  const config = {
    modelPath: 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@latest/assets/',
    modelJsonPath: 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@latest/assets/waifu-tips.json',
    tipsPath: 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@latest/assets/waifu-tips.json'
  };

  // 加载Live2D核心库
  function loadLive2DCore() {
    return new Promise((resolve, reject) => {
      // 检查是否已经加载
      if (window.loadlive2d) {
        resolve();
        return;
      }

      // 加载Live2D库
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/live2d-widget@3.1.4/lib/live2d.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // 初始化Live2D Widget
  async function initLive2DWidget() {
    try {
      // 加载Live2D核心库
      await loadLive2DCore();

      // 创建Live2D容器
      const waifu = document.createElement('div');
      waifu.id = 'waifu';
      waifu.innerHTML = `
        <div id="waifu-tips"></div>
        <div id="waifu-live2d"></div>
        <div id="waifu-tool"></div>
      `;
      document.body.appendChild(waifu);

      // 创建切换按钮
      const toggle = document.createElement('div');
      toggle.id = 'waifu-toggle';
      toggle.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>';
      document.body.appendChild(toggle);

      // 加载Live2D Widget
      if (typeof loadlive2d === 'function') {
        loadlive2d({
          waifuPath: config.modelPath,
          waifuJsonPath: config.modelJsonPath,
          tools: ["switch-model", "switch-texture", "photo", "quit"]
        });

        console.log('✅ Live2D面板娘加载成功');
      } else {
        throw new Error('Live2D库加载失败');
      }

    } catch (error) {
      console.error('Live2D加载失败，使用备用方案:', error);
      initFallbackWaifu();
    }
  }

  // 备用面板娘方案
  function initFallbackWaifu() {
    console.log('使用备用面板娘方案');

    // 使用现有的面板娘系统，但改进为萝莉风格
    if (window.Live2DWidget) {
      const live2dWidget = new Live2DWidget();
      window.live2dWidget = live2dWidget;

      // 覆盖模型切换为萝莉角色
      const originalSwitchModel = live2dWidget.switchModel.bind(live2dWidget);
      live2dWidget.switchModel = function() {
        const loliModels = ['👧', '🧒', '👸', '💮', '🎀'];
        const currentIndex = loliModels.indexOf(this.currentModel) || 0;
        this.currentModel = loliModels[(currentIndex + 1) % loliModels.length];

        const placeholder = this.waifu.querySelector('#live2d-placeholder > div');
        if (placeholder) {
          placeholder.style.fontSize = '120px';
          placeholder.textContent = this.currentModel;
        }

        this.showTip(`换装成功！现在是${this.currentModel}模式～`);
        this.waifu.classList.add('bounce');
      };

      // 立即显示萝莉角色
      live2dWidget.switchModel();
    }
  }

  // 页面加载完成后初始化
  if (document.readyState === 'complete') {
    initLive2DWidget();
  } else {
    window.addEventListener('load', initLive2DWidget);
  }

})();