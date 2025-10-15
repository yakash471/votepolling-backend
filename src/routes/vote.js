const express = require("express");
const router = express.Router();    

const Vote = require("../models/Vote");
const Poll = require("../models/Poll");
// Cast a vote
router.post("/", async (req, res) => {
    const { pollId, option, userId } = req.body;
    try {       
        const poll = await Poll.find
ById(pollId);           
        if (!poll) {
            return res.status(404).json({ message: "Poll not found" });
        }   
        const existingVote = await Vote.findOne({ poll: pollId, votedBy: userId });
        if (existingVote) {
            return res.status(400).json({ message: "You have already voted in this poll" });
        }
        const newVote = new Vote({ poll: pollId, option, votedBy: userId });
        await newVote.save();
        const pollOption = poll.options.find(opt => opt.option === option);
        if (pollOption) {
            pollOption.votes += 1;
            await poll.save();
        }
        res.status(201).json({ message: "Vote cast successfully", vote: newVote });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;    
// Get votes for a specific poll
router.get("/poll/:pollId", async (req, res) => {
    try {
        const votes = await Vote.find({ poll: req.params.pollId }).populate('votedBy', 'username email');
        res.json(votes);
    }   
    catch (error) {
        res.status(500).json({ message: "Server error" });
    }       
});
// Get all votes
router.get("/", async (req, res) => {
    try {
        const votes = await Vote.find().populate('poll', 'question').populate('votedBy', 'username email');
        res.json(votes);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// Get a specific vote
router.get("/:id", async (req, res) => {
    try {
        const vote = await Vote.findById(req.params.id).populate('poll', 'question').populate('votedBy', 'username email');
        if (!vote) {
            return res.status(404).json({ message: "Vote not found" });
        }   
        res.json(vote);
    }   
    catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// Delete a vote
router.delete("/:id", async (req, res) => { 
    try {
        const vote = await Vote.findById(req.params.id);
        if (!vote) {
            return res.status(404).json({ message: "Vote not found" });
        }
        const poll = await Poll.findById(vote.poll);
        if (poll) { 
            const pollOption = poll.options.find(opt => opt.option === vote.option);
            if (pollOption && pollOption.votes > 0) {
                pollOption.votes -= 1;
                await poll.save();
            }   
        }   
        await vote.remove();
        res.json({ message: "Vote deleted successfully" }); 
    } catch (error) {   
        res.status(500).json({ message: "Server error" });
    }   
});

module.exports = router;
// Update a vote
router.put("/:id", async (req, res) => {
    const { option } = req.body;


    try {
        const vote = await Vote.findById(req.params.id);

        if (!vote) {    
            return res.status(404).json({ message: "Vote not found" });
        }   
        const poll = await Poll.findById(vote.poll);
        if (!poll) {
            return res.status(404).json({ message: "Associated poll not found" });
        }   
        const oldOption = vote.option;
        vote.option = option || vote.option;
        await vote.save();
        if (oldOption !== option) {
            const oldPollOption = poll.options.find(opt => opt.option === oldOption);
            const newPollOption = poll.options.find(opt => opt.option === option);
            if (oldPollOption && oldPollOption.votes > 0) {
                oldPollOption.votes -= 1;
            }
            if (newPollOption) {
                newPollOption.votes += 1;
            }
            await poll.save();
        }
        res.json({ message: "Vote updated successfully", vote });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
module.exports = router;

