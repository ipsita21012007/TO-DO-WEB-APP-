// DOM Elements
const authSection = document.getElementById('authSection');
const appContent = document.getElementById('appContent');
const userInfo = document.getElementById('userInfo');
const userName = document.getElementById('userName');
const userAvatar = document.getElementById('userAvatar');
const loginBtn = document.getElementById('loginBtn');
const showRegister = document.getElementById('showRegister');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const completedList = document.getElementById('completedList');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const pendingTasks = document.getElementById('pendingTasks');
const API_BASE_URL = 'http://localhost:5000/api';
// Sample user data
let currentUser = null;
let tasks = [];

// Initialize the app
function initApp() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showAppContent();
    }
    
    // Load tasks from localStorage
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
        updateStats();
    }
    
    // Set up event listeners
    setupEventListeners();
}

// Set up all event listeners
function setupEventListeners() {
    loginBtn.addEventListener('click', handleLogin);
    showRegister.addEventListener('click', handleRegister);
    addTaskBtn.addEventListener('click', addNewTask);
    taskInput.addEventListener('keypress', handleTaskInputKeypress);
    
    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', handleTabSwitch);
    });
}

// Handle user login
async function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (email && password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data.user;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                showAppContent();
                loadTasksFromBackend();
                showNotification('Login successful!', 'success');
            } else {
                showNotification(data.error, 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showNotification('Login failed. Please try again.', 'error');
        }
    } else {
        showNotification('Please enter both email and password', 'error');
    }
}
// Load tasks from backend
async function loadTasksFromBackend() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${currentUser.id}`);
        if (response.ok) {
            tasks = await response.json();
            renderTasks();
            updateStats();
        }
    } catch (error) {
        console.error('Error loading tasks:', error);
        // Fallback to local storage
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
            renderTasks();
            updateStats();
        }
    }
}
// Handle registration
function handleRegister(e) {
    e.preventDefault();
    showNotification('Registration would be implemented with a backend', 'info');
}

// Show app content after login
function showAppContent() {
    authSection.classList.add('hidden');
    appContent.classList.remove('hidden');
    userInfo.classList.remove('hidden');
    userName.textContent = currentUser.name;
    userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
}

// Add new task
async function addNewTask() {
    const taskText = taskInput.value.trim();
    if (taskText && currentUser) {
        try {
            const response = await fetch(`${API_BASE_URL}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    text: taskText
                }),
            });
            
            if (response.ok) {
                const newTask = await response.json();
                tasks.push(newTask);
                renderTasks();
                updateStats();
                taskInput.value = '';
                showNotification('Task added successfully!', 'success');
            }
        } catch (error) {
            console.error('Error adding task:', error);
            // Fallback to local storage
            const newTask = {
                id: Date.now(),
                text: taskText,
                completed: false,
                createdAt: new Date().toISOString()
            };
            tasks.push(newTask);
            saveTasks();
            renderTasks();
            updateStats();
            taskInput.value = '';
            showNotification('Task added (offline mode)', 'info');
        }
    } else {
        showNotification('Please enter a task', 'error');
    }
}

// Handle Enter key in task input
function handleTaskInputKeypress(e) {
    if (e.key === 'Enter') {
        addNewTask();
    }
}

// Toggle task completion
function toggleTaskCompletion(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
        
        const message = task.completed ? 'Task completed!' : 'Task marked as pending';
        showNotification(message, 'success');
    }
}

// Delete task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        updateStats();
        showNotification('Task deleted successfully!', 'success');
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render tasks to the DOM
function renderTasks() {
    taskList.innerHTML = '';
    completedList.innerHTML = '';
    
    tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        
        if (task.completed) {
            completedList.appendChild(taskElement);
        } else {
            taskList.appendChild(taskElement);
        }
    });
    
    // Show messages if no tasks
    if (taskList.children.length === 0) {
        taskList.innerHTML = '<p style="text-align: center; color: var(--gray); padding: 20px;">No tasks yet. Add one above!</p>';
    }
    
    if (completedList.children.length === 0) {
        completedList.innerHTML = '<p style="text-align: center; color: var(--gray); padding: 20px;">No completed tasks yet.</p>';
    }
}

// Create task element
function createTaskElement(task) {
    const taskElement = document.createElement('li');
    taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    const date = new Date(task.createdAt);
    const formattedDate = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
    
    taskElement.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
             onclick="toggleTaskCompletion(${task.id})">
            ${task.completed ? '<i class="fas fa-check"></i>' : ''}
        </div>
        <div class="task-content">
            <div class="task-title">${task.text}</div>
            <div class="task-meta">
                <span><i class="far fa-calendar"></i> ${formattedDate}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="btn btn-danger btn-sm" onclick="deleteTask(${task.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return taskElement;
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

// Handle tab switching
function handleTabSwitch() {
    const tabId = this.getAttribute('data-tab');
    
    tabs.forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    
    tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabId}Tab`) {
            content.classList.add('active');
        }
    });
}

// Show notification
function showNotification(message, type) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease;
        }
        .notification-success { background: var(--success); }
        .notification-error { background: var(--danger); }
        .notification-info { background: var(--primary); }
        .notification button {
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);