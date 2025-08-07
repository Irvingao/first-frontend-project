const countdownEl = document.getElementById('countdown');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

let count = 10;
let timer = null; // 存储定时器ID

// 更新显示
const updateDisplay = () => {
  countdownEl.textContent = count;
};

// 倒计时逻辑
const startCountdown = () => {
  if (timer !== null) return; // 防止重复启动

  const tick = () => {
    count--;
    updateDisplay();

    if (count > 0) {
      timer = setTimeout(tick, 1000); // 1秒后再次执行
    } else {
      alert("时间到！");
      timer = null;
    }
  };

  if (count > 0) {
    tick(); // 立即执行第一次
  } else {
    alert("请先设置倒计时时间！");
  }

};

// 重置
const reset = () => {
  count = 10;
  updateDisplay();
  if (timer !== null) {
    clearTimeout(timer); // 清除定时器
    timer = null;
  }
};

// 绑定事件
startBtn.onclick = startCountdown;
resetBtn.onclick = reset;

// 初始化
updateDisplay();

const quoteEl = document.getElementById('quote');
const authorEl = document.getElementById('author');
const quoteBtn = document.getElementById('quoteBtn');

// 离线备用名言数据
const offlineQuotes = [
  {
    content: "生活就像骑自行车，要保持平衡就得不断前进。",
    author: "阿尔伯特·爱因斯坦"
  },
  {
    content: "成功不是终点，失败也不是终结，唯有勇气才是永恒。",
    author: "温斯顿·丘吉尔"
  },
  {
    content: "人生最大的荣耀不在于从不跌倒，而在于每次跌倒后都能爬起来。",
    author: "纳尔逊·曼德拉"
  },
  {
    content: "不要等待机会，而要创造机会。",
    author: "乔治·伯纳德·肖"
  },
  {
    content: "知识就是力量。",
    author: "弗朗西斯·培根"
  },
  {
    content: "读书破万卷，下笔如有神。",
    author: "杜甫"
  },
  {
    content: "千里之行，始于足下。",
    author: "老子"
  },
  {
    content: "学而时习之，不亦说乎？",
    author: "孔子"
  }
];

// 获取随机离线名言
const getOfflineQuote = () => {
  const randomIndex = Math.floor(Math.random() * offlineQuotes.length);
  return offlineQuotes[randomIndex];
};

// 网络状态检查
const isOnline = () => {
  return navigator.onLine;
};

// 延迟函数
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 改进的获取名言函数，带重试机制
const getQuote = async (retryCount = 3) => {
  quoteEl.textContent = "加载中...";
  authorEl.textContent = "";
  quoteBtn.disabled = true;

  // 检查网络状态
  if (!isOnline()) {
    console.warn('网络离线，使用离线名言');
    const offlineQuote = getOfflineQuote();
    displayQuote(offlineQuote.content, offlineQuote.author, true);
    quoteBtn.disabled = false;
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5秒超时
    // 在 fetch 前
    quoteEl.classList.add('loading');

    const response = await fetch('https://api.quotable.io/random', {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status}`);
    }

    const data = await response.json();
    displayQuote(data.content, data.author, false);
    
  } catch (error) {
    console.error('获取名言失败:', error);
    
    if (retryCount > 0 && isOnline()) {
      console.log(`重试中... 剩余重试次数: ${retryCount}`);
      await delay(1000); // 等待1秒后重试
      await getQuote(retryCount - 1);
    } else {
      // 在 then/catch 中
      console.warn('使用离线名言作为备选');
      const offlineQuote = getOfflineQuote();
      displayQuote(offlineQuote.content, offlineQuote.author, true);
    }
  } finally {
    // 在 then/catch 中
    quoteEl.classList.remove('loading');
    quoteBtn.disabled = false;
  }
};

// 显示名言的函数
const displayQuote = (content, author, isOffline = false) => {
  quoteEl.textContent = `"${content}"`;
  authorEl.textContent = `—— ${author}`;
  
  // 离线名言添加特殊标记
  if (isOffline) {
    quoteEl.style.fontStyle = 'italic';
    quoteEl.style.opacity = '0.8';
    authorEl.style.fontSize = '0.9em';
  } else {
    quoteEl.style.fontStyle = 'normal';
    quoteEl.style.opacity = '1';
    authorEl.style.fontSize = '1em';
  }
};

// 监听网络状态变化
window.addEventListener('online', () => {
  console.log('网络已连接');
});

window.addEventListener('offline', () => {
  console.log('网络已断开');
});

// 绑定按钮事件
quoteBtn.onclick = () => getQuote(3); // 点击时重置重试次数为3

// 页面加载时自动获取一条
getQuote(3);