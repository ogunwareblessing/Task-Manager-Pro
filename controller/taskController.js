const taskModel = require('../model/taskModel')
const userModel = require('../model/userModel')

const getAllTasks = async (req, res) => {
    try {
        const tasks = await taskModel.find()
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        return res.status(200).json({
            message: 'Tasks retrieved successfully',
            data: tasks
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving tasks',
            error: error.message
        })
    }
}

const getMyTasks = async (req, res) => {
    try {
        const tasks = await taskModel.find({ assignedTo: req.user.id })
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        return res.status(200).json({
            message: 'Your tasks retrieved successfully',
            data: tasks
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving your tasks',
            error: error.message
        })
    }
}
const createTask = async (req, res) => {
    try {
        const { taskName, description, priority, assignedTo } = req.body

        if (!taskName || !taskName.trim()) {
            return res.status(400).json({
                message: 'Task name is required'
            })
        }

        if (assignedTo) {
            const assignedUser = await userModel.findById(assignedTo)
            if (!assignedUser) {
                return res.status(404).json({
                    message: 'Assigned user not found'
                })
            }
        }

        const newTask = new taskModel({
            taskName: taskName.trim(),
            description: description || '',
            priority: priority || 'medium',
            createdBy: req.user.id,
            assignedTo: assignedTo || null
        })

        await newTask.save()
        
        
        await userModel.findByIdAndUpdate(req.user.id, {
            $push: { createdTasks: newTask._id }
        })

        
        if (assignedTo) {
            await userModel.findByIdAndUpdate(assignedTo, {
                $push: { assignedTasks: newTask._id }
            })
        }

        const populatedTask = await taskModel.findById(newTask._id)
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        return res.status(201).json({
            message: 'Task created successfully',
            data: populatedTask
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error creating task',
            error: error.message
        })
    }
}


const updateTask = async (req, res) => {
    try {
        const { taskId } = req.params
        const { taskName, description, status, priority, assignedTo } = req.body

        const task = await taskModel.findById(taskId)
        if (!task) {
            return res.status(404).json({

                message: 'Task not found'
            })
        }

        if (req.user.role === 'manager' && task.createdBy.toString() !== req.user.id) {
            return res.status(403).json({

                message: 'You can only update tasks you created'
            })
        }

        if (assignedTo && assignedTo !== task.assignedTo?.toString()) {
            const assignedUser = await userModel.findById(assignedTo)
            if (!assignedUser) {
                return res.status(404).json({
                    message: 'Assigned user not found'
                })
            }

            
            if (task.assignedTo) {
                await userModel.findByIdAndUpdate(task.assignedTo, {
                    $pull: { assignedTasks: taskId }
                })
            }
            await userModel.findByIdAndUpdate(assignedTo, {
                $push: { assignedTasks: taskId }
            })
        }

        const updateData = {}
        if (taskName) updateData.taskName = taskName.trim()
        if (description) updateData.description = description
        if (status) updateData.status = status
        if (priority) updateData.priority = priority
        if (assignedTo) updateData.assignedTo = assignedTo

        const updatedTask = await taskModel.findByIdAndUpdate(taskId, updateData, { new: true })
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        return res.status(200).json({
            message: 'Task updated successfully',
            data: updatedTask
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error updating task',
            error: error.message
        })
    }
}


const assignTask = async (req, res) => {
    try {
        const { taskId, userId } = req.body

        const task = await taskModel.findById(taskId)
        if (!task) {
            return res.status(404).json({

                message: 'Task not found'
            })
        }

        const user = await userModel.findById(userId)
        if (!user) {
            return res.status(404).json({

                message: 'User not found'
            })
        }

        if (task.assignedTo) {
            await userModel.findByIdAndUpdate(task.assignedTo, {
                $pull: { assignedTasks: taskId }
            })
        }

        task.assignedTo = userId
        await task.save()

        await userModel.findByIdAndUpdate(userId, {
            $push: { assignedTasks: taskId }
        })

        const updatedTask = await taskModel.findById(taskId)
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        return res.status(200).json({
            message: 'Task assigned successfully',
            data: updatedTask
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error assigning task',
            error: error.message
        })
    }
}

const deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params

        const task = await taskModel.findById(taskId)
        if (!task) {
            return res.status(404).json({

                message: 'Task not found'
            })
        }

    
        await userModel.findByIdAndUpdate(task.createdBy, {
            $pull: { createdTasks: taskId }
        })

        
        if (task.assignedTo) {
            await userModel.findByIdAndUpdate(task.assignedTo, {
                $pull: { assignedTasks: taskId }
            })
        }

        await taskModel.findByIdAndDelete(taskId)

        return res.status(200).json({
            message: 'Task deleted successfully'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error deleting task',
            error: error.message
        })
    }
}


const getTaskById = async (req, res) => {
    try {
        const task = await taskModel.findById(req.params.taskId)
            .populate('createdBy', 'fullName email role')
            .populate('assignedTo', 'fullName email role')

        if (!task) {
            return res.status(404).json({

                message: 'Task not found'
            })
        }

        return res.status(200).json({
            message: 'Task retrieved successfully',
            data: task
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving task',
            error: error.message
        })
    }
}

module.exports = {
    getAllTasks,
    getMyTasks,
    createTask,
    updateTask,
    assignTask,
    deleteTask,
    getTaskById
}
  