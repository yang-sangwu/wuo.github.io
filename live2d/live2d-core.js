/**
 * Live2D Core Library
 * 提供Live2D模型加载和渲染功能
 */

(function(global) {
  'use strict';

  class Live2DCore {
    constructor() {
      this.models = new Map();
      this.isLoaded = false;
      this.config = {
        waifuPath: 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@latest/assets/',
        models: [
          {
            id: 1,
            name: 'Pio',
            path: 'Pio/model.json',
            textures: ['texture_00.png', 'texture_01.png', 'texture_02.png'],
            description: '可爱的药剂师萝莉'
          },
          {
            id: 2,
            name: 'Nep',
            path: 'Nep/nep.json',
            textures: ['nep_cat.json'],
            description: '涅普姬雅'
          },
          {
            id: 3,
            name: 'Hiyori',
            path: 'hiyori/hiyori.model.json',
            textures: ['hiyori.model.json'],
            description: '萌萌的日向'
          }
        ]
      };
    }

    // 加载Live2D模型
    loadModel(modelId, callback) {
      const model = this.config.models.find(m => m.id === modelId);
      if (!model) {
        console.error(`模型ID ${modelId} 不存在`);
        return;
      }

      // 尝试加载在线Live2D模型
      this.loadOnlineModel(model, callback);
    }

    // 加载在线模型
    loadOnlineModel(model, callback) {
      // 创建Live2D Widget容器
      this.createLive2DWidget(model, callback);
    }

    // 创建Live2D Widget
    createLive2DWidget(model, callback) {
      // 这里应该使用真正的Live2D库
      // 由于我们在浏览器环境，使用CDN版本
      this.loadLive2DWidgetFromCDN(model, callback);
    }

    // 从CDN加载Live2D Widget
    loadLive2DWidgetFromCDN(model, callback) {
      // 检查是否已经有Live2D库
      if (typeof loadlive2d !== 'undefined') {
        this.initLive2DWidget(model);
        if (callback) callback(model);
      } else {
        // 加载Live2D Widget库
        this.loadLive2DWidgetLibrary(model, callback);
      }
    }

    // 加载Live2D Widget库
    loadLive2DWidgetLibrary(model, callback) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@3.1.4/lib/live2d.min.js';

      script.onload = () => {
        this.isLoaded = true;
        if (typeof loadlive2d === 'function') {
          this.initLive2DWidget(model);
          if (callback) callback(model);
        }
      };

      script.onerror = () => {
        console.error('Live2D Widget库加载失败');
        if (callback) callback(null);
      };

      document.head.appendChild(script);
    }

    // 初始化Live2D Widget
    initLive2DWidget(model) {
      if (typeof loadlive2d === 'function') {
        // 使用CDN的Live2D Widget
        loadlive2d({
          waifuPath: this.config.waifuPath,
          waifuJsonPath: this.config.waifuPath + 'waifu-tips.json',
          tools: ["switch-model", "switch-texture", "photo", "quit"],
          modelId: model.id
        });

        console.log(`✅ Live2D模型 "${model.name}" 加载成功`);
      } else {
        console.error('loadlive2d函数不存在');
      }
    }

    // 创建模型提示系统
    createTipsSystem() {
      const tips = {
        messages: {
          welcome: ['欢迎来到我的博客！我是你的小萝莉助手～', '我是萌萌哒的萝莉助手～', '有什么可以帮助你的吗，主人？'],
          hover: ['主人～我在这里哦～', '想和我聊天吗？', '需要我帮忙吗？'],
          click: ['呀！主人戳我了～好痒痒～', '嘿嘿～要和我玩吗？', '继续戳我会害羞的～'],
          switch: ['换装成功！新的衣服好可爱～', '这件衣服很适合我呢～', '谢谢主人～']
        }
      };

      return tips;
    }

    // 获取模型列表
    getModelList() {
      return this.config.models;
    }

    // 获取模型
    getModel(modelId) {
      return this.config.models.find(m => m.id === modelId);
    }

    // 检查是否已加载
    isLive2DLoaded() {
      return this.isLoaded;
    }
  }

  // 导出到全局
  global.Live2DCore = Live2DCore;

})(typeof window !== 'undefined' ? window : global);