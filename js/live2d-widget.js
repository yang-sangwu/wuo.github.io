/**
 * 面板娘核心功能
 * 简化版Live2D看板娘系统，专注于核心交互功能
 */

class Live2DWidget {
  constructor() {
    this.config = {
      modelId: 1,              // 模型ID
      modelName: 'default',    // 模型名称
      width: 280,              // 宽度
      height: 350,             // 高度
      scale: 1,                // 缩放比例
      tips: {                  // 提示信息
        welcome: '欢迎来到我的博客！我是你的小助手～',
        hover: '嗨～想和我聊天吗？',
        click: '点击我试试看～',
        morning: '早上好！新的一天开始了～',
        noon: '中午了，记得吃饭哦～',
        afternoon: '下午好，要不要喝杯茶？',
        evening: '晚上好，今天过得怎么样？',
        night: '夜深了，早点休息吧～',
        goodbye: '再见，下次见～'
      },
      autoPlay: true,          // 自动播放
      interval: 10000,         // 播放间隔（毫秒）
      draggable: true,         // 可拖拽
      movable: true,           // 可移动
      showTool: true,          // 显示工具栏
      showTips: true           // 显示提示
    };

    this.model = null;
    this.tips = null;
    this.tool = null;
    this.toggle = null;
    this.isVisible = true;
    this.isDragging = false;
    this.currentTip = '';
    this.tipsTimer = null;
    this.currentPosition = { x: 20, y: 0 };
    this.dragOffset = { x: 0, y: 0 };
    this.lastInteraction = Date.now();
    this.soundEnabled = true;

    this.init();
  }

  init() {
    this.createElements();
    this.createSidebar();
    this.bindEvents();
    this.loadModel();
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
        <div class="waifu-loading"></div>
        <div id="live2d-placeholder" style="
          width: ${this.config.width}px;
          height: ${this.config.height}px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 16px;
          text-align: center;
          font-family: 'Inter', sans-serif;
        ">
          <div>
            <div style="font-size: 48px; margin-bottom: 10px;">🌸</div>
            <div>小助手正在准备中...</div>
          </div>
        </div>
      </div>
      <div id="waifu-tool">
        ${this.config.showTool ? `
          <span title="切换模型" data-action="switch-model">🎭</span>
          <span title="拍照" data-action="photo">📸</span>
          <span title="换装" data-action="switch-texture">👗</span>
          <span title="隐藏" data-action="hide">👋</span>
        ` : ''}
      </div>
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
  }

