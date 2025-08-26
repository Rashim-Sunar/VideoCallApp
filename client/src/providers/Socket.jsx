import React, {useMemo} from 'react';
import {io} from 'socket.io-client';

const SocketContext = React.createContext(null);

export const useSocket = () => {
    return React.useContext(SocketContext);
}

export const SocketProvider = (props) => {
    const socket = useMemo(() => io('http://localhost:8000'), []);
    // const socket = useMemo(() => io("http://192.168.1.16:8000", {
    //   transports: ["websocket"]
    // }), []);

    return (
        <SocketContext.Provider value={{socket}}>
            {props.children}
        </SocketContext.Provider>
    )
}