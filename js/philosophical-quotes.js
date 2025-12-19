// 哲理语句系统 - SangWuの糖果屋

// 备用哲理语句库
const backupQuotes = [
    {
        text: "人生如逆旅，我亦是行人。",
        author: "苏轼"
    },
    {
        text: "我们都在阴沟里，但仍有人仰望星空。",
        author: "奥斯卡·王尔德"
    },
    {
        text: "世界上只有一种真正的英雄主义，那就是认清了生活的真相后依然热爱生活。",
        author: "罗曼·罗兰"
    },
    {
        text: "你无法预先把点点滴滴串在一起，唯有未来回顾时，你才会明白那些点点滴滴是如何串在一起的。",
        author: "史蒂夫·乔布斯"
    },
    {
        text: "生活不是等待暴风雨过去，而是学会在雨中跳舞。",
        author: "维维安·格林"
    },
    {
        text: "我们最深的恐惧不是我们的不足，而是我们的无限可能。",
        author: "玛丽安娜·威廉森"
    },
    {
        text: "世界上最遥远的距离，不是生与死的距离，而是我站在你面前，你却不知道我爱你。",
        author: "泰戈尔"
    },
    {
        text: "有些鸟注定是不会被关在牢笼里的，它们的每一片羽毛都闪耀着自由的光辉。",
        author: "《肖申克的救赎》"
    },
    {
        text: "生活就像一盒巧克力，你永远不知道下一颗是什么味道。",
        author: "《阿甘正传》"
    },
    {
        text: "重要的不是你从哪里来，而是你要到哪里去。",
        author: "《乱世佳人》"
    },
    {
        text: "希望是个好东西，也许是世上最好的东西，好东西是永远不会消逝的。",
        author: "《肖申克的救赎》"
    },
    {
        text: "如果你还在这个世界上存在着，那么这个世界无论什么样，对我都是有意义的。",
        author: "《哈尔的移动城堡》"
    },
    {
        text: "人生不能像做菜，把所有的料都准备好了才下锅。",
        author: "《饮食男女》"
    },
    {
        text: "世界那么大，我想去看看。",
        author: "顾少强"
    },
    {
        text: "慢慢来，谁不是翻山越岭去相爱。",
        author: "网络语录"
    },
    {
        text: "愿你走出半生，归来仍是少年。",
        author: "网络语录"
    },
    {
        text: "所有的相遇都是久别重逢。",
        author: "《一代宗师》"
    },
    {
        text: "凡是过去，皆为序章。",
        author: "莎士比亚"
    },
    {
        text: "心之所向，素履以往，生如逆旅，一苇以航。",
        author: "七堇年"
    },
    {
        text: "我们曾如此渴望命运的波澜，到最后才发现，人生最曼妙的风景，竟是内心的淡定与从容。",
        author: "杨绛"
    }
];

// 获取随机哲理性语句
async function fetchPhilosophicalQuote() {
    try {
        // 尝试多个API源
        const apis = [
            // 一言API - 主要源
            'https://v1.hitokoto.cn/?c=i&encode=json',
            // 备用源
            'https://international.v1.hitokoto.cn/?c=i&encode=json',
            'https://api.lwl12.com/hitokoto/v1?encode=json'
        ];

        for (let api of apis) {
            try {
                const response = await fetch(api, {
                    method: 'GET',
                    timeout: 3000,
                    headers: {
                        'Accept': 'application/json',
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data && data.hitokoto) {
                        return {
                            text: data.hitokoto,
                            author: data.from || '未知'
                        };
                    }
                }
            } catch (error) {
                console.log(`API ${api} 失败，尝试下一个...`);
                continue;
            }
        }

        // 如果所有API都失败，使用本地备用语句
        const randomQuote = backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
        return randomQuote;

    } catch (error) {
        console.log('获取哲理语句失败，使用备用语句');
        const randomQuote = backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
        return randomQuote;
    }
}

// 更新欢迎语
async function updateWelcomeMessage() {
    const titleElement = document.querySelector('.hero h1');
    const descriptionElement = document.querySelector('.hero p');

    if (!titleElement || !descriptionElement) return;

    try {
        // 显示加载状态
        titleElement.innerHTML = '✨ 正在获取智慧箴言...';
        descriptionElement.textContent = '请稍候，美好的事物值得等待...';

        // 获取随机哲理语句
        const quote = await fetchPhilosophicalQuote();

        // 更新标题 - 哲理性的开场
        const philosophicalTitles = [
            '🌟 今日思语',
            '✨ 智慧时光',
            '💭 心灵驿站',
            '📖 哲理人生',
            '🌸 思想的花园',
            '💫 心灵之光'
        ];

        const randomTitle = philosophicalTitles[Math.floor(Math.random() * philosophicalTitles.length)];

        // 动画更新标题
        titleElement.style.opacity = '0';
        setTimeout(() => {
            titleElement.innerHTML = randomTitle;
            titleElement.style.opacity = '1';
        }, 300);

        // 更新描述 - 哲理语句
        const quoteText = quote.text;
        const quoteAuthor = quote.author;

        descriptionElement.style.opacity = '0';
        setTimeout(() => {
            descriptionElement.innerHTML = `
                <div class="quote-content">"${quoteText}"</div>
                <div class="quote-author">—— ${quoteAuthor}</div>
                <div class="quote-description">在这个充满思考的空间里，让我们一起探索生命的意义与美好。每句话都是一盏灯，照亮前行的路。💭</div>
            `;
            descriptionElement.style.opacity = '1';
        }, 600);

    } catch (error) {
        console.error('更新欢迎语失败:', error);
    }
}

// 添加哲理语句专用样式
function addPhilosophicalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .quote-content {
            font-size: 1.3rem;
            font-style: italic;
            color: var(--kawaii-dark-pink);
            margin-bottom: 15px;
            line-height: 1.6;
            font-weight: 500;
        }

        .quote-author {
            font-size: 1.1rem;
            color: var(--kawaii-purple);
            margin-bottom: 20px;
            font-weight: 600;
        }

        .quote-description {
            font-size: 1rem;
            color: var(--dark-color);
            line-height: 1.6;
            opacity: 0.9;
        }

        .hero h1, .hero p {
            transition: opacity 0.5s ease-in-out;
        }

        /* 响应式调整 */
        @media (max-width: 768px) {
            .quote-content {
                font-size: 1.1rem;
            }

            .quote-author {
                font-size: 1rem;
            }

            .quote-description {
                font-size: 0.9rem;
            }
        }
    `;
    document.head.appendChild(style);
}

// 初始化哲理语句系统
document.addEventListener('DOMContentLoaded', function() {
    // 添加样式
    addPhilosophicalStyles();

    // 立即更新一次欢迎语
    setTimeout(updateWelcomeMessage, 1000);

    // 每30秒自动更新一次（可选）
    setInterval(updateWelcomeMessage, 30000);

    // 监听页面可见性变化，当页面重新获得焦点时更新
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            updateWelcomeMessage();
        }
    });
});

// 导出函数供其他脚本调用
window.PhilosophicalQuotes = {
    update: updateWelcomeMessage,
    fetch: fetchPhilosophicalQuote
};