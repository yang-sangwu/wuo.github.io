/**
 * 鼠标特效系统
 * 高级自定义鼠标样式和点击粒子爆炸效果
 */

class MouseEffects {
  constructor() {
    this.config = {
      cursorSize: 20,           // 自定义光标大小
      trailLength: 8,           // 光标拖尾长度
      particleCount: 30,        // 点击爆炸粒子数量
      explosionColors: [        // 爆炸粒子颜色
        '#6C63FF', '#FF6584', '#36D1DC',
        '#FFD166', '#06D6A0', '#F72585',
        '#4361EE', '#7209B7', '#F72585'
      ],
      magnetRadius: 50,         // 磁铁效果半径
      magnetStrength: 0.15,     // 磁铁强度
      cursorTypes: {            // 不同状态的光标样式
        default: 'default',
        link: 'pointer',
        button: 'pointer',
        text: 'text'
      }
    };

    this.cursor = null;
    this.trail = [];
    this.particles = [];
    this.mousePos = { x: 0, y: 0 };
    this.lastMousePos = { x: 0, y: 0 };
    this.isMouseMoving = false;
    this.currentCursor = this.config.cursorTypes.default;

    this.init();
  }

  init() {
    this.createCustomCursor();
    this.createCanvas();
    this.bindEvents();
    this.animate();
  }

  /**
   * 创建自定义光标
   */
  createCustomCursor() {
    this.cursor = document.createElement('div');
    this.cursor.className = 'custom-cursor';
    this.cursor.style.cssText = `
      position: fixed;
      width: ${this.config.cursorSize}px;
      height: ${this.config.cursorSize}px;
      border: 2px solid #6C63FF;
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      transition: transform 0.1s ease-out, border-color 0.3s ease;
      mix-blend-mode: difference;
      transform: translate(-50%, -50%);
    `;

    // 创建内部光点
    const inner = document.createElement('div');
    inner.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      width: 4px;
      height: 4px;
      background: #FF6584;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      transition: transform 0.2s ease;
    `;
    this.cursor.appendChild(inner);
    this.cursorInner = inner;

    document.body.appendChild(this.cursor);

    // 隐藏默认光标
    document.body.style.cursor = 'none';
  }

  /**
   * 创建粒子画布
   */
  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'mouse-effects-canvas';
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 9999;
    `;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 鼠标移动
    document.addEventListener('mousemove', (e) => {
      this.mousePos.x = e.clientX;
      this.mousePos.y = e.clientY;
      this.updateCursorPosition(e.clientX, e.clientY);
      this.isMouseMoving = true;

      // 添加轨迹点
      this.addTrailPoint(e.clientX, e.clientY);

      // 清除移动计时器
      clearTimeout(this.mouseStopTimer);
      this.mouseStopTimer = setTimeout(() => {
        this.isMouseMoving = false;
      }, 100);
    }, { passive: true });

    // 鼠标点击
    document.addEventListener('click', (e) => {
      this.createExplosion(e.clientX, e.clientY);
      this.cursorClickAnimation();
    }, { passive: true });

    // 鼠标进入/离开可交互元素
    document.addEventListener('mouseover', (e) => {
      this.handleElementHover(e.target, true);
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      this.handleElementHover(e.target, false);
    }, { passive: true });

    // 窗口大小改变
    window.addEventListener('resize', () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }, { passive: true });

