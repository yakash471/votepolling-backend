const express = require("express");
const router = express.Router();
const Poll = require("../models/Poll");


// Create a new poll (Admin only)
router.post("/create", async (req, res) => {
    const { question, options, createdBy } = req.body;
    try {

        const newPoll = new Poll({
            question,
            options: options.map((opt) => ({ option: opt })),
            createdBy
        });
        await newPoll.save();
        res.status(201).json({ message: "Poll created successfully", poll: newPoll });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all polls
router.get("/", async (req, res) => {
    try {
        const polls = await Poll.find().populate('createdBy', 'username email');
        res.json(polls);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// Get a specific poll
router.get("/:id", async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id).populate('createdBy', 'username email');
        if (!poll) {
            return res.status(404).json({ message: "Poll not found" });
        }
        res.json(poll);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
// Update a poll (Admin only)
router.put("/:id", async (req, res) => {
    const { question, options } = req.body;
    try {
        const poll = await Poll.findById(req.params.id);

        if (!poll) {
            return res.status(404).json({ message: "Poll not found" });
        }
        poll.question = question || poll.question;
        if (options) {
            poll.options = options.map((opt) => ({ option: opt, votes: 0 }));
        }
        await poll.save();
        res.json({ message: "Poll updated successfully", poll });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }

    // Delete a poll (Admin only)
    router.delete("/:id", async (req, res) => {
        try {
            const poll = await Poll.findByIdAndDelete(req.params.id);
            if (!poll) {
                return res.status(404).json({ message: "Poll not found" });
            }
            res.json({ message: "Poll deleted successfully" });
        } catch (error) {

            res.status(500).json({ message: "Server error" });
        }
    });
});

