/**
 * 高级悬浮卡片效果系统
 * 为博客文章卡片设计多维度悬浮效果，包括3D旋转和光泽扫过效果
 */

class CardEffects {
  constructor() {
    this.config = {
      cardSelector: '.post-card, .featured-post',
      intensity: 0.15,           // 3D效果强度
      maxRotation: 15,            // 最大旋转角度
      glowSize: 50,              // 光晕大小
      transitionDuration: 0.3,    // 过渡持续时间
      mobileBreakpoint: 768,     // 移动端断点
      enableGlow: true,          // 启用光晕效果
      enableParallax: true,      // 启用视差效果
      enableShine: true          // 启用光泽效果
    };

    this.cards = [];
    this.mousePos = { x: 0, y: 0 };
    this.isMobile = false;

    this.init();
  }

  init() {
    this.detectMobile();
    this.cacheCards();
    this.bindEvents();
    this.initCardEffects();
  }

  /**
   * 检测移动设备
   */
  detectMobile() {
    this.isMobile = window.innerWidth <= this.config.mobileBreakpoint ||
                   'ontouchstart' in window ||
                   navigator.maxTouchPoints > 0;
  }

  /**
   * 缓存卡片元素
   */
  cacheCards() {
    const cardElements = document.querySelectorAll(this.config.cardSelector);
    this.cards = Array.from(cardElements).map(card => new Card(card, this.config));
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 鼠标移动事件
    document.addEventListener('mousemove', (e) => {
      this.mousePos.x = e.clientX;
      this.mousePos.y = e.clientY;
    }, { passive: true });

    // 窗口大小改变
    window.addEventListener('resize', () => {
      const wasMobile = this.isMobile;
      this.detectMobile();

      if (wasMobile !== this.isMobile) {
        this.reinitCards();
      }
    }, { passive: true });

    // 监听卡片点击事件（添加波纹效果）
    document.addEventListener('click', (e) => {
      this.handleCardClick(e);
    }, { passive: true });
  }

  /**
   * 初始化卡片效果
   */
  initCardEffects() {
    this.cards.forEach(card => card.init(this.isMobile));
  }

  /**
   * 重新初始化卡片
   */
  reinitCards() {
    this.cards.forEach(card => card.destroy());
    this.cacheCards();
    this.initCardEffects();
  }

  /**
   * 处理卡片点击事件
   */
  handleCardClick(e) {
    const cardElement = e.target.closest(this.config.cardSelector);
    if (!cardElement) return;

    const card = this.cards.find(c => c.element === cardElement);
    if (card) {
      card.createRipple(e.clientX, e.clientY);
    }
  }

  /**
   * 更新所有卡片效果
   */
  update() {
    if (this.isMobile) return;

    this.cards.forEach(card => card.update(this.mousePos));
  }

  /**
   * 添加新卡片
   */
  addCard(cardElement) {
    const card = new Card(cardElement, this.config);
    card.init(this.isMobile);
    this.cards.push(card);
  }

  /**
   * 移除卡片
   */
  removeCard(cardElement) {
    const index = this.cards.findIndex(c => c.element === cardElement);
    if (index > -1) {
      this.cards[index].destroy();
      this.cards.splice(index, 1);
    }
  }

  /**
   * 销毁系统
   */
  destroy() {
    this.cards.forEach(card => card.destroy());
    this.cards = [];
  }
}

/**
 * 单个卡片类
 */
class Card {
  constructor(element, config) {
    this.element = element;
    this.config = config;
    this.isHovered = false;
    this.bounds = null;
    this.mouseOffset = { x: 0, y: 0 };
    this.rotation = { x: 0, y: 0 };
    this.glowPosition = { x: 0, y: 0 };
    this.shinePosition = { x: 0, y: 0 };
    this.ripples = [];

    // 创建效果元素
    this.createEffectElements();
  }

  /**
   * 创建效果元素
   */
  createEffectElements() {
    // 创建光晕元素
    if (this.config.enableGlow) {
      this.glowElement = document.createElement('div');
      this.glowElement.className = 'card-glow';
      this.element.appendChild(this.glowElement);
    }

    // 创建光泽元素
    if (this.config.enableShine) {
      this.shineElement = document.createElement('div');
      this.shineElement.className = 'card-shine';
      this.element.appendChild(this.shineElement);
    }

    // 创建视差层
    if (this.config.enableParallax) {
      this.parallaxLayer = document.createElement('div');
      this.parallaxLayer.className = 'card-parallax-layer';
      this.element.appendChild(this.parallaxLayer);
    }
  }

