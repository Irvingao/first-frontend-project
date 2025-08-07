// 任务管理功能模块
(function() {
    'use strict';
    
    // 任务类
    class Task {
        constructor(id, title, description, priority, dueDate) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.priority = priority; // high, medium, low
            this.dueDate = dueDate;
            this.completed = false;
            this.createdAt = new Date();
        }
    }
    
    // 任务管理器
    class TaskManager {
        constructor(storageKey = 'dailyTasks') {
            this.storageKey = storageKey;
            this.tasks = this.loadTasks();
            this.taskContainer = null;
            this.taskForm = null;
        }
        
        // 初始化
        init(containerId, formId) {
            this.taskContainer = document.getElementById(containerId);
            this.taskForm = document.getElementById(formId);
            
            if (this.taskContainer) {
                this.renderTasks();
            }
            
            if (this.taskForm) {
                this.setupFormListener();
            }
        }
        
        // 设置表单监听器
        setupFormListener() {
            this.taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTask();
            });
        }
        
        // 添加任务
        addTask() {
            const title = document.getElementById('task-title').value.trim();
            const description = document.getElementById('task-description').value.trim();
            const priority = document.getElementById('task-priority').value;
            const dueDate = document.getElementById('task-due-date').value;
            
            if (!title) {
                alert('请输入任务标题！');
                return;
            }
            
            const task = new Task(
                Date.now(),
                title,
                description,
                priority,
                dueDate
            );
            
            this.tasks.unshift(task);
            this.saveTasks();
            this.renderTasks();
            this.taskForm.reset();
        }
        
        // 删除任务
        deleteTask(taskId) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.renderTasks();
        }
        
        // 切换任务状态
        toggleTask(taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                this.saveTasks();
                this.renderTasks();
            }
        }
        
        // 渲染任务列表
        renderTasks() {
            if (!this.taskContainer) return;
            
            const tasksHTML = this.tasks.map(task => {
                const priorityClass = `priority-${task.priority}`;
                const completedClass = task.completed ? 'completed' : '';
                const dueDateFormatted = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '无截止日期';
                
                return `
                    <div class="task-item ${priorityClass} ${completedClass}" data-task-id="${task.id}">
                        <div class="task-content">
                            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                                   onchange="taskManager.toggleTask(${task.id})">
                            <div class="task-details">
                                <h4 class="task-title">${task.title}</h4>
                                <p class="task-description">${task.description}</p>
                                <div class="task-meta">
                                    <span class="task-due-date">截止日期: ${dueDateFormatted}</span>
                                    <span class="task-priority-badge">${this.getPriorityText(task.priority)}</span>
                                </div>
                            </div>
                        </div>
                        <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">删除</button>
                    </div>
                `;
            }).join('');
            
            this.taskContainer.innerHTML = tasksHTML || '<p class="no-tasks">暂无任务</p>';
        }
        
        // 获取优先级文本
        getPriorityText(priority) {
            const map = {
                'high': '高优先级',
                'medium': '中优先级',
                'low': '低优先级'
            };
            return map[priority] || priority;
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
        taskManager.init('task-list', 'task-form');
        
        // 暴露全局接口
        window.taskManager = taskManager;
        
        // 更新统计信息
        function updateStats() {
            const stats = taskManager.getStats();
            const statsContainer = document.getElementById('task-stats');
            if (statsContainer) {
                statsContainer.innerHTML = `
                    <div class="stat-item">
                        <span class="stat-number">${stats.total}</span>
                        <span class="stat-label">总任务</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${stats.completed}</span>
                        <span class="stat-label">已完成</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${stats.pending}</span>
                        <span class="stat-label">待完成</span>
                    </div>
                `;
            }
        }
        
        // 监听任务变化，更新统计
        const originalRenderTasks = taskManager.renderTasks.bind(taskManager);
        taskManager.renderTasks = function() {
            originalRenderTasks();
            updateStats();
        };
        
        // 初始更新统计
        updateStats();
    }
    
    // 页面加载完成后初始化
    document.addEventListener('DOMContentLoaded', initTasks);
})();