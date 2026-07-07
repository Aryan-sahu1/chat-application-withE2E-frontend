import { createContext, useEffect, useState } from "react";
import axios from 'axios';
import toast from 'react-hot-toast'
import { io } from "socket.io-client"
import nacl from "tweetnacl";
import { generateKeys } from "../src/crypto/keyManager";
const backendUrl = import.meta.env.VITE_BACKEND_URL;

axios.defaults.baseURL = backendUrl
export const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null)
    const [onlineUser, setOnlineUser] = useState([])
    const [socket, setSocket] = useState(null)


    //Check if user is authenticated and if so, set the user data and conenct the socket
    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/api/auth/check");


            if (data.success) {
                setAuthUser(data.user)
                connectSocket(data.user)
            }
        }
        catch (error) {
            logout(); // force clear token
            toast.error("Session expired, please login again");
        }
    }



    //Login function to handle user authentication and socket connection

    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(`/api/auth/${state}`, credentials);
            if (data.success) {
console.log(localStorage.getItem("privateKey"));
console.log(localStorage.getItem("publicKey"));
                const keys = generateKeys();

                setAuthUser(data.userData)
                connectSocket(data.userData);
                axios.defaults.headers.common["token"] = data.token;
                setToken(data.token);

                await axios.post("/api/auth/public-key", {
                    publicKey: keys.publicKey,
                });


                localStorage.setItem("token", data.token)
                toast.success(data.message)
            } else {
                toast.error(data.message || "Login failed");
            }
        } catch (error) {
            toast.error(error.message)
        }
    }


    //Logout function to handle user logout and socket disconnection

    const logout = async () => {
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        setOnlineUser([]);
        axios.defaults.headers.common["token"] = null;
        toast.success("Logout Successfully")
        socket?.disconnect();
        setSocket(null)

    }


    //Update profile function to handle user profile updates

    const updateProfile = async (body) => {
        try {
            const { data } = await axios.put("/api/auth/update-profile", body);
            if (data.success) {
                setAuthUser(data.user);
                toast.success("Profile updated successfull")
            }

        } catch (error) {
            toast.error(error.message)
        }
    }




    //Connect socket function to handle connection and online user updates

    const connectSocket = (userData) => {
        if (!userData || socket?.connected) return;
        const newSocket = io(backendUrl, {
            query: {
                userId: userData._id,
            }
        });
        newSocket.connect();
        setSocket(newSocket)

        newSocket.on("getOnlineUsers", (userIds) => {
            setOnlineUser(userIds)
        })
    }


    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["token"] = token;
        }
        checkAuth();
    }, [])
    const value = {
        axios,
        authUser,
        onlineUser,
        socket,
        login,
        logout,
        updateProfile
    }
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}