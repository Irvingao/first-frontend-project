// 任务管理功能模块
(function() {
    'use strict';
    
    // 任务类
    class Task {
        constructor(id, title, completed = false) {
            this.id = id;
            this.title = title;
            this.completed = completed;
            this.createdAt = new Date();
        }
    }
    
    // 任务管理器
    class TaskManager {
        constructor(storageKey = 'dailyTasks') {
            this.storageKey = storageKey;
            this.tasks = this.loadTasks();
            this.taskInput = null;
            this.taskList = null;
            this.addBtn = null;
        }
        
        // 初始化
        init() {
            this.taskInput = document.getElementById('taskInput');
            this.taskList = document.getElementById('taskList');
            this.addBtn = document.getElementById('addBtn');
            
            if (this.taskList) {
                this.renderTasks();
            }
            
            if (this.taskInput && this.addBtn) {
                this.setupEventListeners();
            }
        }
        
        // 设置事件监听器
        setupEventListeners() {
            // 添加按钮点击事件
            this.addBtn.addEventListener('click', () => {
                this.addTask();
            });
            
            // 输入框回车事件
            this.taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask();
                }
            });
        }
        
        // 添加任务
        addTask() {
            const title = this.taskInput.value.trim();
            
            if (!title) {
                alert('请输入任务内容！');
                return;
            }
            
            const task = new Task(
                Date.now(),
                title
            );
            
            this.tasks.unshift(task);
            this.saveTasks();
            this.renderTasks();
            this.taskInput.value = '';
            this.taskInput.focus();
        }
        
        // 删除任务
        deleteTask(taskId) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.renderTasks();
        }
        
        // 切换任务状态（完成/未完成）
        toggleTask(taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                this.saveTasks();
                this.renderTasks();
                
                // 如果任务被标记为完成，延迟1秒后自动移除
                if (task.completed) {
                    setTimeout(() => {
                        this.deleteTask(taskId);
                    }, 1000);
                }
            }
        }
        
        // 渲染任务列表
        renderTasks() {
            if (!this.taskList) return;
            
            const tasksHTML = this.tasks.map(task => {
                const completedClass = task.completed ? 'completed' : '';
                
                return `
                    <li class="task-item ${completedClass}" data-task-id="${task.id}">
                        <div class="task-content">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="taskManager.toggleTask(${task.id})" 
                                   class="task-checkbox">
                            <span class="task-text">${task.title}</span>
                        </div>
                        <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">删除</button>
                    </li>
                `;
            }).join('');
            
            this.taskList.innerHTML = tasksHTML || '<p class="no-tasks">暂无任务</p>';
        }
        
        // 保存到本地存储
        saveTasks() {
            localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
        }
        
        // 从本地存储加载
        loadTasks() {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const tasksData = JSON.parse(saved);
                return tasksData.map(task => Object.assign(new Task(), task));
            }
            return [];
        }
        
        // 获取统计信息
        getStats() {
            const total = this.tasks.length;
            const completed = this.tasks.filter(t => t.completed).length;
            const pending = total - completed;
            
            return { total, completed, pending };
        }
    }
    
    // 初始化任务管理功能
    function initTasks() {
        const taskManager = new TaskManager();
        taskManager.init();
        
        // 暴露全局接口
        window.taskManager = taskManager;
    }
    
    // 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', initTasks);
})();