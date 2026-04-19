require('dotenv').config()
require('./config/database')
const express = require('express')
const PORT = process.env.PORT
const express_session = require('express-session')
const passport = require('passport')


const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')

const app = express()
app.use(express.json())

app.use(express_session({
    secret: process.env.SESSION_SECRET ,
    resave: false,
    saveUninitialized: false,
}))

require('./middleware/passport')
app.use(passport.initialize())
app.use(passport.session())

app.use('/api/auth', authRoutes)
app.use('/api', taskRoutes)


app.listen(PORT, () => {
    console.log(`App is listening on port ${PORT}`)
    
})

module.exports = app



