/**
 * 视差滚动系统
 * 实现多层视差滚动效果
 */

class ParallaxController {
  constructor() {
    this.config = {
      elements: [],               // 视差元素
      layers: [],                 // 视差层
      scrollSpeed: 0.5,           // 滚动速度
      mobileSpeed: 0.2,           // 移动端滚动速度
      mobileBreakpoint: 768,      // 移动端断点
      enableOnMobile: false,      // 移动端是否启用
      reducedMotion: false        // 减少动画模式
    };

    this.scrollY = 0;
    this.windowHeight = window.innerHeight;
    this.isMobile = false;
    this.rafId = null;

    this.init();
  }

  init() {
    this.detectDevice();
    this.checkMotionPreferences();
    this.cacheElements();
    this.bindEvents();
    this.startAnimation();
  }

  /**
   * 检测设备类型
   */
  detectDevice() {
    this.isMobile = window.innerWidth <= this.config.mobileBreakpoint ||
                   'ontouchstart' in window;
  }

  /**
   * 检查动画偏好
   */
  checkMotionPreferences() {
    this.config.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * 缓存元素
   */
  cacheElements() {
    // 查找视差元素
    this.config.elements = document.querySelectorAll('[data-parallax]');

    // 查找视差层
    this.config.layers = {
      layer1: document.querySelectorAll('.parallax-layer-1'),
      layer2: document.querySelectorAll('.parallax-layer-2'),
      layer3: document.querySelectorAll('.parallax-layer-3')
    };

    // 为没有data属性的元素添加默认属性
    document.querySelectorAll('.parallax-element').forEach(element => {
      if (!element.dataset.speed) {
        element.dataset.speed = '0.5';
      }
      this.config.elements.push(element);
    });
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 滚动事件
    window.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });

    // 窗口大小改变
    window.addEventListener('resize', this.handleResize.bind(this), { passive: true });

