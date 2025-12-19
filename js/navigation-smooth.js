/**
 * 智能导航高亮和平滑滚动系统
 * 实现导航项自动高亮和平滑移动的指示器
 */

class SmartNavigation {
  constructor() {
    this.config = {
      navSelector: '#navLinks',
      sectionSelector: 'section[id]',
      activeClass: 'active',
      indicatorClass: 'nav-indicator',
      offset: 80,           // 滚动偏移量
      threshold: 0.3,       // 观察器阈值
      smoothDuration: 800,  // 平滑滚动持续时间
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', // 缓动函数
      mobileBreakpoint: 768 // 移动端断点
    };

    this.navLinks = null;
    this.sections = null;
    this.indicator = null;
    this.currentSection = null;
    this.isScrolling = false;
    this.resizeTimer = null;

    this.init();
  }

  init() {
    this.cacheElements();
    this.createIndicator();
    this.bindEvents();
    this.initIntersectionObserver();
    this.updateIndicatorPosition();
  }

  /**
   * 缓存DOM元素
   */
  cacheElements() {
    this.nav = document.querySelector(this.config.navSelector);
    if (!this.nav) return;

    this.navLinks = this.nav.querySelectorAll('a[href^="#"]');
    this.sections = document.querySelectorAll(this.config.sectionSelector);
  }

  /**
   * 创建导航指示器
   */
  createIndicator() {
    if (!this.nav) return;

    this.indicator = document.createElement('div');
    this.indicator.className = this.config.indicatorClass;
    this.indicator.style.cssText = `
      position: absolute;
      bottom: -5px;
      height: 3px;
      background: linear-gradient(90deg, #6C63FF, #FF6584);
      border-radius: 2px;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      transform: scaleX(0);
      transform-origin: left;
      z-index: 1;
      pointer-events: none;
    `;

    // 确保导航元素有相对定位
    if (getComputedStyle(this.nav).position === 'static') {
      this.nav.style.position = 'relative';
    }

    this.nav.appendChild(this.indicator);

    // 创建悬浮提示
    this.createTooltips();
  }

