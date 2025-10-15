const mongoose = require('mongoose')
const voteSchema = new mongoose.Schema({
    poll: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll', required: true },
    option: { type: String, required: true },
    votedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true })
module.exports = mongoose.model('Vote', voteSchema)