  /**
   * 初始化卡片
   */
  init(isMobile) {
    this.isMobile = isMobile;
    this.updateBounds();

    // 设置基础样式
    this.element.style.cssText += `
      transform-style: preserve-3d;
      transition: transform ${this.config.transitionDuration}s ease;
      will-change: transform;
    `;

    if (!this.isMobile) {
      this.bindEvents();
    } else {
      // 移动端简化效果
      this.setupMobileEffects();
    }

    // 初始化效果元素样式
    this.initEffectElements();
  }

  /**
   * 初始化效果元素样式
   */
  initEffectElements() {
    // 光晕样式
    if (this.glowElement) {
      this.glowElement.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        background: radial-gradient(
          circle at var(--glow-x, 50%) var(--glow-y, 50%),
          rgba(108, 99, 255, 0.15),
          transparent 70%
        );
        opacity: 0;
        transition: opacity ${this.config.transitionDuration}s ease;
        pointer-events: none;
        z-index: -1;
      `;
    }

    // 光泽样式
    if (this.shineElement) {
      this.shineElement.style.cssText = `
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(
          105deg,
          transparent 40%,
          rgba(255, 255, 255, 0.1) 50%,
          transparent 60%
        );
        transition: left 0.6s ease;
        pointer-events: none;
        z-index: 2;
        mix-blend-mode: overlay;
      `;
    }

    // 视差层样式
    if (this.parallaxLayer) {
      this.parallaxLayer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        background: radial-gradient(
          circle at var(--parallax-x, 50%) var(--parallax-y, 50%),
          rgba(255, 255, 255, 0.05),
          transparent 50%
        );
        pointer-events: none;
        z-index: 1;
        will-change: transform;
      `;
    }
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    this.element.addEventListener('mouseenter', this.handleMouseEnter.bind(this));
    this.element.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
    this.element.addEventListener('mousemove', this.handleMouseMove.bind(this));
  }