    // 页面可见性改变
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });
  }

  /**
   * 更新光标位置
   */
  updateCursorPosition(x, y) {
    this.cursor.style.left = x + 'px';
    this.cursor.style.top = y + 'px';

    // 光标跟随动画
    const dx = x - this.lastMousePos.x;
    const dy = y - this.lastMousePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 5) {
      const scale = Math.min(1.2, 1 + distance * 0.002);
      this.cursor.style.transform = `translate(-50%, -50%) scale(${scale})`;

      setTimeout(() => {
        this.cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      }, 100);
    }

    this.lastMousePos = { x, y };
  }

  /**
   * 添加轨迹点
   */
  addTrailPoint(x, y) {
    this.trail.push({
      x: x,
      y: y,
      life: 1,
      size: this.config.cursorSize * 0.8
    });

    // 限制轨迹长度
    if (this.trail.length > this.config.trailLength) {
      this.trail.shift();
    }
  }

  /**
   * 处理元素悬停
   */
  handleElementHover(element, isEntering) {
    let cursorType = this.config.cursorTypes.default;

    if (isEntering) {
      // 检查元素类型
      if (element.tagName === 'A' ||
          element.tagName === 'BUTTON' ||
          element.role === 'button' ||
          element.onclick !== null) {
        cursorType = this.config.cursorTypes.button;
      } else if (element.tagName === 'INPUT' &&
                 (element.type === 'text' || element.type === 'email' || element.type === 'password')) {
        cursorType = this.config.cursorTypes.text;
      } else if (window.getComputedStyle(element).cursor === 'pointer') {
        cursorType = this.config.cursorTypes.link;
      }
    }

    if (cursorType !== this.currentCursor) {
      this.currentCursor = cursorType;
      this.updateCursorStyle(cursorType);
    }
  }

  /**
   * 更新光标样式
   */
  updateCursorStyle(type) {
    switch (type) {
      case this.config.cursorTypes.button:
        this.cursor.style.borderColor = '#FF6584';
        this.cursor.style.transform = 'translate(-50%, -50%) scale(1.3)';
        this.cursorInner.style.transform = 'translate(-50%, -50%) scale(1.5)';
        break;
      case this.config.cursorTypes.link:
        this.cursor.style.borderColor = '#36D1DC';
        this.cursorInner.style.background = '#36D1DC';
        break;
      case this.config.cursorTypes.text:
        this.cursor.style.borderColor = '#FFD166';
        this.cursor.style.borderRadius = '20%';
        break;
      default:
        this.cursor.style.borderColor = '#6C63FF';
        this.cursor.style.borderRadius = '50%';
        this.cursor.style.transform = 'translate(-50%, -50%) scale(1)';
        this.cursorInner.style.transform = 'translate(-50%, -50%) scale(1)';
        this.cursorInner.style.background = '#FF6584';
    }
  }

  /**
   * 光标点击动画
   */
  cursorClickAnimation() {
    this.cursor.style.transform = 'translate(-50%, -50%) scale(0.8)';
    this.cursorInner.style.transform = 'translate(-50%, -50%) scale(2)';

    setTimeout(() => {
      this.cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      this.cursorInner.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 200);
  }

  /**
   * 创建爆炸效果
   */
  createExplosion(x, y) {
    const particleCount = this.config.particleCount;
    const colors = this.config.explosionColors;

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
      const velocity = Math.random() * 8 + 4;
      const size = Math.random() * 4 + 2;
      const color = colors[Math.floor(Math.random() * colors.length)];

      const particle = {
        x: x,
        y: y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size: size,
        color: color,
        alpha: 1,
        life: 1,
        decay: Math.random() * 0.02 + 0.01,
        trail: [],
        maxTrailLength: 10,
        gravity: 0.1,
        bounce: 0.8,
        sparkles: Math.random() > 0.7 ? [] : null
      };

      // 为部分粒子添加闪烁效果
      if (particle.sparkles !== null) {
        for (let j = 0; j < 3; j++) {
          particle.sparkles.push({
            offset: Math.random() * Math.PI * 2,
            frequency: Math.random() * 0.1 + 0.05,
            amplitude: Math.random() * 0.3 + 0.2
          });
        }
      }

      this.particles.push(particle);
    }

    // 创建冲击波效果
    this.createShockwave(x, y);

    // 触发粒子背景的爆发效果（如果存在）
    if (window.particleBackground) {
      window.particleBackground.createParticleBurst(x, y, 10);
    }
  }

  /**
   * 创建冲击波效果
   */
  createShockwave(x, y) {
    const shockwave = {
      x: x,
      y: y,
      radius: 0,
      maxRadius: 100,
      alpha: 0.5,
      speed: 5,
      color: '#6C63FF'
    };

    this.shockwave = shockwave;
  }

  /**
   * 更新粒子
   */
  updateParticles() {
    // 更新爆炸粒子
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      // 添加轨迹点
      if (particle.trail) {
        particle.trail.push({
          x: particle.x,
          y: particle.y,
          alpha: particle.alpha * 0.5
        });

        if (particle.trail.length > particle.maxTrailLength) {
          particle.trail.shift();
        }
      }

      // 更新位置
      particle.x += particle.vx;
      particle.y += particle.vy;

      // 应用重力
      particle.vy += particle.gravity;

      // 应用空气阻力
      particle.vx *= 0.98;
      particle.vy *= 0.98;

      // 边界碰撞检测
      if (particle.x <= particle.size || particle.x >= this.canvas.width - particle.size) {
        particle.vx *= -particle.bounce;
        particle.x = Math.max(particle.size, Math.min(this.canvas.width - particle.size, particle.x));
      }

      if (particle.y >= this.canvas.height - particle.size) {
        particle.vy *= -particle.bounce;
        particle.y = this.canvas.height - particle.size;

        // 地面摩擦
        particle.vx *= 0.9;
      }

      // 更新生命值
      particle.life -= particle.decay;
      particle.alpha = particle.life;

      // 更新闪烁效果
      if (particle.sparkles) {
        particle.sparkles.forEach(sparkle => {
          sparkle.offset += sparkle.frequency;
        });
      }

      // 移除死亡粒子
      if (particle.life <= 0 || particle.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // 更新冲击波
    if (this.shockwave) {
      this.shockwave.radius += this.shockwave.speed;
      this.shockwave.alpha = (1 - this.shockwave.radius / this.shockwave.maxRadius) * 0.5;

      if (this.shockwave.radius >= this.shockwave.maxRadius) {
        this.shockwave = null;
      }
    }
  }

  /**
   * 绘制粒子效果
   */
  draw() {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制轨迹
    this.drawTrail();

    // 绘制冲击波
    if (this.shockwave) {
      this.ctx.beginPath();
      this.ctx.strokeStyle = this.shockwave.color;
      this.ctx.globalAlpha = this.shockwave.alpha;
      this.ctx.lineWidth = 2;
      this.ctx.arc(this.shockwave.x, this.shockwave.y, this.shockwave.radius, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.globalAlpha = 1;
    }

    // 绘制爆炸粒子
    this.particles.forEach(particle => {
      // 绘制轨迹
      if (particle.trail && particle.trail.length > 1) {
        this.ctx.beginPath();
        this.ctx.moveTo(particle.trail[0].x, particle.trail[0].y);

        for (let j = 1; j < particle.trail.length; j++) {
          const trailPoint = particle.trail[j];
          this.ctx.lineTo(trailPoint.x, trailPoint.y);
        }

        this.ctx.strokeStyle = particle.color;
        this.ctx.lineWidth = particle.size * 0.5;
        this.ctx.globalAlpha = particle.alpha * 0.3;
        this.ctx.stroke();
      }

      // 绘制粒子主体
      this.ctx.beginPath();

      // 添加发光效果
      const gradient = this.ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, particle.size * 3
      );
      gradient.addColorStop(0, particle.color);
      gradient.addColorStop(1, 'transparent');

      this.ctx.fillStyle = gradient;
      this.ctx.globalAlpha = particle.alpha * 0.8;
      this.ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
      this.ctx.fill();

      // 绘制核心粒子
      this.ctx.beginPath();
      this.ctx.fillStyle = particle.color;
      this.ctx.globalAlpha = particle.alpha;
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();

      // 绘制闪烁效果
      if (particle.sparkles) {
        particle.sparkles.forEach(sparkle => {
          const sparkleAlpha = Math.sin(sparkle.offset) * sparkle.amplitude;
          const sparkleSize = particle.size * 2;

          this.ctx.beginPath();
          this.ctx.fillStyle = '#FFFFFF';
          this.ctx.globalAlpha = particle.alpha * sparkleAlpha;
          this.ctx.arc(
            particle.x + Math.cos(sparkle.offset) * sparkleSize,
            particle.y + Math.sin(sparkle.offset) * sparkleSize,
            particle.size * 0.3,
            0,
            Math.PI * 2
          );
          this.ctx.fill();
        });
      }
    });

    this.ctx.globalAlpha = 1;
  }

  /**
   * 绘制光标轨迹
   */
  drawTrail() {
    for (let i = 0; i < this.trail.length; i++) {
      const point = this.trail[i];

      // 更新轨迹点生命值
      point.life -= 0.05;

      // 绘制轨迹点
      this.ctx.beginPath();
      this.ctx.fillStyle = '#6C63FF';
      this.ctx.globalAlpha = point.life * 0.3;
      this.ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // 移除死亡轨迹点
    this.trail = this.trail.filter(point => point.life > 0);
  }

  /**
   * 动画循环
   */
  animate() {
    this.updateParticles();
    this.draw();

    // 鼠标停止移动时的重置
    if (!this.isMouseMoving) {
      this.cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    }

    requestAnimationFrame(() => this.animate());
  }

  /**
   * 暂停动画
   */
  pause() {
    if (this.cursor) {
      this.cursor.style.display = 'none';
    }
  }

  /**
   * 恢复动画
   */
  resume() {
    if (this.cursor) {
      this.cursor.style.display = 'block';
    }
  }

  /**
   * 销毁系统
   */
  destroy() {
    if (this.cursor && this.cursor.parentNode) {
      this.cursor.parentNode.removeChild(this.cursor);
    }
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    document.body.style.cursor = '';
  }
}

// 检查用户是否偏好减少动画
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 初始化鼠标特效系统
if (!prefersReducedMotion.matches) {
  document.addEventListener('DOMContentLoaded', () => {
    const mouseEffects = new MouseEffects();

    // 暴露到全局
    window.mouseEffects = mouseEffects;
  });
} else {
  console.log('用户偏好减少动画，鼠标特效系统已禁用');
}