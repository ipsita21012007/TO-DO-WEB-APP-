require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple in-memory database for demo
let users = [];
let tasks = [];
let currentId = 1;

// Auth routes
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    
    // Check if user exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    // Create user (in real app, hash password)
    const newUser = {
        id: currentId++,
        name,
        email,
        password // In real app, this would be hashed
    };
    
    users.push(newUser);
    
    res.status(201).json({
        message: 'User created successfully',
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        }
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
    }
    
    res.json({
        message: 'Login successful',
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

// Task routes
app.get('/api/tasks/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const userTasks = tasks.filter(task => task.userId === userId);
    res.json(userTasks);
});

app.post('/api/tasks', (req, res) => {
    const { userId, text } = req.body;
    
    const newTask = {
        id: currentId++,
        userId,
        text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    const { text, completed } = req.body;
    
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }
    
    tasks[taskIndex] = {
        ...tasks[taskIndex],
        text: text || tasks[taskIndex].text,
        completed: completed !== undefined ? completed : tasks[taskIndex].completed
    };
    
    res.json(tasks[taskIndex]);
});

app.delete('/api/tasks/:id', (req, res) => {
    const taskId = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }
    
    tasks.splice(taskIndex, 1);
    res.json({ message: 'Task deleted successfully' });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'Server is running!',
        users: users.length,
        tasks: tasks.length
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
});