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
        }
        
        // 获取随机名言（本地 + API备用）
        async getRandomQuote() {
            // 先尝试本地名言
            const availableQuotes = quotes.filter(quote => 
                !this.quoteHistory.includes(quote.text)
            );
            
            if (availableQuotes.length > 0) {
                const randomIndex = Math.floor(Math.random() * availableQuotes.length);
                return availableQuotes[randomIndex];
            }
            
            // 本地名言用尽，尝试API
            return await this.fetchQuoteFromAPI();
        }
        
        // 从API获取名言
        async fetchQuoteFromAPI() {
            try {
                const response = await fetch('https://api.quotable.io/random');
                if (!response.ok) throw new Error('API请求失败');
                
                const data = await response.json();
                return {
                    text: data.content,
                    author: data.author
                };
            } catch (error) {
                console.warn('API获取失败，使用备用名言:', error);
                // API失败时使用备用名言
                return {
                    text: "失败是成功之母，每一次挫折都是成长的机会。",
                    author: "中国谚语"
                };
            }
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
                    
                    const quoteHTML = `
                        <div class="quote-container">
                            <blockquote class="quote-text">"${this.currentQuote.text}"</blockquote>
                            <cite class="quote-author">— ${this.currentQuote.author}</cite>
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
        
        // 更新名言
    async updateQuote() {
        await this.displayQuote();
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