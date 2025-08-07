// 每日名言功能模块
(function() {
    'use strict';
    
    // 名言数据
    const quotes = [
        {
            text: "生活不是等待风暴过去，而是学会在雨中跳舞。",
            author: "维维安·格林"
        },
        {
            text: "成功不是终点，失败也不是终结，唯有勇气才是永恒。",
            author: "温斯顿·丘吉尔"
        },
        {
            text: "人生最大的荣耀不在于从不跌倒，而在于每次跌倒后都能爬起来。",
            author: "孔子"
        },
        {
            text: "不要等待机会，而要创造机会。",
            author: "乔治·伯纳德·肖"
        },
        {
            text: "相信自己，你能做到比你想象的更多。",
            author: "罗伊·班奈特"
        },
        {
            text: "今天的努力，是明天的实力。",
            author: "佚名"
        },
        {
            text: "梦想不会逃跑，逃跑的永远是自己。",
            author: "佚名"
        },
        {
            text: "每一个不曾起舞的日子，都是对生命的辜负。",
            author: "尼采"
        }
    ];
    
    // 名言显示类
    class QuoteManager {
        constructor(containerId) {
            this.container = document.getElementById(containerId);
            this.currentQuote = null;
            this.quoteHistory = this.loadQuoteHistory();
            this.isLoading = false;
            this.apiFailureCount = 0;
            this.maxApiFailures = 2;
        }
        
        // 获取随机名言（优先API，失败2次后使用本地）
        async getRandomQuote() {
            // 如果API失败次数未达到上限，优先尝试API
            if (this.apiFailureCount < this.maxApiFailures) {
                const apiQuote = await this.fetchQuoteFromAPI();
                if (apiQuote) {
                    this.apiFailureCount = 0; // 重置失败计数
                    return apiQuote;
                }
                this.apiFailureCount++;
            }
            
            // API失败达到上限，使用本地名言
            return this.getLocalQuote();
        }
        
        // 从API获取名言
        async fetchQuoteFromAPI() {
            try {
                const response = await fetch('https://api.quotable.io/random', {
                    timeout: 5000, // 5秒超时
                    headers: {
                        'Accept': 'application/json'
                    }
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                const data = await response.json();
                
                // 验证数据格式
                if (!data.content || !data.author) {
                    throw new Error('API返回数据格式无效');
                }
                
                return {
                    text: data.content,
                    author: data.author
                };
            } catch (error) {
                console.warn(`API获取失败 (${this.apiFailureCount + 1}/${this.maxApiFailures}):`, error.message);
                return null; // 返回null表示失败，由调用方处理
            }
        }
        
        // 获取本地名言
        getLocalQuote() {
            // 筛选未使用过的本地名言
            const availableQuotes = quotes.filter(quote => 
                !this.quoteHistory.includes(quote.text)
            );
            
            if (availableQuotes.length === 0) {
                // 本地名言用尽，重置历史记录
                this.quoteHistory = [];
                console.log('本地名言已用尽，重置历史记录');
                return quotes[Math.floor(Math.random() * quotes.length)];
            }
            
            const randomIndex = Math.floor(Math.random() * availableQuotes.length);
            return availableQuotes[randomIndex];
        }
        
        // 显示加载状态
        showLoading() {
            if (!this.container) return;
            this.container.innerHTML = '<p class="loading">正在加载名言...</p>';
        }
        
        // 显示错误状态
        showError(message) {
            if (!this.container) return;
            this.container.innerHTML = `<p class="error">${message}</p>`;
        }
        
        // 显示名言
        async displayQuote() {
            if (!this.container || this.isLoading) return;
            
            this.isLoading = true;
            this.showLoading();
            
            try {
                this.currentQuote = await this.getRandomQuote();
                
                if (this.currentQuote.text) {
                    this.quoteHistory.push(this.currentQuote.text);
                    this.saveQuoteHistory();
                    
                    // 判断来源（API还是本地）
                    const isFromApi = this.apiFailureCount === 0;
                    const sourceIndicator = isFromApi ? 
                        '<span class="quote-source">📡 在线名言</span>' : 
                        '<span class="quote-source">📚 本地名言</span>';
                    
                    const quoteHTML = `
                        <div class="quote-container">
                            <blockquote class="quote-text">"${this.currentQuote.text}"</blockquote>
                            <cite class="quote-author">— ${this.currentQuote.author}</cite>
                            ${sourceIndicator}
                        </div>
                    `;
                    
                    this.container.innerHTML = quoteHTML;
                    this.animateQuote();
                }
            } catch (error) {
                console.error('显示名言时出错:', error);
                this.showError('获取名言失败，请稍后重试');
            } finally {
                this.isLoading = false;
            }
        }
        
        // 动画效果
        animateQuote() {
            const container = this.container.querySelector('.quote-container');
            if (container) {
                container.style.opacity = '0';
                container.style.transform = 'translateY(20px)';
                
                setTimeout(() => {
                    container.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                    container.style.opacity = '1';
                    container.style.transform = 'translateY(0)';
                }, 100);
            }
        }
        
        // 保存历史记录
        saveQuoteHistory() {
            localStorage.setItem('quoteHistory', JSON.stringify(this.quoteHistory));
        }
        
        // 加载历史记录
        loadQuoteHistory() {
            const saved = localStorage.getItem('quoteHistory');
            return saved ? JSON.parse(saved) : [];
        }
        
        // 更新名言（用户主动触发时重置API失败计数）
        async updateQuote(isUserTriggered = false) {
            if (isUserTriggered) {
                this.apiFailureCount = 0; // 用户主动触发时重置失败计数
                console.log('用户主动更新名言，重置API失败计数');
            }
            await this.displayQuote();
        }
        
        // 获取当前状态信息（调试用）
        getStatus() {
            return {
                apiFailureCount: this.apiFailureCount,
                maxApiFailures: this.maxApiFailures,
                historyLength: this.quoteHistory.length,
                isUsingApi: this.apiFailureCount === 0
            };
        }
    }
    
    // 初始化名言功能
    async function initQuotes() {
        const quoteContainer = document.getElementById('quote-display');
        if (quoteContainer) {
            const quoteManager = new QuoteManager('quote-display');
            await quoteManager.displayQuote();
            
            // 每小时更新一次名言
            setInterval(async () => await quoteManager.updateQuote(), 3600000);
            
            // 暴露全局接口
            window.quoteManager = quoteManager;
        }
    }
    
    // 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', initQuotes);
})();