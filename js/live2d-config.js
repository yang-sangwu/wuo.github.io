/*!
 * Live2D 看板娘配置文件
 * 用于自定义看板娘行为和互动消息
 */

// 互动消息配置
const waifuMessages = {
  welcome: [
    '欢迎来到我的博客~ ✨',
    '哇！新朋友来啦！我是你的专属小助手哦~ 💖',
    '嗨嗨~ 一起来探索科技与设计的未来吧！(｡♥‿♥｡)',
    '诶嘿嘿~ 准备好阅读精彩的文章了吗？',
    '欢迎欢迎！我是你的博客小助手，很高兴认识你~ ✨'
  ],
  generating: [
    '咿呀~有什么要出世了吗！',
    '诶嘿~感觉到创造的力量在涌动！',
    '我的魔法正在发动中~',
    '神秘的内容即将诞生！好期待~',
    '嘿嘿，让我施展魔法吧！',
    '准备好迎接奇迹了吗？'
  ],
  firstImage: [
    '哇啊啊！第一个生命诞生了！',
    '看！新世界的大门开启了！',
    '诶嘿嘿~第一张成功召唤！',
    '太棒了！创造之力觉醒！'
  ],
  secondImage: [
    '又一个！我的力量越来越强了！',
    '哇！第二次召唤也成功了呢~',
    '嘻嘻~连续成功让人好开心！',
    '看来我真的很厉害呢！'
  ],
  thirdImage: [
    '完美！三连击达成！我超强的！',
    '哇塞！全部召唤成功了！',
    '嘿嘿~我的魔法等级又提升了！',
    '太棒了！这就是完全体的力量！'
  ],
  viewingImage: [
    '哇~可以让我也看看吗？',
    '嘿嘿~一起欣赏吧！',
    '这张看起来真不错呢~',
    '咿呀~让我仔细看看！',
    '诶嘿~你也觉得很棒对吧！'
  ],
  switchImage: [
    '咦？换了一张诶~',
    '嗯嗯~这张也不错！',
    '哎呀~我还是觉得上一张更好看！',
    '诶嘿~你在对比哪张更好吗？',
    '每一张都是我的杰作哦~',
    '你真挑剔呢~不过我喜欢！',
    '唔...这张的氛围不太一样呢~'
  ],
  success: [
    '太棒了！生成成功啦！',
    '哇！看起来真不错呢！',
    '完美！你真有创意！',
    '成功了！快看看效果吧~'
  ],
  download: [
    '图片已保存~记得好好使用哦！',
    '下载成功！期待你的作品！',
    '已经帮你下载好了~',
    '收到！图片安全下载啦~'
  ],
  downloadAll: [
    '所有图片都打包好啦~',
    'ZIP文件已生成！快去使用吧！',
    '批量下载完成！真高效~'
  ],
  reset: [
    '已清空~可以开始新的创作啦！',
    '重置完成！准备好下一次创作了吗？',
    '好的，一切归零~'
  ],
  hover: [
    '嘿嘿，发现我了吗~',
    '需要帮忙吗？我在这里哦~',
    '有什么我能帮到你的吗？',
    '要不要浏览一下精彩的文章呢？',
    '嗨嗨~我是你的博客小助手！'
  ],
  click: [
    'えへへ~你好呀！',
    '哇！戳我干嘛啦~',
    '咿呀~你找我有事吗？',
    '嘻嘻~我在认真工作呢！',
    '呜呜~轻一点啦~',
    '哒哒哒~不要总是戳我啦！',
    '诶嘿~注意到我了吗？',
    '喵~我很可爱对不对！'
  ]
};

// 等待 Live2D Widget 完全加载
let waifuInitialized = false;

// 全局函数：显示看板娘消息
window.showWaifuMessage = function(messages, timeout = 6000, priority = 0) {
  if (!waifuInitialized) {
    console.log('看板娘还未初始化，消息：', messages);
    return;
  }

  if (!Array.isArray(messages)) {
    messages = [messages];
  }

  const msg = messages[Math.floor(Math.random() * messages.length)];

  // 调用 live2d-widget 的 showMessage 函数
  if (typeof showMessage === 'function') {
    showMessage(msg, timeout, priority);
  } else {
    console.log('showMessage 函数未找到，消息：', msg);
  }
};

// 暴露消息配置到全局
window.waifuMessages = waifuMessages;

// 监听看板娘加载完成
window.addEventListener('load', function() {
  // 减少延迟时间，加快响应速度
  setTimeout(function() {
    waifuInitialized = true;
    console.log('Live2D 看板娘已加载');

    // 检查配置文件是否加载
    const waifuPath = localStorage.getItem('waifu-path');
    console.log('配置文件路径：', waifuPath);

    // 检查工具栏是否存在
    const waifuTool = document.getElementById('waifu-tool');
    if (waifuTool) {
      console.log('Live2D 工具栏已创建，按钮数量：', waifuTool.children.length);
      console.log('工具栏按钮：', Array.from(waifuTool.children).map(child => child.id));

      // 检查各个功能按钮是否存在
      const switchModel = document.getElementById('waifu-tool-switch-model');
      const switchTexture = document.getElementById('waifu-tool-switch-texture');
      const photo = document.getElementById('waifu-tool-photo');

      console.log('切换模型按钮：', switchModel ? '存在' : '不存在');
      console.log('换装按钮：', switchTexture ? '存在' : '不存在');
      console.log('拍照按钮：', photo ? '存在' : '不存在');

      // 优化按钮点击响应速度
      if (switchModel) {
        switchModel.style.transition = 'all 0.1s ease';
      }
      if (switchTexture) {
        switchTexture.style.transition = 'all 0.1s ease';
      }
      if (photo) {
        photo.style.transition = 'all 0.1s ease';
      }
    } else {
      console.warn('Live2D 工具栏未找到');
    }

    // 检查看板娘元素
    const waifu = document.getElementById('waifu');
    const live2d = document.getElementById('live2d');
    console.log('看板娘容器：', waifu ? '存在' : '不存在');
    console.log('Live2D画布：', live2d ? '存在' : '不存在');

    // 显示欢迎消息
    window.showWaifuMessage(waifuMessages.welcome, 6000, 1);
  }, 1500); // 减少延迟从3秒到1.5秒
});

// 监听页面可见性变化
document.addEventListener('visibilitychange', function() {
  if (!document.hidden && waifuInitialized) {
    window.showWaifuMessage(['欢迎回来~', '你回来啦！', '我还在这里等你呢~'], 5000);
  }
});

console.log('Live2D 配置文件已加载');