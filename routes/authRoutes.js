const express = require('express')
const router = express.Router()
const passport = require('passport')
const userController = require('../controller/userController')
const { verifyToken, authorize } = require('../middleware/auth')

// Google OAuth routes
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }))

router.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/auth/failure' }),
    userController.handleOAuthCallback
)

router.get('/auth/failure', (req, res) => {
    return res.status(401).json({
        success: false,
        message: 'Authentication failed'
    })
})

// User profile routes
router.get('/profile', verifyToken, userController.getCurrentUser)

router.get('/users/:userId', verifyToken, userController.getUserById)

// Admin routes
router.get('/users', verifyToken, authorize(['admin']), userController.getAllUsers)

router.post('/promote', verifyToken, authorize(['admin']), userController.promoteUser)

module.exports = router
