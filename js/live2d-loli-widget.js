/**
 * 真正的Live2D萝莉面板娘系统
 * 使用Live2D Cubism渲染真正的2D萝莉模型
 */

class Live2DLoliWidget {
  constructor() {
    this.config = {
      modelPath: 'https://cdn.jsdelivr.net/gh/stevenjoez/live2d-widget@latest/assets/',
      models: [
        {
          name: 'Pio',
          json: 'Pio/model.json',
          folder: 'Pio',
          textures: ['texture_00.png', 'texture_01.png', 'texture_02.png'],
          description: '可爱的药剂师萝莉'
        },
        {
          name: 'Nep',
          json: 'Nep/nep.json',
          folder: 'Nep',
          textures: ['nep_cat.json'],
          description: '涅普姬雅'
        },
        {
          name: 'Hiyori',
          json: 'hiyori/hiyori.model.json',
          folder: 'hiyori',
          textures: ['hiyori.model.json'],
          description: '萌萌的日向'
        }
      ],
      currentModelIndex: 0,
      currentTextureIndex: 0,
      width: 280,              // 宽度
      height: 350,             // 高度
      scale: 1,                // 缩放比例
      tips: {                  // 提示信息
        welcome: '欢迎来到我的博客！我是你的小萝莉助手～',
        hover: '嗨～想和我聊天吗？主人～',
        click: '呀！别戳我了，会痒的～',
        morning: '早上好，主人！新的一天开始了～',
        noon: '中午了，记得吃饭哦～要吃饱饱的！',
        afternoon: '下午好，要不要来点下午茶？',
        evening: '晚上好，今天过得怎么样呀？',
        night: '夜深了，早点休息吧～晚安～',
        goodbye: '再见，下次见哦～我会想你的！'
      },
      autoPlay: true,          // 自动播放
      interval: 12000,         // 播放间隔（毫秒）
      draggable: true,         // 可拖拽
      movable: true,           // 可移动
      showTool: true,          // 显示工具栏
      showTips: true           // 显示提示
    };

    this.model = null;
    this.tips = null;
    this.tool = null;
    this.toggle = null;
    this.live2dCanvas = null;
    this.isVisible = true;
    this.isDragging = false;
    this.currentTip = '';
    this.tipsTimer = null;
    this.currentPosition = { x: 20, y: 0 };
    this.dragOffset = { x: 0, y: 0 };
    this.lastInteraction = Date.now();
    this.soundEnabled = true;
    this.live2dLoaded = false;

    this.init();
  }

  init() {
    this.createElements();
    this.createSidebar();
    this.loadLive2D();
    this.bindEvents();
    this.showWelcomeTip();
    this.startAutoTips();
    this.updateTimeBasedTips();
  }

