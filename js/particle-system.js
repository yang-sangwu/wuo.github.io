/**
 * 粒子互动背景系统
 * 创建全屏Canvas背景，布满缓慢运动的柔和光点（粒子）
 * 支持鼠标引力和流动轨迹效果
 */

class ParticleBackground {
  constructor() {
    // 配置参数
    this.config = {
      particleCount: 80,        // 粒子数量
      particleSize: {           // 粒子大小范围
        min: 1,
        max: 4
      },
      particleSpeed: {          // 粒子速度范围
        min: 0.1,
        max: 0.3
      },
      connectionDistance: 150,   // 连线距离
      mouseRadius: 200,         // 鼠标影响半径
      mouseForce: 0.03,         // 鼠标引力强度
      particleColor: 'rgba(108, 99, 255, 0.6)',  // 粒子颜色
      connectionColor: 'rgba(108, 99, 255, 0.1)', // 连线颜色
      backgroundColor: 'transparent', // 背景颜色
      fps: 60                  // 帧率
    };

    // 状态变量
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.mousePosition = { x: null, y: null };
    this.animationId = null;
    this.lastTime = 0;
    this.fpsInterval = 1000 / this.config.fps;

    // 性能优化：对象池
    this.particlePool = [];
    this.maxPoolSize = this.config.particleCount * 2;

    this.init();
  }

  init() {
    this.createCanvas();
    this.createParticles();
    this.bindEvents();
    this.animate();
  }

