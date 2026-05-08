
const MessageModel = require('../Models/MessagesModel');
const NotificationModel = require('../Models/NotificationModel');
const { getTenantModel } = require("../Middlewares/getModelOfEachDB");
const { sendNotificationClient,sendNotificationClientMessage } = require('../config/socket')


const sendMessage = async (req, res) => {
  try {
    const { senderId, senderModel, receiverId, receiverModel, message, sender_name,
      reciever_name, image_reciever, image_sender, schoolId } = req.body;
    const Notification = await getTenantModel(schoolId, "NotificationModel", NotificationModel);
    const Message = await getTenantModel(schoolId, "MessageModel", MessageModel);
    const messagerie = await Message.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
      //$or: [
      //  {
      // sender: senderId,
      // receiver: receiverId,
      //   },
      //   {
      //     sender: receiverId,
      //     receiver: senderId,
      //   }
      // ]
    })
    if (messagerie) {
      messagerie.messages.push(message)
      messagerie.save()
      res.status(201).json({
        //messagerie: "messages ajoutés à la discussion avec succès",
        "discussion": messagerie.messages
      }
      )
    } else {
      var messages_list = []
      messages_list.push(message)
      const response_create = await Message.create({
        schoolId: schoolId,
        sender: senderId,
        sender_name,
        senderModel,
        receiver: receiverId,
        reciever_name,
        receiverModel,
        image_reciever,
        image_sender,
        messages: messages_list
      });
      sendNotificationClient(receiverId,response_create)
    }
    //on peut pas savoir le contenu du messages si ils parle du premiers fils ou le deuxième
    if (senderModel == "admins") {
      const response_notif = Notification.create({
        ID: "N007",
        schoolId,
        code_classe: "none",
        sender_name,
        event: "Message de l’établissement",
        content: {
          //les informations nécessaire pour lire un message
          senderId,
          senderModel,
          receiverId,
          receiverModel,
        },
        recipient: receiverId,
      })

      sendNotificationClientMessage(receiverId,response_notif)

    } else if (senderModel !== "admins") {
      const response_notif = await Notification.create({
        ID: "N011",
        schoolId,
        code_classe: "none",
        event: "Message de reçu",
        sender_name,
        content: {
          //les informations nécessaire pour lire un message
          sender_name,
          senderId,
          senderModel,
          receiverId,
          receiverModel,
        },
        recipient: receiverId,
      })
      sendNotificationClientMessage(receiverId,response_notif)
    }

    //console.log('response_create',response_create)
    res.status(201).json(response_create);
  } catch (error) {
    res.status(400).json({
      err: error.message,
      message: "une erreur s'est produite"
    });
  }
}
//ouvrir une conversation spécifique
const readMessages = async (req, res) => {
  try {
    const {schoolId} = req.params;
    const { senderId, senderModel, receiverId, receiverModel } = req.body;
    const Message = await getTenantModel(schoolId, "MessageModel", MessageModel);
    const response = await Message.findOne({
      $or: [
        {
          sender: senderId,
          //senderModel: senderModel,
          receiver: receiverId,
          //receiverModel: receiverModel
        },
        {
          sender: receiverId,
          //  senderModel: receiverModel,
          receiver: senderId,
          //receiverModel: senderModel
        }
      ]
    }).sort('createdAt');

    //identity od sender and reciever 

    //update the status of message to "lu" 
    if (!response) res.status(400).json('aucun message trouvé')

    response.messages.forEach((message) => {
      if (message.sender !== senderId) {
        message.read = true
      }
    }

    )
    response.save()
    res.status(200).json(response);



  } catch (error) {
    res.status(404).json(error.message);
  }
}
//les messages non lu concernent toutes les conversations de la personne 
const getunReadMessages = async (req, res) => {
  try {
 const {schoolId} = req.params;
    const { senderId, senderModel } = req.body;
    const Message = await getTenantModel(schoolId, "MessageModel", MessageModel);
    // on récupère toutes les conversation de la personne 
    const response = await Message.find({
      $or: [
        {
          sender: senderId,
          //senderModel: senderModel,
          //receiver: receiverId,
          // receiverModel: receiverModel
        },
        {
          //sender: receiverId,
          // senderModel: receiverModel,
          receiver: senderId,
          // receiverModel: senderModel
        }
      ]
    }).sort('createdAt');
    //update the status of message to "lu" 
    var non_lu = []
    const un_read = response.map(conversation => {
      non_lu = conversation.messages.filter((message) =>
      //on récupère que les message envoyé par l'autre partie
      {
        return (message.read == false && message.sender !== senderId)
      }

      )
      return ({
        _id_disussion: conversation._id,
        non_lu: non_lu
      })

    });


    res.status(200).json({
      //messages_nonlu: non_lu
      un_read
    });

  } catch (error) {
    res.status(404).json(error.message);
  }

}
const getDiscussionByID = async (req, res) => {
  try {
    const { id, schoolId } = req.params;
    const Message = await getTenantModel(schoolId, "MessageModel", MessageModel);
    const { senderId } = req.body;
    const discussion = await Message.findOne({ _id: id });

    if (!discussion) {
      return res.status(404).json({ error: "discussion non trouvée" });
    }
    discussion.messages.forEach((message) => {
      if (message.sender !== senderId) {
        message.read = true
      }
    }
    )
    discussion.save()


    res.status(200).json({ discussion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
//fonction "aide" pour trier les messages non lu par date
function sortMessagesByTime(messages) {
  messages.sort((a, b) => new Date(b.time) - new Date(a.time));
  return messages
}

const getAllDiscussion = async (req, res) => {
  try {
    const { senderId,schoolId } = req.params;
    const Message = await getTenantModel(schoolId, "MessageModel", MessageModel);
    //ce n'est pas pratique d'ajouter les models pour idenifier les jointures les discussion peuvent être avec n'importe quel rôle parent-prof parent-admin .... 

    const discussions = await Message.find({
      $or: [
        { sender: senderId },
        { receiver: senderId }
      ]
    });
    var last_message_non_lu = {};
    const processed_discussion = discussions.map((discu) => {
      var messages_total = discu.messages.filter((msg) => msg.sender !== senderId)
       var messages_non_lu = discu.messages.filter((msg) => msg.sender !== senderId && msg.read==false)
      if (messages_total) {
        last_message_non_lu = sortMessagesByTime(messages_total)[0];
      }
      var interlocuteur_identity = discu.sender !== senderId ? {
        _id_disussion: discu._id,
        name: discu.sender_name,
        image: discu.image_sender,
        model: discu.senderModel,
      } : {
        _id_disussion: discu._id,
        name: discu.reciever_name,
        image: discu.image_reciever,
        model: discu.receiverModel
      };

      //find all information about interlocuteur (l'interlocuteur peut appartenir à n'importe quelle collection)
      return {
        interlocuteur_identity: interlocuteur_identity,
        last_message_non_lu: last_message_non_lu,
        nombre_messages_non_lu: messages_non_lu.length,

      }

    })

    if (!discussions) {
      return res.status(404).json({ error: "discussions non trouvée" });
    }
    res.status(200).json({ processed_discussion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}





module.exports = {
  sendMessage,
  readMessages,
  getunReadMessages,
  getDiscussionByID,
  getAllDiscussion

}