// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function () {
  console.log('🚀 动态高级博客正在初始化...');

  // 基础功能初始化
  initBasicFeatures();

  // 集成高级动画系统
  initAdvancedAnimations();

  // 性能监控
  initPerformanceMonitoring();

  console.log('✨ 所有系统初始化完成！');
});

/**
 * 初始化基础功能
 */
function initBasicFeatures() {
  // 设置当前年份
  setCurrentYear();

  // 初始化移动端菜单
  initMobileMenu();

  // 初始化表单验证（如果有的话）
  initFormValidation();

  // 初始化主题切换
  initThemeToggle();
}

/**
 * 初始化高级动画系统
 */
function initAdvancedAnimations() {
  // 这里主要是由各个独立的JS模块自动初始化
  // 我们只需要确保它们都正确加载了

  // 检查关键系统是否加载成功
  const systems = [
    { name: '粒子系统', obj: window.particleBackground },
    { name: '鼠标特效', obj: window.mouseEffects },
    { name: '智能导航', obj: window.smartNavigation },
    { name: '卡片效果', obj: window.cardEffects },
    { name: '面板娘', obj: window.live2dWidget },
    { name: '微交互', obj: window.microInteractions }
  ];

  systems.forEach(system => {
    if (system.obj) {
      console.log(`✅ ${system.name} 已加载`);
    } else {
      console.log(`⚠️ ${system.name} 未加载`);
    }
  });
}

/**
 * 设置当前年份
 */
function setCurrentYear() {
  const currentYearElement = document.getElementById('currentYear');
  if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
  }
}

/**
 * 初始化移动端菜单
 */
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener('click', function () {
    navLinks.classList.toggle('active');
    const icon = menuToggle.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-times');
    }

    // 添加震动效果到面板娘
    if (window.live2dWidget) {
      const waifu = document.getElementById('waifu');
      if (waifu) {
        waifu.classList.add('shake');
        setTimeout(() => {
          waifu.classList.remove('shake');
        }, 500);
      }
    }
  });

  // 点击菜单项后关闭移动端菜单
  navLinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('active');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    }
  });
}

/**
 * 初始化表单验证
 */
function initFormValidation() {
  const forms = document.querySelectorAll('form');

  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const emailField = form.querySelector('input[type="email"]');

      if (emailField && !validateEmail(emailField.value)) {
        e.preventDefault();
        showNotification('请输入有效的邮箱地址', 'error');

        // 让面板娘提示
        if (window.live2dWidget) {
          window.showWaifuTip('邮箱格式不正确哦～请检查一下');
        }
      }
    });
  });
}

/**
 * 邮箱验证
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * 显示通知
 */
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#ff4444' : '#4CAF50'};
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
    max-width: 300px;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

/**
 * 初始化主题切换
 */
function initThemeToggle() {
  // 检查本地存储的主题偏好
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  // 创建主题切换按钮
  const themeToggle = document.createElement('button');
  themeToggle.className = 'theme-toggle';
  themeToggle.innerHTML = savedTheme === 'dark' ? '🌙' : '☀️';
  themeToggle.title = '切换主题';
  themeToggle.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.9);
    color: #333;
    font-size: 24px;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transition: all 0.3s ease;
    z-index: 1000;
    backdrop-filter: blur(10px);
  `;

  document.body.appendChild(themeToggle);

  themeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    this.innerHTML = newTheme === 'dark' ? '🌙' : '☀️';

    // 面板娘回应
    if (window.live2dWidget) {
      const message = newTheme === 'dark' ? '夜深了，暗色模式对眼睛更好哦～' : '白天啦，亮色模式更有精神！';
      window.showWaifuTip(message);
    }

    // 添加切换动画
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
  });

  // 悬浮效果
  themeToggle.addEventListener('mouseenter', function() {
    this.style.transform = 'scale(1.1)';
    this.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
  });

  themeToggle.addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)';
    this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
  });
}

/**
 * 性能监控
 */
function initPerformanceMonitoring() {
  // FPS监控
  let fps = 0;
  let lastTime = performance.now();
  let frameCount = 0;

  function calculateFPS() {
    frameCount++;
    const currentTime = performance.now();

    if (currentTime >= lastTime + 1000) {
      fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
      frameCount = 0;
      lastTime = currentTime;

      // 如果FPS过低，调整动画质量
      if (fps < 30 && window.particleBackground) {
        window.particleBackground.updateConfig({
          particleCount: Math.floor(window.particleBackground.config.particleCount * 0.7)
        });
      }
    }

    requestAnimationFrame(calculateFPS);
  }

  calculateFPS();

  // 内存使用监控
  if ('memory' in performance) {
    setInterval(() => {
      const memoryInfo = performance.memory;
      const usedMemory = Math.round(memoryInfo.usedJSHeapSize / 1048576);
      const totalMemory = Math.round(memoryInfo.totalJSHeapSize / 1048576);

      if (usedMemory > totalMemory * 0.8) {
        console.warn(`内存使用率较高: ${usedMemory}MB / ${totalMemory}MB`);

        // 可以在这里添加清理逻辑
        if (window.particleBackground) {
          window.particleBackground.updateConfig({
            particleCount: Math.max(20, window.particleBackground.config.particleCount - 10)
          });
        }
      }
    }, 10000);
  }
}

/**
 * 全局快捷键
 */
document.addEventListener('keydown', function(e) {
  // Ctrl/Cmd + K 打开搜索（如果有的话）
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    console.log('搜索功能尚未实现');
  }

  // Ctrl/Cmd + D 切换面板娘
  if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
    e.preventDefault();
    if (window.live2dWidget) {
      window.toggleWaifu();
    }
  }

  // ESC 键关闭所有弹窗
  if (e.key === 'Escape') {
    const notifications = document.querySelectorAll('.notification');
    notifications.forEach(notification => {
      notification.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    });
  }
});

/**
 * 添加全局CSS动画
 */
const globalStyles = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  /* 暗色主题样式 */
  [data-theme="dark"] {
    --dark-color: #f9f9ff;
    --light-color: #2A2D43;
    --gray-color: #a8b2d1;
    --primary-color: #818CF8;
    --secondary-color: #6366F1;
    --accent-color: #F472B6;
  }

  [data-theme="dark"] body {
    background-color: #1a1b26;
    color: var(--dark-color);
  }

  [data-theme="dark"] header {
    background-color: rgba(26, 27, 38, 0.95);
  }

  [data-theme="dark"] .post-card,
  [data-theme="dark"] .featured-post {
    background-color: #24283b;
    color: var(--dark-color);
  }

  [data-theme="dark"] footer {
    background-color: #1a1b26;
  }
`;