    // 检测设备类型改变
    const mediaQuery = window.matchMedia(`(max-width: ${this.config.mobileBreakpoint}px)`);
    mediaQuery.addListener(this.handleDeviceChange.bind(this));
  }

  /**
   * 处理滚动事件
   */
  handleScroll() {
    this.scrollY = window.pageYOffset;
  }

  /**
   * 处理窗口大小改变
   */
  handleResize() {
    this.windowHeight = window.innerHeight;
    const wasMobile = this.isMobile;
    this.detectDevice();

    if (wasMobile !== this.isMobile) {
      this.resetElements();
    }
  }

  /**
   * 处理设备类型改变
   */
  handleDeviceChange(e) {
    this.isMobile = e.matches;
    this.resetElements();
  }

  /**
   * 重置元素位置
   */
  resetElements() {
    this.config.elements.forEach(element => {
      element.style.transform = '';
    });

    this.config.layers.layer1.forEach(element => {
      element.style.transform = '';
    });

    this.config.layers.layer2.forEach(element => {
      element.style.transform = '';
    });

    this.config.layers.layer3.forEach(element => {
      element.style.transform = '';
    });
  }

  /**
   * 更新视差元素
   */
  updateElements() {
    if (this.config.reducedMotion || (this.isMobile && !this.config.enableOnMobile)) {
      return;
    }

    const speed = this.isMobile ? this.config.mobileSpeed : this.config.scrollSpeed;

    // 更新通用视差元素
    this.config.elements.forEach(element => {
      const rect = element.getBoundingClientRect();
      const elementSpeed = parseFloat(element.dataset.speed) || speed;

      // 计算元素相对于视口的位置
      const yPos = -(rect.top + this.scrollY) * elementSpeed;

      // 应用变换
      element.style.transform = `translateY(${yPos}px) translateZ(0)`;
      element.style.willChange = 'transform';
    });

    // 更新分层视差元素
    this.updateLayer(this.config.layers.layer1, speed * 0.8);
    this.updateLayer(this.config.layers.layer2, speed * 0.5);
    this.updateLayer(this.config.layers.layer3, speed * 0.3);
  }

  /**
   * 更新特定层
   */
  updateLayer(elements, speed) {
    elements.forEach(element => {
      const rect = element.getBoundingClientRect();
      const yPos = -(rect.top + this.scrollY) * speed;

      element.style.transform = `translateY(${yPos}px) translateZ(0)`;
      element.style.willChange = 'transform';
    });
  }

  /**
   * 更新背景视差
   */
  updateBackgroundParallax() {
    // 为英雄区域的形状添加特殊视差效果
    const heroShapes = document.querySelector('.hero-shapes');
    if (heroShapes) {
      const shapes = heroShapes.querySelectorAll('.shape');
      shapes.forEach((shape, index) => {
        const speed = 0.2 + (index * 0.1);
        const yPos = -this.scrollY * speed;
        const rotation = this.scrollY * 0.05 * (index % 2 ? 1 : -1);

        shape.style.transform = `translateY(${yPos}px) rotate(${rotation}deg)`;
        shape.style.willChange = 'transform';
      });
    }
  }

  /**
   * 更新滚动指示器
   */
  updateScrollIndicator() {
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
      const scrollPercent = (this.scrollY / (document.body.scrollHeight - this.windowHeight)) * 100;
      scrollIndicator.style.height = `${scrollPercent}%`;
    }
  }

  /**
   * 动画循环
   */
  animate() {
    this.updateElements();
    this.updateBackgroundParallax();
    this.updateScrollIndicator();

    this.rafId = requestAnimationFrame(this.animate.bind(this));
  }

  /**
   * 开始动画
   */
  startAnimation() {
    if (!this.rafId) {
      this.animate();
    }
  }

  /**
   * 停止动画
   */
  stopAnimation() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * 添加视差元素
   */
  addElement(element, speed = null) {
    if (speed) {
      element.dataset.speed = speed.toString();
    }

    if (!element.dataset.speed) {
      element.dataset.speed = this.config.scrollSpeed.toString();
    }

    this.config.elements.push(element);
  }

  /**
   * 移除视差元素
   */
  removeElement(element) {
    const index = this.config.elements.indexOf(element);
    if (index > -1) {
      this.config.elements.splice(index, 1);
      element.style.transform = '';
      element.style.willChange = '';
    }
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    this.resetElements();
  }

  /**
   * 创建滚动指示器
   */
  createScrollIndicator() {
    if (document.querySelector('.scroll-indicator')) return;

    const indicator = document.createElement('div');
    indicator.className = 'scroll-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 4px;
      height: 0;
      background: linear-gradient(180deg, #6C63FF, #FF6584);
      z-index: 10000;
      transition: height 0.1s ease;
      pointer-events: none;
    `;

    document.body.appendChild(indicator);
  }

  /**
   * 添加滚动进度监听器
   */
  addScrollProgressListener(callback) {
    document.addEventListener('scroll', () => {
      const scrollPercent = (this.scrollY / (document.body.scrollHeight - this.windowHeight)) * 100;
      callback(scrollPercent, this.scrollY);
    }, { passive: true });
  }

  /**
   * 平滑滚动到指定位置
   */
  scrollToPosition(targetY, duration = 800) {
    const startY = this.scrollY;
    const distance = targetY - startY;
    let startTime = null;

    const easeInOutCubic = (t) => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const animateScroll = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easeProgress = easeInOutCubic(progress);

      window.scrollTo(0, startY + distance * easeProgress);

      if (timeElapsed < duration) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }

  /**
   * 销毁视差控制器
   */
  destroy() {
    this.stopAnimation();
    this.resetElements();

    // 移除事件监听器
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);

    // 移除滚动指示器
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
      scrollIndicator.parentNode.removeChild(scrollIndicator);
    }

    // 清空数组
    this.config.elements = [];
    this.config.layers = {
      layer1: [],
      layer2: [],
      layer3: []
    };
  }
}

// 初始化视差滚动系统
document.addEventListener('DOMContentLoaded', () => {
  // 检查是否应该启用视差效果
  const shouldEnableParallax = !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
                               window.innerWidth > 768;

  if (shouldEnableParallax) {
    const parallaxController = new ParallaxController();

    // 创建滚动指示器
    parallaxController.createScrollIndicator();

    // 暴露到全局
    window.parallaxController = parallaxController;

    // 添加滚动进度监听器示例
    parallaxController.addScrollProgressListener((percent, scrollY) => {
      // 可以在这里添加基于滚动进度的自定义逻辑
      if (percent > 25 && !document.body.classList.contains('scrolled-25')) {
        document.body.classList.add('scrolled-25');
      }
    });

    // 平滑滚动到锚点（增强版）
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();

        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          const targetY = targetElement.offsetTop - 80; // 导航栏偏移
          parallaxController.scrollToPosition(targetY);
        }
      });
    });
  } else {
    console.log('视差效果已禁用（移动设备或用户偏好减少动画）');
  }
});