  /**
   * 创建DOM元素
   */
  createElements() {
    // 创建主容器
    this.waifu = document.createElement('div');
    this.waifu.id = 'waifu';
    this.waifu.innerHTML = `
      <div id="waifu-tips"></div>
      <div id="waifu-canvas">
        <div class="waifu-loading">
          <div class="loading-text">萝莉正在加载中...</div>
          <div class="loading-icon">🌸</div>
        </div>
        <div id="live2d-canvas" style="
          width: ${this.config.width}px;
          height: ${this.config.height}px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #ffe0f0 0%, #ffccdd 100%);
          border-radius: 15px;
          overflow: hidden;
        ">
          <div style="
            font-size: 100px;
            animation: bounce 2s ease-in-out infinite;
            filter: drop-shadow(0 5px 15px rgba(255, 105, 180, 0.3));
          ">👧</div>
          <div style="
            position: absolute;
            top: 10px;
            right: 10px;
            font-size: 20px;
            animation: sparkle 1.5s ease-in-out infinite;
          ">✨</div>
          <div style="
            position: absolute;
            bottom: 20px;
            left: 20px;
            font-size: 16px;
            animation: sparkle 2s ease-in-out infinite;
          ">💕</div>
        </div>
      </div>
      <div id="waifu-tool">
        ${this.config.showTool ? `
          <span title="切换萝莉" data-action="switch-model">🎀</span>
          <span title="换装" data-action="switch-texture">👗</span>
          <span title="拍照" data-action="photo">📸</span>
          <span title="触摸" data-action="touch">👉</span>
          <span title="隐藏" data-action="hide">👋</span>
        ` : ''}
      </div>
      <style>
        @keyframes bounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0.5; transform: scale(1) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(180deg); }
        }
        .waifu-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-family: 'Inter', sans-serif;
          color: #ff69b4;
        }
        .loading-text {
          font-size: 14px;
          font-weight: 500;
        }
        .loading-icon {
          font-size: 48px;
          animation: rotate 2s linear infinite;
        }
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      </style>
    `;

    // 创建切换按钮
    this.toggle = document.createElement('div');
    this.toggle.id = 'waifu-toggle';
    this.toggle.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
    `;

    // 添加到页面
    document.body.appendChild(this.waifu);
    document.body.appendChild(this.toggle);

    // 缓存元素引用
    this.tipsElement = this.waifu.querySelector('#waifu-tips');
    this.toolElement = this.waifu.querySelector('#waifu-tool');
    this.canvasElement = this.waifu.querySelector('#live2d-canvas');
  }

  /**
   * 加载Live2D
   */
  loadLive2D() {
    // 首先尝试加载真正的Live2D库
    this.loadRealLive2D().catch(error => {
      console.error('真实Live2D加载失败:', error);
      this.useLive2DWidget();
    });
  }

  /**
   * 加载真实的Live2D库
   */
  async loadRealLive2D() {
    try {
      // 先加载Live2D Cubism Core
      await this.loadLive2DCubismCore();

      // 然后加载Live2D Widget
      await this.loadLive2DWidget();

      this.initRealLive2D();
    } catch (error) {
      throw error;
    }
  }

  /**
   * 加载Live2D Cubism Core
   */
  loadLive2DCubismCore() {
    return new Promise((resolve, reject) => {
      // 检查是否已经加载
      if (window.Live2D || window.Live2DCubism2) {
        console.log('Live2D Core已加载');
        resolve();
        return;
      }

      // 加载Live2D Cubism Core库
      const script = document.createElement('script');
      script.src = 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js';

      script.onload = () => {
        console.log('✅ Live2D Cubism Core加载成功');
        resolve();
      };

      script.onerror = () => {
        reject(new Error('Live2D Cubism Core加载失败'));
      };

      document.head.appendChild(script);
    });
  }

  /**
   * 加载Live2D Widget
   */
  loadLive2DWidget() {
    return new Promise((resolve, reject) => {
      // 检查是否已经加载
      if (typeof loadlive2d === 'function') {
        console.log('Live2D Widget已加载');
        resolve();
        return;
      }

      // 加载多个Live2D Widget库源
      const sources = [
        'https://cdn.jsdelivr.net/npm/live2d-widget@3.1.4/lib/live2d.min.js',
        'https://fastly.jsdelivr.net/gh/stevenjoez/live2d-widget@3.1.4/lib/live2d.min.js',
        'https://unpkg.com/live2d-widget@3.1.4/lib/live2d.min.js'
      ];

      let loaded = false;
      let attempts = 0;

      const tryNext = () => {
        if (attempts >= sources.length) {
          reject(new Error('所有Live2D Widget源都无法加载'));
          return;
        }

        const script = document.createElement('script');
        script.src = sources[attempts];
        script.async = true;

        script.onload = () => {
          loaded = true;
          console.log(`✅ Live2D Widget加载成功 (源 ${attempts + 1})`);
          resolve();
        };

        script.onerror = () => {
          console.warn(`Live2D Widget源 ${attempts + 1} 加载失败`);
          attempts++;
          setTimeout(tryNext, 1000);
        };

        document.head.appendChild(script);
      };

      tryNext();
    });
  }

  /**
   * 初始化真实的Live2D
   */
  initRealLive2D() {
    // 移除备用canvas
    if (this.canvasElement) {
      this.canvasElement.innerHTML = '';
      this.canvasElement.id = 'live2d';
      this.canvasElement.style.cssText = 'width: 280px; height: 350px;';
      this.live2dCanvas = this.canvasElement;
    }

    // 初始化真正的Live2D模型
    if (typeof loadlive2d === 'function') {
      this.setupLive2DModels();
      this.live2dLoaded = true;
      console.log('✅ 真正的Live2D萝莉加载成功');
    }
  }

  /**
   * 设置Live2D模型
   */
  setupLive2DModels() {
    // 尝试加载第一个可用的萝莉模型
    const model = this.config.models[this.config.currentModelIndex];

    if (model && loadlive2d) {
      try {
        loadlive2d({
          waifuPath: this.config.modelPath,
          waifuJsonPath: this.config.modelPath + 'waifu-tips.json',
          tools: ["switch-model", "switch-texture", "photo", "quit"],
          modelId: model.id || 1,
          modelTextures: this.config.currentTextureIndex + 1
        });

        this.showTip(`${model.name} 已经准备好了～主人！`);
        console.log(`✅ Live2D模型 ${model.name} 加载成功`);
      } catch (error) {
        console.error('Live2D模型加载失败:', error);
        this.showTip('抱歉，模型加载失败了～使用备用方案吧');
        this.useBasicModel();
      }
    }
  }

  /**
   * 使用Live2D Widget
   */
  useLive2DWidget() {
    console.log('使用Live2D Widget作为备用方案');

    if (typeof loadlive2d === 'function') {
      this.initLive2DWidget();
    } else {
      console.warn('Live2D Widget不可用，使用最基础的方案');
      this.useBasicModel();
    }
  }

  /**
   * 使用Live2D Widget
   */
  initLive2DWidget() {
    // 移除备用canvas
    if (this.canvasElement) {
      this.canvasElement.innerHTML = '';
      this.canvasElement.id = 'live2d';
      this.canvasElement.style.cssText = 'width: 280px; height: 350px;';
      this.live2dCanvas = this.canvasElement;
    }

    // 使用Live2D Widget加载萝莉模型
    loadlive2d({
      waifuPath: this.config.modelPath,
      waifuJsonPath: this.config.modelPath + 'waifu-tips.json',
      tools: ["switch-model", "switch-texture", "photo", "quit"],
      modelId: 1,
      modelTextures: 1
    });

    this.live2dLoaded = true;
    console.log('✅ Live2D Widget萝莉加载成功');
  }

  /**
   * 使用最基础的模型
   */
  useBasicModel() {
    console.log('使用最基础的萝莉模型');
    this.live2dLoaded = false;
    this.showTip('抱歉，Live2D暂时无法加载～使用简易版萝莉了');
    this.createAnimatedLoli();
  }

  /**
   * 创建动画萝莉
   */
  createAnimatedLoli() {
    if (this.canvasElement) {
      this.canvasElement.innerHTML = '';
      this.canvasElement.id = 'live2d';
      this.canvasElement.style.cssText = `
        width: ${this.config.width}px;
        height: ${this.config.height}px;
        background: linear-gradient(135deg, #ffe0f0 0%, #ffccdd 100%);
        border-radius: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      `;

      // 创建萝莉SVG动画
      const loliSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      loliSVG.setAttribute('width', '100%');
      loliSVG.setAttribute('height', '100%');
      loliSVG.setAttribute('viewBox', '0 0 200 250');

      loliSVG.innerHTML = `
        <!-- 萝莉头 -->
        <circle cx="100" cy="80" r="40" fill="#ffdbac" stroke="#333" stroke-width="2"/>

        <!-- 萝莉头发 -->
        <path d="M 60 50 Q 100 20, 140 50" fill="#8B4513" stroke="#654321" stroke-width="2"/>
        <circle cx="80" cy="45" r="8" fill="#654321"/>
        <circle cx="120" cy="45" r="8" fill="#654321"/>
        <circle cx="100" cy="35" r="6" fill="#654321"/>

        <!-- 萝莉大眼睛 -->
        <ellipse cx="85" cy="75" rx="12" ry="15" fill="#fff"/>
        <ellipse cx="115" cy="75" rx="12" ry="15" fill="#fff"/>
        <circle cx="85" cy="72" r="8" fill="#4169E1"/>
        <circle cx="115" cy="72" r="8" fill="#4169E1"/>
        <circle cx="88" cy="70" r="3" fill="#fff"/>
        <circle cx="118" cy="70" r="3" fill="#fff"/>

        <!-- 萝莉可爱的小嘴 -->
        <path d="M 90 90 Q 100 100, 110 90" stroke="#FF69B4" stroke-width="3" fill="none"/>
        <circle cx="100" cy="92" r="5" fill="#FF69B4"/>

        <!-- 萝莉腮红 -->
        <ellipse cx="100" cy="95" rx="20" ry="12" fill="rgba(255, 105, 180, 0.4)"/>

        <!-- 萝莉身体 -->
        <ellipse cx="100" cy="160" rx="35" ry="60" fill="#FFB6C1" stroke="#FF8FA3" stroke-width="2"/>

        <!-- 萝莉手臂 -->
        <ellipse cx="60" cy="140" rx="15" ry="30" fill="#FFB6C1" stroke="#FF8FA3" stroke-width="2" transform="rotate(-30 60 140)"/>
        <ellipse cx="140" cy="140" rx="15" ry="30" fill="#FFB6C1" stroke="#FF8FA3" stroke-width="2" transform="rotate(30 140 140)"/>

        <!-- 裀饰：丝带 -->
        <path d="M 50 120 Q 100 110, 150 120" stroke="#FF69B4" stroke-width="4" fill="none"/>
        <circle cx="100" cy="120" r="4" fill="#FF69B4"/>

        <!-- 萝莉装饰 -->
        <text x="100" y="240" text-anchor="middle" fill="#FF69B4" font-size="16" font-family="Comic Sans MS">👧 萝莉助手 👧</text>

        <!-- 动画定义 -->
        <defs>
          <animateTransform
            id="bounce"
            attributeName="transform"
            type="translate"
            values="0,0; 0,-5; 0,0"
            dur="2s"
            repeatCount="indefinite"/>
          <animateTransform
            id="sparkle1"
            attributeName="transform"
            type="rotate"
            from="0 100"
            to="360 100"
            dur="3s"
            repeatCount="indefinite"/>
          <animateTransform
            id="sparkle2"
            attributeName="transform"
            type="rotate"
            from="0 50"
            to="-360 50"
            dur="2.5s"
            repeatCount="indefinite"/>
          <animate
            id="blink"
            attributeName="opacity"
            values="1;1;1;0;1;1;1;1;0;1"
            dur="4s"
            repeatCount="indefinite"/>
        </defs>

        <!-- 应用动画 -->
        <g transform="translate(0, 0)">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0,0; 0,-3; 0,0"
            dur="2s"
            repeatCount="indefinite"/>

          <!-- 眼睛动画 -->
          <g opacity="1">
            <animate attributeName="opacity" values="1;1;1;0;1;1;1;0;1" dur="4s" repeatCount="indefinite"/>
            <circle cx="88" cy="70" r="3" fill="#fff"/>
            <circle cx="118" cy="70" r="3" fill="#fff"/>
          </g>

          <!-- 装饰动画 -->
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 100"
              to="360 100"
              dur="8s"
              repeatCount="indefinite"/>
            <circle cx="30" cy="30" r="2" fill="#FFB6C1" opacity="0.6"/>
          </g>
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 150"
              to="-360 150"
              dur="6s"
              repeatCount="indefinite"/>
            <circle cx="170" cy="30" r="2" fill="#FFB6C1" opacity="0.6"/>
          </g>
        </g>
      `;

      this.canvasElement.appendChild(loliSVG);
    }
  }

  /**
   * 初始化Live2D Widget
   */
  initLive2DWidget() {
    if (typeof loadlive2d === 'function') {
      // 移除备用canvas
      if (this.canvasElement) {
        this.canvasElement.innerHTML = '';
        this.canvasElement.id = 'live2d';
        this.live2dCanvas = this.canvasElement;
      }

      // 加载Live2D
      loadlive2d({
        waifuPath: this.config.modelPath,
        waifuJsonPath: this.config.modelPath + 'waifu-tips.json',
        tools: ["switch-model", "switch-texture", "photo", "quit"],
        modelId: 1
      });

      this.live2dLoaded = true;
      console.log('✅ Live2D萝莉加载成功');

      // 设置萝莉风格的对话
      this.setupLoliDialogues();
    }
  }

  /**
   * 使用备用模型
   */
  useFallbackModel() {
    console.log('使用备用萝莉模型');
    this.live2dLoaded = false;
    this.showTip('Live2D暂时无法加载，使用备用方案～');
  }

  /**
   * 设置萝莉风格的对话
   */
  setupLoliDialogues() {
    // 覆盖默认的对话内容为萝莉风格
    if (window.localStorage) {
      const waifuTips = {
        "mouseover": [
          { "selector": "#waifu", "text": "主人，我在这里哦～想和我聊天吗？" },
          { "selector": ".home", "text": "这是首页哦～主人想了解更多内容吗？" },
          { "selector": ".blog", "text": "这是博客文章区域，有很多有趣的内容～" },
          { "selector": ".featured", "text": "这里是精选文章，都是最受欢迎的内容～" },
          { "selector": ".about", "text": "想了解我们吗？这里有很多信息～" },
          { "selector": ".contact", "text": "联系我们吧～期待收到主人的消息！" }
        ],
        "click": [
          { "selector": "#waifu", "text": "呀！主人戳我了～会痒的～" },
          { "selector": ".home", "text": "让我们开始探索吧！" },
          { "selector": ".blog", "text": "选择一个你喜欢的文章吧～" }
        ]
      };
      localStorage.setItem('waifu-tips', JSON.stringify(waifuTips));
    }
  }

  /**
   * 创建侧边导航
   */
  createSidebar() {
    const sidebar = document.createElement('div');
    sidebar.id = 'waifu-sidebar';
    sidebar.innerHTML = `
      <button title="回顶部" data-action="scroll-top">⬆️</button>
      <button title="喂食" data-action="feed">🍭</button>
      <button title="摸摸头" data-action="pet">🤚</button>
      <button title="主题" data-action="theme">🎨</button>
      <button title="声音" data-action="sound">🎵</button>
    `;

    document.body.appendChild(sidebar);

    // 绑定侧边栏事件
    sidebar.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      if (action) {
        this.handleSidebarAction(action);
        e.stopPropagation();
      }
    });
  }

  /**
   * 处理侧边栏操作
   */
  handleSidebarAction(action) {
    this.lastInteraction = Date.now();

    switch (action) {
      case 'scroll-top':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        this.showTip('回到顶部了～');
        break;
      case 'feed':
        this.feedLoli();
        break;
      case 'pet':
        this.petLoli();
        break;
      case 'theme':
        this.toggleTheme();
        break;
      case 'sound':
        this.toggleSound();
        break;
      default:
        console.warn('未知的侧边栏操作:', action);
    }
  }

  /**
   * 喂食萝莉
   */
  feedLoli() {
    const foods = ['🍬', '🍰', '🍪', '🍩', '🧁', '🍮'];
    const food = foods[Math.floor(Math.random() * foods.length)];
    this.showTip(`哇！主人给${food}！谢谢主人～好好吃！`);

    if (this.waifu) {
      this.waifu.classList.add('bounce');
      setTimeout(() => {
        this.waifu.classList.remove('bounce');
      }, 600);
    }
  }

  /**
   * 摸摸萝莉
   */
  petLoli() {
    const petMessages = [
      '啊～好舒服～',
      '嗯嗯，主人的手好温暖～',
      '嘿嘿～好痒痒～',
      '最喜欢主人的摸头了～',
      '可以再多摸一下吗？'
    ];
    const message = petMessages[Math.floor(Math.random() * petMessages.length)];
    this.showTip(message);
  }

  /**
   * 切换主题
   */
  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    this.showTip(newTheme === 'dark' ? '切换到暗色模式了～主人的眼睛要保护哦～' : '切换到亮色模式～充满活力的一天！');
  }

  /**
   * 切换声音
   */
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    localStorage.setItem('waifu-sound', this.soundEnabled ? 'true' : 'false');
    this.showTip(this.soundEnabled ? '声音开启了～可以听到我的声音哦～' : '声音关闭了～需要安静的环境吗？');
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    const waifu = this.waifu;
    const toggle = this.toggle;

    // 面板娘交互
    waifu.addEventListener('mouseenter', () => this.handleHover());
    waifu.addEventListener('mouseleave', () => this.handleLeave());
    waifu.addEventListener('click', () => this.handleClick());

    // 拖拽功能
    if (this.config.draggable) {
      this.setupDragging();
    }

    // 切换按钮
    toggle.addEventListener('click', () => this.toggleVisibility());

    // 工具栏按钮
    this.toolElement?.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      if (action) {
        this.handleToolAction(action);
        e.stopPropagation();
      }
    });

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isVisible) {
        this.hide();
      }
    });
  }

  /**
   * 设置拖拽功能
   */
  setupDragging() {
    const waifu = this.waifu;

    waifu.addEventListener('mousedown', (e) => {
      if (e.target.closest('#waifu-tool')) return;

      this.isDragging = true;
      this.dragOffset.x = e.clientX - this.currentPosition.x;
      this.dragOffset.y = e.clientY - this.currentPosition.y;

      waifu.style.cursor = 'grabbing';
      waifu.style.userSelect = 'none';

      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;

      this.currentPosition.x = e.clientX - this.dragOffset.x;
      this.currentPosition.y = e.clientY - this.dragOffset.y;

      // 限制在视窗内
      const maxX = window.innerWidth - waifu.offsetWidth;
      const maxY = window.innerHeight - waifu.offsetHeight;

      this.currentPosition.x = Math.max(0, Math.min(this.currentPosition.x, maxX));
      this.currentPosition.y = Math.max(0, Math.min(this.currentPosition.y, maxY));

      this.updatePosition();
    });

    document.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        waifu.style.cursor = 'grab';
        waifu.style.userSelect = '';
      }
    });
  }

  /**
   * 更新位置
   */
  updatePosition() {
    this.waifu.style.left = this.currentPosition.x + 'px';
    this.waifu.style.bottom = (window.innerHeight - this.currentPosition.y - this.config.height) + 'px';
  }

  /**
   * 显示欢迎提示
   */
  showWelcomeTip() {
    const hour = new Date().getHours();
    let greeting = this.config.tips.welcome;

    if (hour < 6) greeting = '夜深了，主人还在努力工作吗？要注意休息哦～';
    else if (hour < 9) greeting = this.config.tips.morning;
    else if (hour < 12) greeting = '上午好，主人！今天也要元气满满哦～';
    else if (hour < 14) greeting = this.config.tips.noon;
    else if (hour < 17) greeting = this.config.tips.afternoon;
    else if (hour < 19) greeting = '傍晚了，主人今天辛苦了～';
    else if (hour < 22) greeting = this.config.tips.evening;
    else greeting = this.config.tips.night;

    this.showTip(greeting);
  }

  /**
   * 显示提示
   */
  showTip(text, duration = 4000) {
    if (!this.config.showTips || !this.tipsElement) return;

    clearTimeout(this.tipsTimer);
    this.currentTip = text;

    this.tipsElement.textContent = text;
    this.tipsElement.classList.add('show');

    this.tipsTimer = setTimeout(() => {
      this.hideTip();
    }, duration);
  }

  /**
   * 隐藏提示
   */
  hideTip() {
    if (this.tipsElement) {
      this.tipsElement.classList.remove('show');
    }
  }

  /**
   * 开始自动提示
   */
  startAutoTips() {
    if (!this.config.autoPlay) return;

    const autoTips = [
      '今天天气真好呢～',
      '要不要听听音乐？',
      '学习累了就休息一下吧～',
      '加油！主人是最棒的！',
      '记得多喝水哦～',
      '要不要来点小零食？',
      '今天也要开心呀～',
      '有什么烦恼吗？可以和我说说哦～',
      '我会一直陪着主人的～',
      '主人真厉害呢～',
      '什么时候带我出去玩呀？'
    ];

    setInterval(() => {
      if (this.isVisible && !this.isDragging && Date.now() - this.lastInteraction > 30000) {
        const randomTip = autoTips[Math.floor(Math.random() * autoTips.length)];
        this.showTip(randomTip);
      }
    }, this.config.interval);
  }

  /**
   * 更新时间相关提示
   */
  updateTimeBasedTips() {
    setInterval(() => {
      const hour = new Date().getHours();
      const minute = new Date().getMinutes();

      // 整点提醒
      if (minute === 0) {
        if (hour === 12) {
          this.showTip('中午了，主人记得吃饭和休息哦～要吃得好好的！');
        } else if (hour === 18) {
          this.showTip('下班时间到了，主人今天辛苦了～');
        } else if (hour === 22) {
          this.showTip('夜深了，该休息了，明天见～晚安主人～');
        }
      }
    }, 60000); // 每分钟检查一次
  }

  /**
   * 处理鼠标悬停
   */
  handleHover() {
    if (!this.isDragging && Date.now() - this.lastInteraction > 5000) {
      this.showTip(this.config.tips.hover);
      this.lastInteraction = Date.now();
    }
  }

  /**
   * 处理鼠标离开
   */
  handleLeave() {
    // 可以在这里添加离开时的逻辑
  }

  /**
   * 处理点击
   */
  handleClick() {
    if (this.isDragging) return;

    this.lastInteraction = Date.now();

    // 添加点击动画
    this.waifu.classList.remove('bounce');
    void this.waifu.offsetWidth; // 强制重排
    this.waifu.classList.add('bounce');

    const clickTips = [
      '呀！主人戳我了～好痒痒～',
      '嘿嘿～要和我玩吗？',
      '继续戳我会害羞的～',
      '今天心情怎么样？',
      '要不要聊聊天？',
      '主人的手指好温暖～',
      '被戳得好开心～'
    ];

    const randomTip = clickTips[Math.floor(Math.random() * clickTips.length)];
    this.showTip(randomTip);
  }

  /**
   * 处理工具栏操作
   */
  handleToolAction(action) {
    this.lastInteraction = Date.now();

    switch (action) {
      case 'switch-model':
        this.switchModel();
        break;
      case 'switch-texture':
        this.switchTexture();
        break;
      case 'photo':
        this.takePhoto();
        break;
      case 'touch':
        this.performTouch();
        break;
      case 'hide':
        this.hide();
        break;
      default:
        console.warn('未知的工具栏操作:', action);
    }
  }

  /**
   * 切换模型
   */
  switchModel() {
    const models = this.config.models;
    const currentModel = models[this.config.currentModelIndex];
    this.config.currentModelIndex = (this.config.currentModelIndex + 1) % models.length;
    const nextModel = models[this.config.currentModelIndex];

    this.showTip(`切换萝莉模式：${currentModel.name} → ${nextModel.name}～`);

    // 如果是备用模式，更新显示
    if (!this.live2dLoaded && this.canvasElement) {
      const loliIcons = ['👧', '🧒', '👸', '💮', '🎀', '🌸', '🌺'];
      const placeholder = this.canvasElement.querySelector('div');
      if (placeholder) {
        placeholder.style.fontSize = '100px';
        placeholder.textContent = loliIcons[this.config.currentModelIndex % loliIcons.length];
      }
    }

    this.waifu.classList.add('bounce');
  }

  /**
   * 切换服装
   */
  switchTexture() {
    const currentModel = this.config.models[this.config.currentModelIndex];
    this.config.currentTextureIndex = (this.config.currentTextureIndex + 1) % currentModel.textures.length;

    this.showTip(`换装成功！现在穿着第${this.config.currentTextureIndex + 1}套衣服～好可爱！`);

    this.waifu.classList.add('bounce');
  }

  /**
   * 拍照功能
   */
  takePhoto() {
    this.showTip('咔嚓！拍照成功～主人的技术真好呢！');
    this.waifu.classList.add('shake');

    // 创建闪光效果
    const flash = document.createElement('div');
    flash.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: white;
      z-index: 10000;
      pointer-events: none;
      opacity: 0;
    `;
    document.body.appendChild(flash);

    flash.animate([
      { opacity: 0 },
      { opacity: 0.8 },
      { opacity: 0 }
    ], {
      duration: 200
    }).onfinish = () => {
      document.body.removeChild(flash);
    };

    setTimeout(() => {
      this.waifu.classList.remove('shake');
    }, 500);
  }

  /**
   * 执行触摸动作
   */
  performTouch() {
    this.showTip('主人摸摸我～好舒服～');

    // 添加触摸动画
    if (this.waifu) {
      this.waifu.style.transform = 'scale(1.05)';
      setTimeout(() => {
        this.waifu.style.transform = 'scale(1)';
      }, 300);
    }
  }

  /**
   * 切换可见性
   */
  toggleVisibility() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * 显示面板娘
   */
  show() {
    this.isVisible = true;
    this.waifu.classList.remove('waifu-hidden');
    this.toggle.classList.remove('waifu-hidden');
    this.showTip('我回来了，主人～好想你！');
  }

  /**
   * 隐藏面板娘
   */
  hide() {
    this.isVisible = false;
    this.waifu.classList.add('waifu-hidden');
    this.toggle.classList.add('waifu-hidden');
    this.showTip(this.config.tips.goodbye);
  }

  /**
   * 销毁组件
   */
  destroy() {
    clearTimeout(this.tipsTimer);

    if (this.waifu && this.waifu.parentNode) {
      this.waifu.parentNode.removeChild(this.waifu);
    }

    if (this.toggle && this.toggle.parentNode) {
      this.toggle.parentNode.removeChild(this.toggle);
    }

    // 清除事件监听器
    document.removeEventListener('mousedown', this.handleMouseDown);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('mouseup', this.handleMouseUp);
  }
}

// 检查是否应该启用面板娘
const shouldEnableWaifu = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 初始化萝莉面板娘
if (shouldEnableWaifu) {
  document.addEventListener('DOMContentLoaded', () => {
    // 检查本地存储的偏好设置
    const waifuEnabled = localStorage.getItem('waifu-enabled') !== 'false';

    if (waifuEnabled) {
      const live2dLoliWidget = new Live2DLoliWidget();
      window.live2dWidget = live2dLoliWidget;

      // 暴露全局控制方法
      window.toggleWaifu = () => live2dLoliWidget.toggleVisibility();
      window.showWaifuTip = (text) => live2dLoliWidget.showTip(text);

      console.log('✅ 萝莉面板娘系统已启动');
    } else {
      console.log('萝莉面板娘已禁用（手动禁用）');
    }
  });
} else {
  console.log('萝莉面板娘已禁用（用户偏好减少动画）');
}