  createCanvas() {
    // 创建canvas元素
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'particle-canvas';
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      pointer-events: none;
      opacity: 1;
    `;

    // 设置canvas大小
    this.resizeCanvas();

    // 添加到页面
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  /**
   * 从对象池获取粒子
   */
  getParticleFromPool() {
    return this.particlePool.length > 0 ?
      this.particlePool.pop() :
      this.createParticleObject();
  }

  /**
   * 将粒子放回对象池
   */
  returnParticleToPool(particle) {
    if (this.particlePool.length < this.maxPoolSize) {
      // 重置粒子状态
      particle.x = Math.random() * this.canvas.width;
      particle.y = Math.random() * this.canvas.height;
      particle.vx = 0;
      particle.vy = 0;
      particle.connections = [];
      this.particlePool.push(particle);
    }
  }

  /**
   * 创建单个粒子对象
   */
  createParticleObject() {
    const size = this.randomBetween(this.config.particleSize.min, this.config.particleSize.max);
    return {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * this.randomBetween(this.config.particleSpeed.min, this.config.particleSpeed.max),
      vy: (Math.random() - 0.5) * this.randomBetween(this.config.particleSpeed.min, this.config.particleSpeed.max),
      size: size,
      originalSize: size,
      color: this.config.particleColor,
      connections: [],
      alpha: Math.random() * 0.5 + 0.3, // 随机透明度
      pulsePhase: Math.random() * Math.PI * 2, // 脉冲相位
      pulseSpeed: Math.random() * 0.02 + 0.01  // 脉冲速度
    };
  }

  /**
   * 创建所有粒子
   */
  createParticles() {
    for (let i = 0; i < this.config.particleCount; i++) {
      this.particles.push(this.createParticleObject());
    }
  }

  /**
   * 绑定事件
   */
  bindEvents() {
    // 鼠标移动
    window.addEventListener('mousemove', (e) => {
      this.mousePosition.x = e.clientX;
      this.mousePosition.y = e.clientY;
    }, { passive: true });

    // 鼠标离开
    window.addEventListener('mouseleave', () => {
      this.mousePosition.x = null;
      this.mousePosition.y = null;
    }, { passive: true });

    // 窗口大小改变
    window.addEventListener('resize', () => {
      this.resizeCanvas();
    }, { passive: true });

    // 页面可见性改变（性能优化）
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });
  }

  /**
   * 更新粒子位置和状态
   */
  updateParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];

      // 清空连接数组
      particle.connections = [];

      // 基础运动
      particle.x += particle.vx;
      particle.y += particle.vy;

      // 边界检测和反弹
      if (particle.x < particle.size || particle.x > this.canvas.width - particle.size) {
        particle.vx *= -0.8; // 添加阻尼
        particle.x = Math.max(particle.size, Math.min(this.canvas.width - particle.size, particle.x));
      }
      if (particle.y < particle.size || particle.y > this.canvas.height - particle.size) {
        particle.vy *= -0.8;
        particle.y = Math.max(particle.size, Math.min(this.canvas.height - particle.size, particle.y));
      }

      // 鼠标引力效果
      if (this.mousePosition.x && this.mousePosition.y) {
        const dx = this.mousePosition.x - particle.x;
        const dy = this.mousePosition.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.config.mouseRadius) {
          const force = (1 - distance / this.config.mouseRadius) * this.config.mouseForce;
          const angle = Math.atan2(dy, dx);

          // 引力/斥力效果（根据距离切换）
          const repelDistance = this.config.mouseRadius * 0.3;
          if (distance < repelDistance) {
            // 斥力
            particle.vx -= Math.cos(angle) * force * 2;
            particle.vy -= Math.sin(angle) * force * 2;
          } else {
            // 引力
            particle.vx += Math.cos(angle) * force;
            particle.vy += Math.sin(angle) * force;
          }

          // 粒子大小变化
          particle.size = particle.originalSize * (1 + force * 3);
        } else {
          // 恢复原始大小
          particle.size += (particle.originalSize - particle.size) * 0.05;
        }
      } else {
        // 恢复原始大小
        particle.size += (particle.originalSize - particle.size) * 0.05;
      }

      // 脉冲效果
      particle.pulsePhase += particle.pulseSpeed;
      const pulseFactor = Math.sin(particle.pulsePhase) * 0.1 + 1;
      particle.size *= pulseFactor;

      // 速度限制
      const maxSpeed = 2;
      const currentSpeed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
      if (currentSpeed > maxSpeed) {
        particle.vx = (particle.vx / currentSpeed) * maxSpeed;
        particle.vy = (particle.vy / currentSpeed) * maxSpeed;
      }

      // 添加轻微的布朗运动
      particle.vx += (Math.random() - 0.5) * 0.01;
      particle.vy += (Math.random() - 0.5) * 0.01;

      // 阻尼
      particle.vx *= 0.99;
      particle.vy *= 0.99;
    }
  }

  /**
   * 计算粒子之间的连接
   */
  updateConnections() {
    for (let i = 0; i < this.particles.length; i++) {
      const particle1 = this.particles[i];

      for (let j = i + 1; j < this.particles.length; j++) {
        const particle2 = this.particles[j];
        const dx = particle1.x - particle2.x;
        const dy = particle1.y - particle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.config.connectionDistance) {
          const opacity = (1 - distance / this.config.connectionDistance) * 0.3;
          particle1.connections.push({
            particle: particle2,
            opacity: opacity,
            distance: distance
          });
        }
      }
    }
  }

  /**
   * 绘制粒子和连接
   */
  draw() {
    // 清空画布
    this.ctx.fillStyle = this.config.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制连接线
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];

      for (let j = 0; j < particle.connections.length; j++) {
        const connection = particle.connections[j];

        this.ctx.beginPath();
        this.ctx.strokeStyle = connection.opacity > 0.15 ?
          `rgba(108, 99, 255, ${connection.opacity})` :
          `rgba(255, 101, 132, ${connection.opacity * 0.5})`;
        this.ctx.lineWidth = connection.opacity * 2;
        this.ctx.moveTo(particle.x, particle.y);
        this.ctx.lineTo(connection.particle.x, connection.particle.y);
        this.ctx.stroke();
      }
    }

    // 绘制粒子
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];

      // 绘制光晕效果
      const gradient = this.ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, particle.size * 3
      );
      gradient.addColorStop(0, `rgba(108, 99, 255, ${particle.alpha})`);
      gradient.addColorStop(1, 'rgba(108, 99, 255, 0)');

      this.ctx.beginPath();
      this.ctx.fillStyle = gradient;
      this.ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
      this.ctx.fill();

      // 绘制核心粒子
      this.ctx.beginPath();
      this.ctx.fillStyle = particle.color;
      this.ctx.shadowBlur = particle.size * 2;
      this.ctx.shadowColor = particle.color;
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();

      // 重置阴影
      this.ctx.shadowBlur = 0;
    }
  }

  /**
   * 动画循环
   */
  animate(currentTime = 0) {
    // 帧率控制
    if (currentTime - this.lastTime >= this.fpsInterval) {
      this.lastTime = currentTime - (currentTime - this.lastTime) % this.fpsInterval;

      this.updateParticles();
      this.updateConnections();
      this.draw();
    }

    this.animationId = requestAnimationFrame((time) => this.animate(time));
  }

  /**
   * 暂停动画
   */
  pause() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * 恢复动画
   */
  resume() {
    if (!this.animationId) {
      this.animate();
    }
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 添加粒子爆发效果
   */
  createParticleBurst(x, y, count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = Math.random() * 3 + 2;
      const particle = this.getParticleFromPool() || this.createParticleObject();

      particle.x = x;
      particle.y = y;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
      particle.size = Math.random() * 3 + 2;
      particle.alpha = 1;

      this.particles.push(particle);

      // 自动移除爆发粒子
      setTimeout(() => {
        const index = this.particles.indexOf(particle);
        if (index > -1) {
          this.particles.splice(index, 1);
          this.returnParticleToPool(particle);
        }
      }, 2000);
    }
  }

  /**
   * 工具函数：生成指定范围的随机数
   */
  randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * 销毁粒子系统
   */
  destroy() {
    this.pause();
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('resize', this.handleResize);
  }
}

// 检查用户是否偏好减少动画
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 初始化粒子系统
let particleBackground;

if (!prefersReducedMotion.matches) {
  document.addEventListener('DOMContentLoaded', () => {
    particleBackground = new ParticleBackground();

    // 暴露到全局，供其他模块使用
    window.particleBackground = particleBackground;
  });
} else {
  // 为偏好减少动画的用户提供静态背景
  console.log('用户偏好减少动画，粒子系统已禁用');
}

// 监听动画偏好变化
prefersReducedMotion.addEventListener('change', (e) => {
  if (e.matches && particleBackground) {
    particleBackground.destroy();
    particleBackground = null;
  } else if (!e.matches && !particleBackground) {
    document.addEventListener('DOMContentLoaded', () => {
      particleBackground = new ParticleBackground();
      window.particleBackground = particleBackground;
    });
  }
});