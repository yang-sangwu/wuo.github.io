// 萝莉风格可爱特效 - SangWuの糖果屋

document.addEventListener('DOMContentLoaded', function() {
    // 创建粉色泡泡背景
    createBubbles();

    // 鼠标跟随效果
    initCursor();

    // 添加额外的可爱动画
    addFloatingHearts();
});

// 创建粉色泡泡
function createBubbles() {
    const bubblesContainer = document.getElementById('kawaiiBubbles');
    if (!bubblesContainer) return;

    setInterval(() => {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';

        // 随机大小
        const size = Math.random() * 60 + 20;
        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';

        // 随机位置
        bubble.style.left = Math.random() * window.innerWidth + 'px';

        // 随机动画时长
        const duration = Math.random() * 10 + 10;
        bubble.style.animationDuration = duration + 's';

        // 随机透明度
        bubble.style.opacity = Math.random() * 0.6 + 0.2;

        bubblesContainer.appendChild(bubble);

        // 动画结束后移除泡泡
        setTimeout(() => {
            bubble.remove();
        }, duration * 1000);
    }, 2000);
}

// 鼠标跟随效果
function initCursor() {
    const cursor = document.getElementById('kawaiiCursor');
    if (!cursor) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    // 可爱的箭头图标数组
    const cuteArrows = ['🍭', '🍬', '💕', '💖', '💗', '💝', '🌟', '✨', '🌸', '🍓', '🧁', '💫'];

    // 随机选择一个箭头
    cursor.innerHTML = cuteArrows[Math.floor(Math.random() * cuteArrows.length)];

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // 平滑跟随动画
    function animateCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;

        cursorX += dx * 0.1;
        cursorY += dy * 0.1;

        cursor.style.left = cursorX - 15 + 'px';
        cursor.style.top = cursorY - 15 + 'px';

        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // 点击时创建爱心爆炸效果
    document.addEventListener('click', (e) => {
        createHeartExplosion(e.clientX, e.clientY);

        // 鼠标点击动画 - 改变图标
        cursor.classList.add('clicked');

        // 随机切换到另一个图标
        const newArrow = cuteArrows[Math.floor(Math.random() * cuteArrows.length)];
        cursor.innerHTML = newArrow;

        setTimeout(() => {
            cursor.classList.remove('clicked');
        }, 300);
    });

    // 定时更换图标，增加趣味性
    setInterval(() => {
        const newArrow = cuteArrows[Math.floor(Math.random() * cuteArrows.length)];
        cursor.innerHTML = newArrow;
        cursor.style.animation = 'none';
        setTimeout(() => {
            cursor.style.animation = 'cursorFloat 2s ease-in-out infinite';
        }, 10);
    }, 5000);
}

// 创建爆酱球球效果
function createHeartExplosion(x, y) {
    const colors = [
        '#FF69B4', // 深粉色
        '#FF9EC7', // 浅粉色
        '#FFB3D9', // 粉紫色
        '#E6A8D7', // 淡紫色
        '#FFC75F', // 粉橙色
        '#FFD1DC', // 淡粉色
        '#DDA0DD', // 梅花色
        '#FF1493', // 深粉色
        '#FFB6C1', // 浅粉色
        '#FF69B4', // 热粉色
    ];

    // 创建更多的小球来形成爆酱效果
    for (let i = 0; i < 20; i++) {
        const ball = document.createElement('div');
        const size = Math.random() * 15 + 8; // 随机大小 8-23px

        ball.style.position = 'fixed';
        ball.style.left = x + 'px';
        ball.style.top = y + 'px';
        ball.style.width = size + 'px';
        ball.style.height = size + 'px';
        ball.style.borderRadius = '50%';
        ball.style.pointerEvents = 'none';
        ball.style.zIndex = '9999';

        // 随机颜色
        const color = colors[Math.floor(Math.random() * colors.length)];
        ball.style.background = `radial-gradient(circle at 30% 30%, ${color}, ${color}88, ${color}44)`;
        ball.style.boxShadow = `0 0 ${size/2}px ${color}66`;

        document.body.appendChild(ball);

        // 随机方向和速度，形成爆炸扩散效果
        const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.5;
        const velocity = Math.random() * 150 + 80;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        let posX = x;
        let posY = y;
        let opacity = 1;
        let scale = 1;
        let rotation = 0;

        function animateBall() {
            // 模拟重力和空气阻力
            posX += vx * 0.015;
            posY += vy * 0.015 + 2; // 添加重力效果
            opacity -= 0.015;
            scale *= 0.985;
            rotation += 5;

            ball.style.left = (posX - size/2 * scale) + 'px';
            ball.style.top = (posY - size/2 * scale) + 'px';
            ball.style.opacity = opacity;
            ball.style.transform = `scale(${scale}) rotate(${rotation}deg)`;

            if (opacity > 0) {
                requestAnimationFrame(animateBall);
            } else {
                ball.remove();
            }
        }

        requestAnimationFrame(animateBall);
    }

    // 添加一些小碎片效果
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = (x + Math.random() * 40 - 20) + 'px';
            particle.style.top = (y + Math.random() * 40 - 20) + 'px';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.borderRadius = '50%';
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '9998';

            document.body.appendChild(particle);

            let particleY = parseFloat(particle.style.top);
            let particleOpacity = 1;

            function animateParticle() {
                particleY += 3;
                particleOpacity -= 0.02;

                particle.style.top = particleY + 'px';
                particle.style.opacity = particleOpacity;

                if (particleOpacity > 0) {
                    requestAnimationFrame(animateParticle);
                } else {
                    particle.remove();
                }
            }

            requestAnimationFrame(animateParticle);
        }, i * 30);
    }
}

