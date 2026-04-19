const passport = require('passport')
const GoogleStrategy = require('passport-google-oauth20').Strategy
const jwt = require('jsonwebtoken')
const userModel = require('../model/userModel')

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  },
  async(accessToken, refreshToken, profile, cb) => {
    try {
        console.log('Google Profile:', profile)
        
        let user = await userModel.findOne({ email: profile.emails[0].value })
        
        // Create new user if doesn't exist (defaults to employee role)
        if (!user) {
            user = new userModel({
                fullName: `${profile.name.givenName} ${profile.name.familyName}`,
                email: profile.emails[0].value,
                googleId: profile.id,
                profilePicture: profile.photos[0]?.value,
                role: 'employee' // Default role for first login
            })
            await user.save()
            console.log('New user created:', user)
        } else {
            // Update googleId if not already set
            if (!user.googleId) {
                user.googleId = profile.id
                await user.save()
            }
        }

        return cb(null, user)
    } catch (error) {
        console.error('Google OAuth error:', error)
        return cb(error, null)
    }
  }
))

passport.serializeUser((user, cb) => {
    cb(null, user.id)
})

passport.deserializeUser(async (id, cb) => {
    try {
        const user = await userModel.findById(id)
        if (!user) {
            return cb(new Error('User not found'), null)
        }
        cb(null, user)
    } catch (error) {
        cb(error, null)
    }
})

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role,
            fullName: user.fullName
        },
        process.env.JWT_SECRET || 'taskmanager-secret',
        { expiresIn: '7d' }
    )
}

module.exports = { generateToken }

const loginProfile = passport.authenticate('google', {failureRedirect: '/login'})


module.exports = {passport, profile, loginProfile}