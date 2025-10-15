const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()
const authRoutes = require('./routes/auth')
const { authenticateToken } = require('./middleware/authMiddleware')
const pollRoutes = require('./routes/poll')    
const userRoutes = require('./routes/auth') 
const voteRoutes = require('./routes/vote')

const app = express()   
const PORT = process.env.PORT || 8000

// Middleware
app.use(cors())
app.use(express.json())           
app.use('/api/auth',authRoutes)
app.use('/api/polls', authenticateToken, pollRoutes)  
app.use('/api/votes', authenticateToken, voteRoutes)         

app.get('/', (req, res) => {
    res.send('API is running...')
})
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`)
})

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('Connected to MongoDB')
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err.message)
})