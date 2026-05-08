const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  schoolId: {
    type: String,
    required: true
  },
  sender: {
    type: String,
    required: true
  },
  sender_name: {
    type: String,
    required: true
  },
  senderModel: {
    type: String,
    enum: ['teachers', 'parents', 'admins', 'students', 'Super Admin']
  },
  image_sender: {
    type: String,
    required: true
  },
  image_reciever: {
    type: String,
    required: true
  },
  receiver: {
    type: String,
    required: true
  },
  reciever_name: {
    type: String,
    required: true
  },
  receiverModel: {
    type: String,
    enum: ['teachers', 'parents', 'admins', 'students', 'Super Admin']
  },
  messages: [{
    sender: {
      type: String,
      required: true
    },
    sender_name: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    read: {
      type: Boolean,
      default: false
    },
    time: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'Message'
});

// module.exports = mongoose.model('Message', messageSchema);
module.exports = messageSchema;