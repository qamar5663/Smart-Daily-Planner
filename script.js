// DOM Elements
const taskTitleInput = document.getElementById('task-title');
const taskTimeInput = document.getElementById('task-time');
const addTaskBtn = document.getElementById('add-task-btn');
const tasksContainer = document.getElementById('tasks-container');
const totalCountSpan = document.getElementById('total-count');
const completedCountSpan = document.getElementById('completed-count');
const currentDateSpan = document.getElementById('current-date');
const currentYearSpan = document.getElementById('current-year');
const clearAllBtn = document.getElementById('clear-all-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// State
let tasks = JSON.parse(localStorage.getItem('dailyPlannerTasks')) || [];
let currentFilter = 'all';

// Initialize
function init() {
    updateCurrentDate();
    updateCurrentYear();
    loadTasks();
    setupEventListeners();
}

// Update current date
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    currentDateSpan.textContent = now.toLocaleDateString('en-US', options);
}

// Update current year
function updateCurrentYear() {
    currentYearSpan.textContent = new Date().getFullYear();
}

// Setup event listeners
function setupEventListeners() {
    addTaskBtn.addEventListener('click', addTask);
    taskTitleInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    clearAllBtn.addEventListener('click', clearAllTasks);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
}

// Add new task
function addTask() {
    const title = taskTitleInput.value.trim();
    const time = taskTimeInput.value;
    
    if (!title) {
        alert('Please enter a task title');
        taskTitleInput.focus();
        return;
    }
    
    if (!time) {
        alert('Please select a time');
        taskTimeInput.focus();
        return;
    }
    
    const newTask = {
        id: Date.now(),
        title,
        time,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    
    // Clear inputs
    taskTitleInput.value = '';
    taskTimeInput.value = '';
    taskTitleInput.focus();
    
    // Show success message
    showNotification('Task added successfully!');
}

// Toggle task completion
function toggleTaskCompletion(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    renderTasks();
}

// Delete task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
        showNotification('Task deleted!');
    }
}

// Clear all tasks
function clearAllTasks() {
    if (tasks.length === 0) {
        alert('No tasks to clear!');
        return;
    }
    
    if (confirm('Are you sure you want to delete ALL tasks? This cannot be undone.')) {
        tasks = [];
        saveTasks();
        renderTasks();
        showNotification('All tasks cleared!');
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('dailyPlannerTasks', JSON.stringify(tasks));
    updateStats();
}

// Load tasks from localStorage
function loadTasks() {
    renderTasks();
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    
    totalCountSpan.textContent = total;
    completedCountSpan.textContent = completed;
}

// Render tasks based on current filter
function renderTasks() {
    let filteredTasks = tasks;
    
    switch (currentFilter) {
        case 'pending':
            filteredTasks = tasks.filter(task => !task.completed);
            break;
        case 'completed':
            filteredTasks = tasks.filter(task => task.completed);
            break;
        default:
            filteredTasks = tasks;
    }
    
    updateStats();
    
    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list fa-3x"></i>
                <h3>No tasks found</h3>
                <p>${currentFilter === 'all' ? 'Add your first task to get started!' : 'No tasks match the selected filter'}</p>
            </div>
        `;
        return;
    }
    
    tasksContainer.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="toggleTaskCompletion(${task.id})">
                <span class="task-title">${task.title}</span>
                <span class="task-time">
                    <i class="fas fa-clock"></i> ${formatTime(task.time)}
                </span>
            </div>
            <div class="task-actions">
                <button class="delete-btn" onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Format time to 12-hour format
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize the app
document.addEventListener('DOMContentLoaded', init);

// Make functions globally available
window.toggleTaskCompletion = toggleTaskCompletion;
window.deleteTask = deleteTask;