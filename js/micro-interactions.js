/**
 * 微交互动画系统
 * 为页面元素添加精细的交互效果和动画
 */

class MicroInteractions {
  constructor() {
    this.config = {
      enableScrollAnimations: true,    // 启用滚动动画
      enableHoverEffects: true,        // 启用悬浮效果
      enableClickEffects: true,        // 启用点击效果
      enableFormEffects: true,         // 启用表单效果
      enableLoadingAnimations: true,   // 启用加载动画
      animationDuration: 300,          // 动画持续时间
      staggerDelay: 100,               // 交错延迟
      mobileBreakpoint: 768,           // 移动端断点
      reducedMotion: false             // 减少动画模式
    };

    this.observers = [];
    this.animatedElements = new Set();
    this.isMobile = false;

    this.init();
  }

  init() {
    this.detectDevice();
    this.checkMotionPreferences();
    this.initScrollAnimations();
    this.initHoverEffects();
    this.initClickEffects();
    this.initFormEffects();
    this.initLoadingAnimations();
    this.initCounterAnimations();
    this.initTextRevealAnimations();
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

    if (this.config.reducedMotion) {
      // 减少动画时禁用所有动画
      this.config.enableScrollAnimations = false;
      this.config.enableHoverEffects = false;
      this.config.enableClickEffects = false;
    }
  }

  /**
   * 初始化滚动动画
   */
  initScrollAnimations() {
    if (!this.config.enableScrollAnimations || this.config.reducedMotion) return;

    // 创建交叉观察器
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: [0.1, 0.3, 0.6]
    };