// 添加全局样式
const styleSheet = document.createElement('style');
styleSheet.textContent = globalStyles;
document.head.appendChild(styleSheet);

// 导出常用函数供其他模块使用
window.blogUtils = {
  showNotification,
  validateEmail,
  setCurrentYear
};

/**
 * 设置当前年份
 */
function setCurrentYear() {
  const currentYearElement = document.getElementById('currentYear');
  if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
  }
}

/**
 * 导航栏滚动效果
 */
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/**
 * 移动端菜单切换
 */
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener('click', function () {
    navLinks.classList.toggle('active');
    const icon = menuToggle.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-times');
    }
  });
}

/**
 * 平滑滚动到锚点
 */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();

      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        // 关闭移动端菜单
        closeMobileMenu();

        // 滚动到目标位置
        scrollToElement(targetElement);
      }
    });
  });
}

/**
 * 关闭移动端菜单
 */
function closeMobileMenu() {
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');

  if (navLinks) {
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
 * 滚动到指定元素
 */
function scrollToElement(element) {
  const headerOffset = 80;
  const elementPosition = element.offsetTop;
  const offsetPosition = elementPosition - headerOffset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/**
 * 初始化数字动画
 */
function initCounterAnimation() {
  const aboutSection = document.querySelector('.about-section');
  if (!aboutSection) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.5
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // 触发数字动画
        animateCounter('postCount', 156);
        animateCounter('readerCount', 12500);
        animateCounter('yearCount', 3);

        // 停止观察
        observer.unobserve(aboutSection);
      }
    });
  }, observerOptions);

  observer.observe(aboutSection);
}

/**
 * 数字动画函数
 */
function animateCounter(elementId, finalValue, duration = 2000) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const startValue = 0;
  const increment = finalValue / (duration / 16); // 假设60fps
  let currentValue = startValue;

  const timer = setInterval(() => {
    currentValue += increment;
    if (currentValue >= finalValue) {
      currentValue = finalValue;
      clearInterval(timer);
    }
    element.textContent = Math.floor(currentValue);
  }, 16);
}

/**
 * 初始化卡片淡入动画
 */
function initFadeInAnimation() {
  const fadeElements = document.querySelectorAll('.fade-in');

  if (fadeElements.length === 0) return;

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        fadeObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.2
  });

  // 设置所有fade-in元素初始状态为暂停
  fadeElements.forEach(element => {
    element.style.animationPlayState = 'paused';
    fadeObserver.observe(element);
  });
}

/**
 * 初始化交互效果
 */
function initInteractionEffects() {
  // 形状点击效果
  initShapeClickEffect();

  // 文章卡片点击效果
  initPostCardClickEffect();
}

/**
 * 形状点击效果
 */
function initShapeClickEffect() {
  const shapes = document.querySelectorAll('.shape');

  shapes.forEach(shape => {
    shape.addEventListener('click', function () {
      this.style.backgroundColor = getRandomColor();
    });
  });
}

/**
 * 获取随机颜色
 */
function getRandomColor() {
  const colors = ['#6C63FF', '#FF6584', '#36D1DC', '#FFD166', '#06D6A0'];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * 文章卡片点击效果
 */
function initPostCardClickEffect() {
  const postCards = document.querySelectorAll('.post-card');

  postCards.forEach(card => {
    card.addEventListener('click', function (e) {
      // 检查点击是否在阅读更多链接上
      if (isReadMoreLink(e.target)) return;

      // 添加缩放效果
      this.style.transform = 'translateY(-15px) scale(1.02)';

      setTimeout(() => {
        this.style.transform = 'translateY(-15px)';
      }, 300);
    });
  });
}

/**
 * 检查点击目标是否为阅读更多链接
 */
function isReadMoreLink(target) {
  return target.classList.contains('read-more') ||
         target.closest('.read-more');
}