  /**
   * 设置移动端效果
   */
  setupMobileEffects() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this));
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this));
  }

  /**
   * 鼠标进入处理
   */
  handleMouseEnter(e) {
    this.isHovered = true;
    this.updateBounds();

    // 显示光晕
    if (this.glowElement) {
      this.glowElement.style.opacity = '1';
    }

    // 添加悬浮类
    this.element.classList.add('card-hovered');
  }

  /**
   * 鼠标离开处理
   */
  handleMouseLeave() {
    this.isHovered = false;

    // 隐藏光晕
    if (this.glowElement) {
      this.glowElement.style.opacity = '0';
    }

    // 重置光泽位置
    if (this.shineElement) {
      this.shineElement.style.left = '-100%';
    }

    // 重置旋转
    this.rotation = { x: 0, y: 0 };
    this.updateTransform();

    // 移除悬浮类
    this.element.classList.remove('card-hovered');
  }

  /**
   * 鼠标移动处理
   */
  handleMouseMove(e) {
    if (!this.isHovered || this.isMobile) return;

    const rect = this.bounds;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 计算鼠标相对于卡片中心的位置
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const deltaX = (x - centerX) / centerX;
    const deltaY = (y - centerY) / centerY;

    // 计算旋转角度
    this.rotation.x = -deltaY * this.config.maxRotation;
    this.rotation.y = deltaX * this.config.maxRotation;

    // 计算光晕位置
    this.glowPosition.x = (x / rect.width) * 100;
    this.glowPosition.y = (y / rect.height) * 100;

    // 计算视差位置
    if (this.parallaxLayer) {
      this.shinePosition.x = deltaX * 20;
      this.shinePosition.y = deltaY * 20;
    }

    this.updateTransform();
    this.updateEffects();
  }

  /**
   * 触摸开始处理
   */
  handleTouchStart(e) {
    this.isHovered = true;
    this.element.classList.add('card-touched');
    this.updateBounds();

    // 简单的缩放效果
    this.element.style.transform = 'scale(0.98)';
  }

  /**
   * 触摸结束处理
   */
  handleTouchEnd() {
    this.isHovered = false;
    this.element.classList.remove('card-touched');
    this.element.style.transform = 'scale(1)';
  }

  /**
   * 更新变换
   */
  updateTransform() {
    if (this.isMobile) return;

    const transform = `
      perspective(1000px)
      rotateX(${this.rotation.x}deg)
      rotateY(${this.rotation.y}deg)
      scale3d(1.02, 1.02, 1.02)
    `;

    this.element.style.transform = transform;
  }

  /**
   * 更新效果
   */
  updateEffects() {
    // 更新光晕位置
    if (this.glowElement) {
      this.glowElement.style.setProperty('--glow-x', `${this.glowPosition.x}%`);
      this.glowElement.style.setProperty('--glow-y', `${this.glowPosition.y}%`);
    }

    // 触发光泽扫过
    if (this.shineElement && this.isHovered) {
      this.shineElement.style.left = '100%';

      // 重置光泽位置
      clearTimeout(this.shineTimeout);
      this.shineTimeout = setTimeout(() => {
        this.shineElement.style.left = '-100%';
      }, 1000);
    }

    // 更新视差层
    if (this.parallaxLayer) {
      this.parallaxLayer.style.transform = `
        translateX(${this.shinePosition.x}px)
        translateY(${this.shinePosition.y}px)
      `;
    }
  }

  /**
   * 更新边界
   */
  updateBounds() {
    this.bounds = this.element.getBoundingClientRect();
  }

  /**
   * 创建波纹效果
   */
  createRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.className = 'card-ripple';

    const rect = this.element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const rippleX = x - rect.left - size / 2;
    const rippleY = y - rect.top - size / 2;

    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(108, 99, 255, 0.3), transparent);
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
      z-index: 10;
      left: ${rippleX}px;
      top: ${rippleY}px;
      width: ${size}px;
      height: ${size}px;
    `;

    // 添加波纹动画样式
    if (!document.querySelector('#ripple-styles')) {
      const style = document.createElement('style');
      style.id = 'ripple-styles';
      style.textContent = `
        @keyframes ripple {
          to {
            transform: scale(1);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    this.element.appendChild(ripple);

    // 自动移除波纹
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 600);
  }

  /**
   * 更新卡片状态
   */
  update(mousePos) {
    if (!this.isHovered || this.isMobile) return;

    this.updateBounds();

    // 计算鼠标相对于卡片的位置
    const rect = this.bounds;
    if (
      mousePos.x >= rect.left &&
      mousePos.x <= rect.right &&
      mousePos.y >= rect.top &&
      mousePos.y <= rect.bottom
    ) {
      const x = mousePos.x - rect.left;
      const y = mousePos.y - rect.top;

      // 模拟鼠标移动事件
      this.handleMouseMove({
        clientX: mousePos.x,
        clientY: mousePos.y
      });
    }
  }

  /**
   * 销毁卡片
   */
  destroy() {
    // 移除事件监听器
    this.element.removeEventListener('mouseenter', this.handleMouseEnter);
    this.element.removeEventListener('mouseleave', this.handleMouseLeave);
    this.element.removeEventListener('mousemove', this.handleMouseMove);
    this.element.removeEventListener('touchstart', this.handleTouchStart);
    this.element.removeEventListener('touchend', this.handleTouchEnd);

    // 移除效果元素
    if (this.glowElement && this.glowElement.parentNode) {
      this.glowElement.parentNode.removeChild(this.glowElement);
    }
    if (this.shineElement && this.shineElement.parentNode) {
      this.shineElement.parentNode.removeChild(this.shineElement);
    }
    if (this.parallaxLayer && this.parallaxLayer.parentNode) {
      this.parallaxLayer.parentNode.removeChild(this.parallaxLayer);
    }

    // 清除样式
    this.element.classList.remove('card-hovered', 'card-touched');
    this.element.style.transform = '';
    this.element.style.cssText = this.element.style.cssText.replace(/transform-style:[^;]*;?/g, '');
    this.element.style.cssText = this.element.style.cssText.replace(/will-change:[^;]*;?/g, '');

    clearTimeout(this.shineTimeout);
  }
}

// 检查用户是否偏好减少动画
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 初始化卡片效果系统
if (!prefersReducedMotion.matches) {
  document.addEventListener('DOMContentLoaded', () => {
    const cardEffects = new CardEffects();

    // 动画循环更新
    function updateCards() {
      cardEffects.update();
      requestAnimationFrame(updateCards);
    }
    requestAnimationFrame(updateCards);

    // 暴露到全局
    window.cardEffects = cardEffects;
  });
} else {
  console.log('用户偏好减少动画，卡片效果系统已禁用');
}