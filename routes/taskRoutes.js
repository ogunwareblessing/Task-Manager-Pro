const express = require('express')
const router = express.Router()
const taskController = require('../controller/taskController')
const { verifyToken, authorize } = require('../middleware/auth')

// All authenticated users can view all tasks
router.get('/tasks', verifyToken, taskController.getAllTasks)

// All authenticated users can view their assigned tasks
router.get('/my-tasks', verifyToken, taskController.getMyTasks)

// View task by ID (all authenticated users)
router.get('/tasks/:taskId', verifyToken, taskController.getTaskById)

// Only managers and admins can create tasks
router.post('/tasks', verifyToken, authorize(['manager', 'admin']), taskController.createTask)

// Only managers and admins can update tasks
router.put('/tasks/:taskId', verifyToken, authorize(['manager', 'admin']), taskController.updateTask)

// Only managers and admins can assign tasks
router.post('/tasks/assign', verifyToken, authorize(['manager', 'admin']), taskController.assignTask)

// Only admins can delete tasks
router.delete('/tasks/:taskId', verifyToken, authorize(['admin']), taskController.deleteTask)

module.exports = router