  /**
   * 创建侧边导航
   */
  createSidebar() {
    const sidebar = document.createElement('div');
    sidebar.id = 'waifu-sidebar';
    sidebar.innerHTML = `
      <button title="回顶部" data-action="scroll-top">⬆️</button>
      <button title="导航" data-action="nav-toggle">📍</button>
      <button title="刷新" data-action="refresh">🔄</button>
      <button title="主题" data-action="theme">🎨</button>
      <button title="声音" data-action="sound">🔊</button>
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
      case 'nav-toggle':
        this.toggleNavigation();
        break;
      case 'refresh':
        location.reload();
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
   * 切换导航显示
   */
  toggleNavigation() {
    const nav = document.getElementById('navLinks');
    if (nav) {
      nav.classList.toggle('active');
      const isVisible = nav.classList.contains('active');
      this.showTip(isVisible ? '导航菜单已展开～' : '导航菜单已收起～');
    }
  }

  /**
   * 切换主题
   */
  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    this.showTip(newTheme === 'dark' ? '切换到暗色模式～' : '切换到亮色模式～');
  }

  /**
   * 切换声音
   */
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    localStorage.setItem('waifu-sound', this.soundEnabled ? 'true' : 'false');
    this.showTip(this.soundEnabled ? '声音已开启～' : '声音已关闭～');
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
   * 加载模型
   */
  loadModel() {
    // 模拟加载过程
    setTimeout(() => {
      this.replacePlaceholder();
      this.showTip('我准备好了！有什么可以帮助你的吗？');
      this.addBreathingEffect();
    }, 2000);
  }

  /**
   * 替换占位符
   */
  replacePlaceholder() {
    const placeholder = this.waifu.querySelector('#live2d-placeholder');
    if (placeholder) {
      placeholder.innerHTML = `
        <div style="
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        ">
          <div style="
            font-size: 120px;
            animation: float 3s ease-in-out infinite;
            filter: drop-shadow(0 5px 15px rgba(0,0,0,0.3));
          ">🌸</div>
          <div style="
            position: absolute;
            top: 10px;
            right: 10px;
            font-size: 20px;
            animation: sparkle 2s ease-in-out infinite;
          ">✨</div>
          <div style="
            position: absolute;
            bottom: 20px;
            left: 20px;
            font-size: 16px;
            animation: sparkle 2.5s ease-in-out infinite;
          ">💫</div>
        </div>
        <style>
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes sparkle {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.2); }
          }
        </style>
      `;
    }
  }

  /**
   * 添加呼吸效果
   */
  addBreathingEffect() {
    setTimeout(() => {
      this.waifu.classList.add('breathing');
    }, 1000);
  }

  /**
   * 显示欢迎提示
   */
  showWelcomeTip() {
    const hour = new Date().getHours();
    let greeting = this.config.tips.welcome;

    if (hour < 6) greeting = '夜深了，还在努力工作吗？';
    else if (hour < 9) greeting = this.config.tips.morning;
    else if (hour < 12) greeting = '上午好！今天也要加油哦～';
    else if (hour < 14) greeting = this.config.tips.noon;
    else if (hour < 17) greeting = this.config.tips.afternoon;
    else if (hour < 19) greeting = '傍晚了，今天辛苦了～';
    else if (hour < 22) greeting = this.config.tips.evening;
    else greeting = this.config.tips.night;

    this.showTip(greeting);
  }

  /**
   * 显示提示
   */
  showTip(text, duration = 3000) {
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
      '加油！你是最棒的！',
      '记得多喝水哦～',
      '要不要来点小零食？',
      '今天也要开心呀～',
      '有什么烦恼吗？我可以听你倾诉～'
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
          this.showTip('中午了，记得吃饭和休息哦～');
        } else if (hour === 18) {
          this.showTip('下班时间到了，今天辛苦了～');
        } else if (hour === 22) {
          this.showTip('夜深了，该休息了，明天见～');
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
      '呀！你点我了～',
      '有点痒哈哈～',
      '要和我玩吗？',
      '继续点我会害羞的～',
      '今天心情怎么样？',
      '要不要聊聊天？'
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
      case 'photo':
        this.takePhoto();
        break;
      case 'switch-texture':
        this.switchTexture();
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
    const models = ['🌸', '🦊', '🐰', '🐱', '🐼'];
    const currentIndex = models.indexOf(this.currentModel) || 0;
    this.currentModel = models[(currentIndex + 1) % models.length];

    const placeholder = this.waifu.querySelector('#live2d-placeholder > div');
    if (placeholder) {
      placeholder.style.fontSize = '120px';
      placeholder.textContent = this.currentModel;
    }

    this.showTip(`换装成功！现在是${this.currentModel}模式～`);
    this.waifu.classList.add('bounce');
  }

  /**
   * 拍照功能
   */
  takePhoto() {
    this.showTip('咔嚓！拍照成功～');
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
   * 切换服装
   */
  switchTexture() {
    const colors = [
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
    ];

    const placeholder = this.waifu.querySelector('#live2d-placeholder > div');
    if (placeholder) {
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      placeholder.style.background = randomColor;
    }

    this.showTip('衣服换好了！好看吗～');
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
    this.showTip('我回来啦！～');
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

// 检查是否应该启用面板娘（移除设备限制，仅在用户偏好减少动画时禁用）
const shouldEnableWaifu = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 初始化面板娘
document.addEventListener('DOMContentLoaded', () => {
  // 检查本地存储的偏好设置
  const waifuEnabled = localStorage.getItem('waifu-enabled') !== 'false';

  if (shouldEnableWaifu && waifuEnabled) {
    const live2dWidget = new Live2DWidget();
    window.live2dWidget = live2dWidget;

    // 暴露全局控制方法
    window.toggleWaifu = () => live2dWidget.toggleVisibility();
    window.showWaifuTip = (text) => live2dWidget.showTip(text);

    console.log('✅ 面板娘系统已启动');
  } else {
    console.log('面板娘已禁用（用户偏好减少动画或手动禁用）');
  }
});