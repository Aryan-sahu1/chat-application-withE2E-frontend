import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";
import { encryptMessage } from "../src/crypto/encrypt";
import { decryptMessage } from "../src/crypto/decrypt";
// import { encryptMessage } from "../crypto/encrypt";
// import { decryptMessage } from "../crypto/decrypt";
export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null)
    const [unseenMessages, setUnseenMessages] = useState({})


    const { socket, axios } = useContext(AuthContext);

    // function to get all user for sidebar

    const getUsers = async () => {
        try {
            const { data } = await axios.get('/api/messages/user');
            if (data.success) {
                setUsers(data.users)
                setUnseenMessages(data.unseenMessages);
            }
        } catch (error) {

            toast.error(error.message)
        }
    }
    //function to get messages for selected user

    const getMessages = async (userId) => {

        try {
 
            const { data } = await axios.get(`/api/messages/${userId}`
            );

            if (data.success) {
                const myPrivateKey = localStorage.getItem("privateKey");
console.log(myPrivateKey, "my private key");
console.log(data.messages, "my private key");
                const decryptedMessages = data.messages.map((msg) => {
console.log(msg.encryptedMessage, "encryptedqqqqqqqqqq");
                    const text = decryptMessage(

                        msg.encryptedMessage,

                        msg.nonce,

                        msg.senderPublicKey,

                        myPrivateKey

                    );

                    return {

                        ...msg,

                        text

                    };

                });
                console.log(decryptedMessages, "decrypted messages");

                setMessages(decryptedMessages);
            }

        } catch (error) {
            toast.error(error.message)
        }
    }

    //function to send message to selected user

    const sendMessage = async (messageData) => {
        try {

            // Receiver ki public key
            console.log(selectedUser);
            const receiverPublicKey = await getPublicKey(selectedUser._id);
            console.log(receiverPublicKey, "receiver public key");
            // Meri private key
            const senderPrivateKey = localStorage.getItem("privateKey");

            // Debug
            // console.log(receiverPublicKey);
            console.log(senderPrivateKey);

            // Encrypt
            const encrypted = encryptMessage(
                messageData.text,
                receiverPublicKey,
                senderPrivateKey
            );

            // Server ko bhejo
            const { data } = await axios.post(
                `/api/messages/send/${selectedUser._id}`,
                {
                    encryptedMessage: encrypted.message,
                    nonce: encrypted.nonce,
                    image: messageData.image,
                }
            );

            if (data.success) {
                setMessages((prev) => [...prev, data.newMessage]);
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message);
        }
    };

    //functio to subscribe to message for selected user

    const subscribeToMessages = async () => {
        if (!socket) return;

        socket.on("newMessage", (newMessage) => {
            if (selectedUser && newMessage.senderId === selectedUser._id) {
                newMessage.seen = true;
                setMessages((prevMessages) => [...prevMessages, newMessage]);
                axios.put(`/api/messages/mark/${newMessage._id}`);
            } else {
                setUnseenMessages((prevUnseenMessages) => ({
                    ...prevUnseenMessages, [newMessage.senderId]: prevUnseenMessages[newMessage.senderId] ? prevUnseenMessages[newMessage.senderId] + 1 : 1
                }))
            }
        })

    }
    //functio to unsubscribe to message
    const unsubscribeFromMessages = () => {
        if (socket) socket.off("newMessage");

    }
    const getPublicKey = async (userId) => {

        const { data } = await axios.get(
            `/api/auth/public-key/${userId}`
        );
        console.log(data, "public key data");

        return data.publicKey;
    };
    useEffect(() => {
        subscribeToMessages();
        return () => unsubscribeFromMessages();
    }, [socket, selectedUser])

    const value = {
        messages,
        users,
        selectedUser,
        getUsers,
        setMessages,
        sendMessage,
        setSelectedUser,
        unseenMessages,
        setUnseenMessages,
        getMessages
    }
    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    )
}