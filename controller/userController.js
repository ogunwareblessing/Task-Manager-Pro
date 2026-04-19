const userModel = require('../model/userModel')
const { generateToken } = require('../middleware/passport')


const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.find().select('-__v').populate('assignedTasks').populate('createdTasks')
        
        return res.status(200).json({
            success: true,
            message: 'Users retrieved successfully',
            data: users
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error retrieving users',
            error: error.message
        })
    }
}


const getCurrentUser = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('-__v').populate('assignedTasks').populate('createdTasks')
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully',
            data: user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error retrieving user profile',
            error: error.message
        })
    }
}

const getUserById = async (req, res) => {
    try {
        const user = await userModel.findById(req.params.userId).select('-__v').populate('assignedTasks').populate('createdTasks')
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'User retrieved successfully',
            data: user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error retrieving user',
            error: error.message
        })
    }
}


const promoteUser = async (req, res) => {
    try {
        const { userId, newRole } = req.body

        if (!['admin', 'manager', 'employee'].includes(newRole)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role. Must be admin, manager, or employee'
            })
        }

        const user = await userModel.findByIdAndUpdate(
            userId,
            { role: newRole },
            { new: true }
        )

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: `User promoted to ${newRole} successfully`,
            data: user
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error promoting user',
            error: error.message
        })
    }
}

const handleOAuthCallback = (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication failed'
            })
        }

    
        const token = generateToken(req.user)

        return res.status(200).json({
            success: true,
            message: 'Authentication successful',
            token: token,
            user: {
                id: req.user._id,
                email: req.user.email,
                fullName: req.user.fullName,
                role: req.user.role,
                profilePicture: req.user.profilePicture
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error processing authentication',
            error: error.message
        })
    }
}

module.exports = {
    getAllUsers,
    getCurrentUser,
    getUserById,
    promoteUser,
    handleOAuthCallback
}
