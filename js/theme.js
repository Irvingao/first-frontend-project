// 主题切换功能模块
(function() {
    'use strict';
    
    // 主题配置
    const themes = {
        light: {
            name: '浅色主题',
            colors: {
                '--bg-primary': 'linear-gradient(135deg, #f3e5f5, #fce4ec)',
                '--bg-secondary': '#ffffff',
                '--text-primary': '#424242',
                '--text-secondary': '#01579b',
                '--accent-color': '#1976d2',
                '--border-color': '#e0e0e0',
                '--shadow-color': 'rgba(0,0,0,0.1)',
                '--hover-color': '#f5f5f5'
            }
        },
        dark: {
            name: '深色主题',
            colors: {
                '--bg-primary': 'linear-gradient(135deg, #1a1a2e, #16213e)',
                '--bg-secondary': '#0f3460',
                '--text-primary': '#e0e0e0',
                '--text-secondary': '#64b5f6',
                '--accent-color': '#90caf9',
                '--border-color': '#37474f',
                '--shadow-color': 'rgba(0,0,0,0.3)',
                '--hover-color': '#263238'
            }
        },
        blue: {
            name: '蓝色主题',
            colors: {
                '--bg-primary': 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
                '--bg-secondary': '#ffffff',
                '--text-primary': '#1565c0',
                '--text-secondary': '#0d47a1',
                '--accent-color': '#1976d2',
                '--border-color': '#90caf9',
                '--shadow-color': 'rgba(25,118,210,0.2)',
                '--hover-color': '#e3f2fd'
            }
        },
        green: {
            name: '绿色主题',
            colors: {
                '--bg-primary': 'linear-gradient(135deg, #e8f5e8, #c8e6c9)',
                '--bg-secondary': '#ffffff',
                '--text-primary': '#2e7d32',
                '--text-secondary': '#1b5e20',
                '--accent-color': '#4caf50',
                '--border-color': '#a5d6a7',
                '--shadow-color': 'rgba(76,175,80,0.2)',
                '--hover-color': '#e8f5e8'
            }
        }
    };
    
    class ThemeManager {
        constructor() {
            this.currentTheme = this.getStoredTheme() || 'light';
            this.init();
        }
        
        init() {
            this.applyTheme(this.currentTheme);
            this.createThemeToggle();
            this.bindKeyboardShortcuts();
        }
        
        // 应用主题
        applyTheme(themeName) {
            const theme = themes[themeName];
            if (!theme) return;
            
            const root = document.documentElement;
            Object.entries(theme.colors).forEach(([property, value]) => {
                root.style.setProperty(property, value);
            });
            
            this.currentTheme = themeName;
            this.storeTheme(themeName);
            this.updateThemeIndicator();
        }
        
        // 创建主题切换器
        createThemeToggle() {
            const themeToggle = document.createElement('div');
            themeToggle.className = 'theme-toggle';
            themeToggle.innerHTML = `
                <button class="theme-btn" id="theme-toggle-btn" title="切换主题">
                    <span class="theme-icon">🎨</span>
                </button>
                <div class="theme-dropdown" id="theme-dropdown">
                    ${Object.entries(themes).map(([key, theme]) => `
                        <div class="theme-option ${key === this.currentTheme ? 'active' : ''}" 
                             data-theme="${key}">
                            <span class="theme-preview" style="background: ${theme.colors['--bg-primary']}"></span>
                            ${theme.name}
                        </div>
                    `).join('')}
                </div>
            `;
            
            document.body.appendChild(themeToggle);
            this.bindToggleEvents();
        }
        
        // 绑定切换事件
        bindToggleEvents() {
            const toggleBtn = document.getElementById('theme-toggle-btn');
            const dropdown = document.getElementById('theme-dropdown');
            
            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.classList.toggle('show');
            });
            
            // 主题选择
            dropdown.addEventListener('click', (e) => {
                const option = e.target.closest('.theme-option');
                if (option) {
                    const theme = option.dataset.theme;
                    this.applyTheme(theme);
                    dropdown.classList.remove('show');
                }
            });
            
            // 点击外部关闭下拉菜单
            document.addEventListener('click', () => {
                dropdown.classList.remove('show');
            });
        }
        
        // 绑定键盘快捷键
        bindKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                // Alt + T 切换主题
                if (e.altKey && e.key === 't') {
                    e.preventDefault();
                    this.cycleTheme();
                }
            });
        }
        
        // 循环切换主题
        cycleTheme() {
            const themeKeys = Object.keys(themes);
            const currentIndex = themeKeys.indexOf(this.currentTheme);
            const nextIndex = (currentIndex + 1) % themeKeys.length;
            this.applyTheme(themeKeys[nextIndex]);
        }
        
        // 更新主题指示器
        updateThemeIndicator() {
            const options = document.querySelectorAll('.theme-option');
            options.forEach(option => {
                option.classList.toggle('active', option.dataset.theme === this.currentTheme);
            });
        }
        
        // 存储主题偏好
        storeTheme(theme) {
            localStorage.setItem('preferred-theme', theme);
        }
        
        // 获取存储的主题
        getStoredTheme() {
            return localStorage.getItem('preferred-theme');
        }
    }
    
    // 初始化主题管理器
    function initTheme() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.themeManager = new ThemeManager();
            });
        } else {
            window.themeManager = new ThemeManager();
        }
    }
    
    initTheme();
})();