  /**
   * 创建导航项悬浮提示（暂时禁用以避免重复）
   */
  createTooltips() {
    // 暂时禁用工具提示以避免重复显示问题
    // 如果需要工具提示，可以在CSS中通过title属性实现
    return;

    /*
    this.navLinks.forEach(link => {
      // 检查是否已经有tooltip，避免重复创建
      if (link.querySelector('.nav-tooltip')) return;

      const text = link.textContent.trim();
      const tooltip = document.createElement('div');
      tooltip.className = 'nav-tooltip';
      tooltip.textContent = text;
      tooltip.style.cssText = `
        position: absolute;
        bottom: -35px;
        left: 50%;
        transform: translateX(-50%) translateY(10px);
        background: rgba(42, 45, 67, 0.9);
        color: white;
        padding: 5px 12px;
        border-radius: 20px;
        font-size: 12px;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        z-index: 1000;
      `;

      link.style.position = 'relative';
      link.appendChild(tooltip);

      // 悬浮效果
      link.addEventListener('mouseenter', () => {
        if (window.innerWidth <= this.config.mobileBreakpoint) return;
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translateX(-50%) translateY(0)';
      });

      link.addEventListener('mouseleave', () => {
        if (window.innerWidth <= this.config.mobileBreakpoint) return;
        tooltip.style.opacity = '0';
        tooltip.style.transform = 'translateX(-50%) translateY(10px)';
      });
    });
    */
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    if (!this.nav) return;

    // 导航链接点击事件
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleNavClick(link);
      });
    });

    // 导航项悬浮效果
    this.navLinks.forEach(link => {
      link.addEventListener('mouseenter', () => {
        if (!link.classList.contains(this.config.activeClass) &&
            window.innerWidth > this.config.mobileBreakpoint) {
          this.updateIndicatorForLink(link, true);
        }
      });

      link.addEventListener('mouseleave', () => {
        if (!link.classList.contains(this.config.activeClass) &&
            window.innerWidth > this.config.mobileBreakpoint) {
          this.updateIndicatorPosition();
        }
      });
    });

    // 滚动事件节流
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        this.handleScroll();
      }, 50);
    }, { passive: true });

    // 窗口大小改变
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.updateIndicatorPosition();
      }, 250);
    }, { passive: true });
  }

  /**
   * 初始化交叉观察器
   */
  initIntersectionObserver() {
    const observerOptions = {
      root: null,
      rootMargin: `-${this.config.offset}px 0px -${window.innerHeight - this.config.offset}px 0px`,
      threshold: this.config.threshold
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.isScrolling) {
          this.setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    // 观察所有section
    this.sections.forEach(section => {
      this.observer.observe(section);
    });
  }

  /**
   * 处理导航点击
   */
  handleNavClick(link) {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;

    // 设置滚动状态
    this.isScrolling = true;

    // 立即更新导航高亮
    const sectionId = targetId.replace('#', '');
    this.setActiveSection(sectionId);

    // 执行平滑滚动
    this.smoothScrollTo(targetSection);

    // 关闭移动端菜单
    this.closeMobileMenu();

    // 重置滚动状态
    setTimeout(() => {
      this.isScrolling = false;
    }, this.config.smoothDuration);
  }

  /**
   * 平滑滚动到目标元素
   */
  smoothScrollTo(target) {
    const targetPosition = target.offsetTop - this.config.offset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = this.config.smoothDuration;

    let startTime = null;

    const easeScroll = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easeProgress = this.easeInOutCubic(progress);

      window.scrollTo(0, startPosition + distance * easeProgress);

      if (timeElapsed < duration) {
        requestAnimationFrame(easeScroll);
      }
    };

    requestAnimationFrame(easeScroll);
  }

  /**
   * 缓动函数
   */
  easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * 设置当前活跃section
   */
  setActiveSection(sectionId) {
    if (this.currentSection === sectionId) return;

    this.currentSection = sectionId;

    // 移除所有活跃状态
    this.navLinks.forEach(link => {
      link.classList.remove(this.config.activeClass);
      link.style.color = '';
    });

    // 添加当前活跃状态
    const activeLink = this.nav.querySelector(`a[href="#${sectionId}"]`);
    if (activeLink) {
      activeLink.classList.add(this.config.activeClass);
      activeLink.style.color = '#6C63FF';

      // 更新指示器位置
      this.updateIndicatorPosition();

      // 触发自定义事件
      this.dispatchSectionChange(sectionId);
    }
  }

  /**
   * 更新指示器位置
   */
  updateIndicatorPosition() {
    if (!this.indicator || !this.nav) return;

    const activeLink = this.nav.querySelector(`.${this.config.activeClass}`);
    if (activeLink && window.innerWidth > this.config.mobileBreakpoint) {
      this.updateIndicatorForLink(activeLink, false);
    } else {
      // 隐藏指示器
      this.indicator.style.transform = 'scaleX(0)';
    }
  }

  /**
   * 为指定链接更新指示器
   */
  updateIndicatorForLink(link, isTemporary) {
    if (!this.indicator) return;

    const linkRect = link.getBoundingClientRect();
    const navRect = this.nav.getBoundingClientRect();

    const left = linkRect.left - navRect.left;
    const width = linkRect.width;

    this.indicator.style.left = `${left}px`;
    this.indicator.style.width = `${width}px`;
    this.indicator.style.transform = 'scaleX(1)';

    if (isTemporary) {
      this.indicator.style.opacity = '0.5';
      this.indicator.style.height = '2px';
    } else {
      this.indicator.style.opacity = '1';
      this.indicator.style.height = '3px';
    }
  }

  /**
   * 处理滚动事件
   */
  handleScroll() {
    if (this.isScrolling) return;

    const scrollPosition = window.pageYOffset + this.config.offset;
    let currentSection = null;

    // 找到当前最接近顶部的section
    for (let section of this.sections) {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPosition >= sectionTop &&
          scrollPosition < sectionTop + sectionHeight) {
        currentSection = section.id;
        break;
      }
    }

    if (currentSection && currentSection !== this.currentSection) {
      this.setActiveSection(currentSection);
    }

    // 导航栏滚动效果
    this.updateNavbarOnScroll();
  }

  /**
   * 更新导航栏滚动效果
   */
  updateNavbarOnScroll() {
    const header = document.getElementById('header');
    if (!header) return;

    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  /**
   * 关闭移动端菜单
   */
  closeMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    const menuToggle = document.getElementById('menuToggle');

    if (navLinks && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
    }

    if (menuToggle) {
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    }
  }

  /**
   * 触发section变化事件
   */
  dispatchSectionChange(sectionId) {
    const event = new CustomEvent('sectionChange', {
      detail: { sectionId, section: document.getElementById(sectionId) }
    });
    document.dispatchEvent(event);
  }

  /**
   * 获取当前活跃的section
   */
  getCurrentSection() {
    return this.currentSection;
  }

  /**
   * 手动设置活跃section
   */
  setActiveSectionManually(sectionId) {
    this.setActiveSection(sectionId);
  }

  /**
   * 监听section变化
   */
  onSectionChange(callback) {
    document.addEventListener('sectionChange', callback);
  }

  /**
   * 移除section变化监听
   */
  offSectionChange(callback) {
    document.removeEventListener('sectionChange', callback);
  }

  /**
   * 销毁导航系统
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }

    if (this.indicator && this.indicator.parentNode) {
      this.indicator.parentNode.removeChild(this.indicator);
    }

    // 移除事件监听器
    this.navLinks?.forEach(link => {
      const tooltip = link.querySelector('.nav-tooltip');
      if (tooltip) {
        link.removeChild(tooltip);
      }
    });

    clearTimeout(this.resizeTimer);
  }
}

// 初始化智能导航系统
document.addEventListener('DOMContentLoaded', () => {
  const smartNavigation = new SmartNavigation();

  // 暴露到全局
  window.smartNavigation = smartNavigation;
});

// 支持模块化导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SmartNavigation;
}