    this.scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animateElement(entry.target, entry.intersectionRatio);
        }
      });
    }, observerOptions);

    // 观察需要动画的元素
    this.observeScrollElements();
  }

  /**
   * 观察滚动动画元素
   */
  observeScrollElements() {
    const animatedSelectors = [
      '.fade-in',
      '.slide-in-left',
      '.slide-in-right',
      '.slide-in-up',
      '.slide-in-down',
      '.scale-in',
      '.rotate-in',
      '.post-card',
      '.featured-post',
      '.stat-item',
      '.about-text',
      '.about-image'
    ];

    animatedSelectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        if (!this.animatedElements.has(element)) {
          // 设置初始状态
          this.setInitialAnimationState(element);
          this.scrollObserver.observe(element);
          this.animatedElements.add(element);
        }
      });
    });
  }

  /**
   * 设置初始动画状态
   */
  setInitialAnimationState(element) {
    const animations = {
      '.fade-in': { opacity: 0, transform: 'translateY(30px)' },
      '.slide-in-left': { opacity: 0, transform: 'translateX(-50px)' },
      '.slide-in-right': { opacity: 0, transform: 'translateX(50px)' },
      '.slide-in-up': { opacity: 0, transform: 'translateY(50px)' },
      '.slide-in-down': { opacity: 0, transform: 'translateY(-50px)' },
      '.scale-in': { opacity: 0, transform: 'scale(0.8)' },
      '.rotate-in': { opacity: 0, transform: 'rotate(-10deg) scale(0.9)' },
      '.post-card': { opacity: 0, transform: 'translateY(30px) scale(0.95)' },
      '.featured-post': { opacity: 0, transform: 'translateY(40px)' },
      '.stat-item': { opacity: 0, transform: 'translateY(20px)' },
      '.about-text': { opacity: 0, transform: 'translateX(-30px)' },
      '.about-image': { opacity: 0, transform: 'translateX(30px)' }
    };

    for (const [selector, styles] of Object.entries(animations)) {
      if (element.matches(selector)) {
        Object.assign(element.style, {
          transition: `all ${this.config.animationDuration}ms cubic-bezier(0.175, 0.885, 0.32, 1.275)`,
          ...styles
        });
        break;
      }
    }
  }

  /**
   * 动画元素
   */
  animateElement(element, ratio) {
    if (this.animatedElements.has(element)) return;

    element.style.opacity = '1';
    element.style.transform = 'translateY(0) translateX(0) scale(1) rotate(0deg)';
    this.animatedElements.add(element);

    // 添加交错动画延迟
    if (element.parentElement) {
      const siblings = Array.from(element.parentElement.children);
      const index = siblings.indexOf(element);
      if (index > 0) {
        element.style.transitionDelay = `${index * 50}ms`;
      }
    }
  }

  /**
   * 初始化悬浮效果
   */
  initHoverEffects() {
    if (!this.config.enableHoverEffects || this.isMobile) return;

    // 按钮悬浮效果
    this.initButtonHoverEffects();

    // 链接悬浮效果
    this.initLinkHoverEffects();

    // 图片悬浮效果
    this.initImageHoverEffects();

    // 卡片磁性效果
    this.initCardMagneticEffect();
  }

  /**
   * 初始化按钮悬浮效果
   */
  initButtonHoverEffects() {
    document.querySelectorAll('.cta-button, .read-more, button').forEach(button => {
      button.addEventListener('mouseenter', (e) => {
        this.addHoverRipple(e.target, e);
      });

      button.addEventListener('mousemove', (e) => {
        this.updateButtonMagneticEffect(e.target, e);
      });
    });
  }

  /**
   * 添加悬浮波纹
   */
  addHoverRipple(button, event) {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const ripple = document.createElement('span');
    ripple.className = 'hover-ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      transform: translate(-50%, -50%);
      pointer-events: none;
      animation: hoverRipple 0.6s ease-out;
    `;

    // 设置波纹大小和位置
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    // 确保按钮有相对定位
    if (getComputedStyle(button).position === 'static') {
      button.style.position = 'relative';
    }

    button.appendChild(ripple);

    // 自动移除波纹
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 600);
  }

  /**
   * 更新按钮磁性效果
   */
  updateButtonMagneticEffect(button, event) {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;

    const distance = Math.sqrt(x * x + y * y);
    const maxDistance = Math.min(rect.width, rect.height) / 2;

    if (distance < maxDistance) {
      const strength = 1 - (distance / maxDistance);
      const moveX = x * strength * 0.2;
      const moveY = y * strength * 0.2;

      button.style.transform = `translate(${moveX}px, ${moveY}px) scale(1.02)`;
    }
  }

  /**
   * 初始化链接悬浮效果
   */
  initLinkHoverEffects() {
    document.querySelectorAll('a:not(.cta-button):not(.read-more)').forEach(link => {
      link.addEventListener('mouseenter', () => {
        link.style.transition = 'color 0.3s ease';
      });

      link.addEventListener('mousemove', (e) => {
        const rect = link.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // 创建字母波动效果
        this.createLetterWave(link, x, y);
      });
    });
  }

  /**
   * 创建字母波动效果
   */
  createLetterWave(element, mouseX, mouseY) {
    const text = element.textContent;
    const chars = text.split('');

    // 如果已经创建过，就不再创建
    if (element.dataset.waveEffect === 'true') return;

    element.dataset.waveEffect = 'true';
    element.innerHTML = chars.map((char, index) =>
      `<span style="display: inline-block; transition: transform 0.3s ease">${char === ' ' ? '&nbsp;' : char}</span>`
    ).join('');

    const spans = element.querySelectorAll('span');
    spans.forEach((span, index) => {
      const rect = span.getBoundingClientRect();
      const distance = Math.abs(mouseX - rect.left);

      if (distance < 50) {
        setTimeout(() => {
          span.style.transform = 'translateY(-3px)';
          setTimeout(() => {
            span.style.transform = 'translateY(0)';
          }, 200);
        }, index * 20);
      }
    });

    // 恢复原始文本
    setTimeout(() => {
      element.textContent = text;
      element.dataset.waveEffect = 'false';
    }, 500);
  }

  /**
   * 初始化图片悬浮效果
   */
  initImageHoverEffects() {
    document.querySelectorAll('img').forEach(img => {
      img.addEventListener('mouseenter', () => {
        img.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        img.style.transform = 'scale(1.05)';
      });

      img.addEventListener('mouseleave', () => {
        img.style.transform = 'scale(1)';
      });
    });
  }

  /**
   * 初始化卡片磁性效果
   */
  initCardMagneticEffect() {
    document.querySelectorAll('.post-card, .featured-post').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
      });
    });
  }

  /**
   * 初始化点击效果
   */
  initClickEffects() {
    if (!this.config.enableClickEffects) return;

    document.addEventListener('click', (e) => {
      this.createClickRipple(e.clientX, e.clientY);
    });

    // 为特定元素添加点击反馈
    document.querySelectorAll('button, .cta-button, .read-more, a').forEach(element => {
      element.addEventListener('click', (e) => {
        this.addElementClickFeedback(element);
      });
    });
  }

  /**
   * 创建点击波纹
   */
  createClickRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(108, 99, 255, 0.4), transparent);
      transform: translate(-50%, -50%);
      pointer-events: none;
      animation: clickRipple 0.8s ease-out;
      z-index: 9999;
    `;

    // 添加动画样式
    if (!document.querySelector('#click-ripple-styles')) {
      const style = document.createElement('style');
      style.id = 'click-ripple-styles';
      style.textContent = `
        @keyframes clickRipple {
          to {
            width: 100px;
            height: 100px;
            opacity: 0;
          }
        }
        @keyframes hoverRipple {
          to {
            width: 200px;
            height: 200px;
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(ripple);

    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 800);
  }

  /**
   * 添加元素点击反馈
   */
  addElementClickFeedback(element) {
    element.style.transform = 'scale(0.95)';
    element.style.transition = 'transform 0.1s ease';

    setTimeout(() => {
      element.style.transform = 'scale(1)';
    }, 100);
  }

  /**
   * 初始化表单效果
   */
  initFormEffects() {
    if (!this.config.enableFormEffects) return;

    document.querySelectorAll('input, textarea, select').forEach(field => {
      // 悬浮效果
      field.addEventListener('focus', () => {
        field.parentElement.classList.add('field-focused');
      });

      field.addEventListener('blur', () => {
        field.parentElement.classList.remove('field-focused');
      });

      // 输入动画
      field.addEventListener('input', () => {
        if (field.value) {
          field.parentElement.classList.add('field-has-value');
        } else {
          field.parentElement.classList.remove('field-has-value');
        }
      });
    });
  }

  /**
   * 初始化加载动画
   */
  initLoadingAnimations() {
    if (!this.config.enableLoadingAnimations) return;

    // 页面加载动画
    this.createPageLoader();

    // 图片加载动画
    this.initImageLoadingAnimations();
  }

  /**
   * 创建页面加载器
   */
  createPageLoader() {
    const loader = document.createElement('div');
    loader.id = 'page-loader';
    loader.innerHTML = `
      <div class="morphing-loader"></div>
    `;
    loader.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      transition: opacity 0.5s ease;
    `;

    document.body.appendChild(loader);

    // 页面加载完成后隐藏
    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
          if (loader.parentNode) {
            loader.parentNode.removeChild(loader);
          }
        }, 500);
      }, 1000);
    });
  }

  /**
   * 初始化图片加载动画
   */
  initImageLoadingAnimations() {
    const images = document.querySelectorAll('img');

    images.forEach(img => {
      // 设置加载状态
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';

      if (img.complete) {
        img.style.opacity = '1';
      } else {
        img.addEventListener('load', () => {
          img.style.opacity = '1';
        });
      }
    });
  }

  /**
   * 初始化计数器动画
   */
  initCounterAnimations() {
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(counter => {
      const target = parseInt(counter.textContent.replace(/[^0-9]/g, ''));
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && current === 0) {
            const updateCounter = () => {
              current += step;
              if (current < target) {
                counter.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(updateCounter);
              } else {
                counter.textContent = target.toLocaleString();
              }
            };
            updateCounter();
            observer.unobserve(counter);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(counter);
    });
  }

  /**
   * 初始化文字显示动画
   */
  initTextRevealAnimations() {
    const revealElements = document.querySelectorAll('.text-reveal');

    revealElements.forEach(element => {
      const text = element.textContent;
      element.innerHTML = '';

      text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.cssText = `
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transition-delay: ${index * 50}ms;
        `;
        element.appendChild(span);
      });

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            element.querySelectorAll('span').forEach(span => {
              span.style.opacity = '1';
              span.style.transform = 'translateY(0)';
            });
            observer.unobserve(element);
          }
        });
      }, { threshold: 0.1 });

      observer.observe(element);
    });
  }

  /**
   * 重新初始化（用于动态内容）
   */
  reinit() {
    this.detectDevice();
    this.observeScrollElements();
    this.initCounterAnimations();
    this.initTextRevealAnimations();
  }

  /**
   * 销毁微交互系统
   */
  destroy() {
    // 停止所有观察器
    this.observers.forEach(observer => observer.disconnect());

    // 清除事件监听器
    document.removeEventListener('click', this.createClickRipple);

    // 清除动画元素集合
    this.animatedElements.clear();
  }
}

// 初始化微交互动画系统
document.addEventListener('DOMContentLoaded', () => {
  const microInteractions = new MicroInteractions();

  // 暴露到全局
  window.microInteractions = microInteractions;

  // 为AJAX加载的内容重新初始化
  window.addEventListener('contentLoaded', () => {
    microInteractions.reinit();
  });
});