// 添加飘浮的爱心
function addFloatingHearts() {
    setInterval(() => {
        const heart = document.createElement('div');
        heart.innerHTML = ['💕', '💖', '💗', '💝', '💓'][Math.floor(Math.random() * 5)];
        heart.style.position = 'fixed';
        heart.style.left = Math.random() * window.innerWidth + 'px';
        heart.style.top = window.innerHeight + 50 + 'px';
        heart.style.fontSize = Math.random() * 20 + 15 + 'px';
        heart.style.pointerEvents = 'none';
        heart.style.zIndex = '100';
        heart.style.transition = 'all 4s ease-out';
        heart.style.opacity = '0.7';

        document.body.appendChild(heart);

        // 飘浮动画
        setTimeout(() => {
            heart.style.transform = `translateY(-${window.innerHeight + 100}px) rotate(${Math.random() * 360}deg)`;
            heart.style.opacity = '0';
        }, 100);

        // 清理
        setTimeout(() => {
            heart.remove();
        }, 4100);
    }, 3000);
}

// 为导航链接添加可爱的悬停效果
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            // 创建小星星效果
            for (let i = 0; i < 3; i++) {
                const star = document.createElement('span');
                star.innerHTML = '✨';
                star.style.position = 'absolute';
                star.style.fontSize = '12px';
                star.style.pointerEvents = 'none';

                const rect = this.getBoundingClientRect();
                star.style.left = rect.left + Math.random() * rect.width + 'px';
                star.style.top = rect.top - 20 + 'px';

                document.body.appendChild(star);

                // 向上飘动
                let posY = rect.top - 20;
                let opacity = 1;

                function animateStar() {
                    posY -= 2;
                    opacity -= 0.02;

                    star.style.top = posY + 'px';
                    star.style.opacity = opacity;

                    if (opacity > 0) {
                        requestAnimationFrame(animateStar);
                    } else {
                        star.remove();
                    }
                }

                requestAnimationFrame(animateStar);
            }
        });
    });
});

// 为Logo添加弹跳效果
document.addEventListener('DOMContentLoaded', function() {
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', function() {
            this.style.animation = 'none';
            setTimeout(() => {
                this.style.animation = 'bounce-logo 0.6s ease-in-out';
            }, 10);

            // 创建糖果雨效果
            createCandyRain();
        });
    }

    // 进入糖果屋按钮滑动特效
    const slideDownBtn = document.querySelector('.slide-down-btn');
    if (slideDownBtn) {
        slideDownBtn.addEventListener('click', function(e) {
            e.preventDefault();

            // 添加点击动画类
            this.classList.add('clicked');

            // 移除动画类
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 800);

            // 创建爆酱效果
            const rect = this.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            createHeartExplosion(centerX, centerY);

            // 延迟后进行平滑滚动
            setTimeout(() => {
                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);

                if (targetSection) {
                    // 平滑滚动到目标区域
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });

                    // 创建更多爆酱效果在目标位置
                    setTimeout(() => {
                        const targetRect = targetSection.getBoundingClientRect();
                        const targetX = targetRect.left + targetRect.width / 2;
                        const targetY = targetRect.top + 100;
                        createHeartExplosion(targetX, targetY);
                    }, 600);
                }
            }, 300);
        });
    }
});

// 糖果雨效果
function createCandyRain() {
    const candies = ['🍬', '🍭', '🧁', '🍓', '🍰', '🍩', '🍪'];

    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const candy = document.createElement('div');
            candy.innerHTML = candies[Math.floor(Math.random() * candies.length)];
            candy.style.position = 'fixed';
            candy.style.left = Math.random() * window.innerWidth + 'px';
            candy.style.top = '-50px';
            candy.style.fontSize = Math.random() * 20 + 20 + 'px';
            candy.style.pointerEvents = 'none';
            candy.style.zIndex = '1000';
            candy.style.transition = 'all 3s ease-in';

            document.body.appendChild(candy);

            setTimeout(() => {
                candy.style.transform = `translateY(${window.innerHeight + 100}px) rotate(${Math.random() * 720}deg)`;
            }, 100);

            setTimeout(() => {
                candy.remove();
            }, 3100);
        }, i * 100);
    }
}

// 打赏按钮支付码延迟隐藏功能
document.addEventListener('DOMContentLoaded', function() {
    const donationBtn = document.getElementById('donationBtn');
    const paymentQr = document.getElementById('paymentQr');
    let hideTimeout;

    if (donationBtn && paymentQr) {
        donationBtn.addEventListener('mouseenter', function() {
            // 清除任何现有的定时器
            if (hideTimeout) {
                clearTimeout(hideTimeout);
            }
            // 移除延迟隐藏动画类
            paymentQr.classList.remove('show-delay');
        });

        donationBtn.addEventListener('mouseleave', function() {
            // 设置延迟隐藏定时器
            hideTimeout = setTimeout(() => {
                paymentQr.classList.add('show-delay');
            }, 100);

            // 清理动画类
            setTimeout(() => {
                paymentQr.classList.remove('show-delay');
            }, 3200);
        });
    }
});