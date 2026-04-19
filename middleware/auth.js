const jwt = require('jsonwebtoken')

// Verify JWT token
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            })
        }

        const token = authHeader.split(' ')[1]
        
        jwt.verify(token, process.env.JWT_SECRET || 'taskmanager-secret', (err, decoded) => {
            if (err) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired token'
                })
            }
            
            req.user = decoded
            next()
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Authentication error',
            error: error.message
        })
    }
}

// Role-based authorization middleware
const authorize = (allowedRoles = []) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not authenticated'
                })
            }

            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied - insufficient permissions'
                })
            }

            next()
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Authorization error',
                error: error.message
            })
        }
    }
}

module.exports = { verifyToken, authorize }