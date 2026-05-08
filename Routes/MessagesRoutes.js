const express =require("express");
const router=express.Router();
const MessagesControllers=require('../Controllers/MessagesControllers');

router.post('/messages/:schoolId',MessagesControllers.sendMessage)
router.post('/messages/:id/:schoolId',MessagesControllers.getDiscussionByID)
router.post('/read-messages/:schoolId',MessagesControllers.readMessages)
router.post('/unread-messages/:schoolId', MessagesControllers.getunReadMessages)
router.get('/messages/:senderId/:schoolId', MessagesControllers.getAllDiscussion)


module.exports=router;