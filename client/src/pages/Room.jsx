import { useSocket } from '../providers/Socket';
import { useEffect } from 'react';
import { usePeer } from '../providers/Peer';
import { useCallback, useState } from 'react';
import ReactPlayer from 'react-player';
import { useRef } from 'react';

const RoomPage = () => {
    const {socket} = useSocket();
    const {peer, createOffer, createAnswer, setRemoteAns} = usePeer();

    const [myStream, setMyStream] = useState(null);


    // Ref for local video element
    const myVideoRef = useRef(null);

    const handleNewUserJoined = useCallback(
        async({emailId}) => {
        console.log(' New user joined room ', emailId);
        
        // Create offer by first client which is then sent to second client(newly joined)
        const offer = await createOffer();

        // This emitted event is handled by the server 
        socket.emit('call-user', {emailId, offer})

    },
    [createOffer, socket]
    );

    const handleIncomingCall = useCallback( async(data) => {
        const {from, offer} = data;
        console.log('Incoming call from', from, offer);

        // Create answer for the incoming offer
        const ans = await createAnswer(offer);

        // offer's answer must be sent to the first client from backend...
        socket.emit('call-accepted', {emailId: from, ans}); 
    }, [createAnswer, socket]);

    // Remember the second client answer by the first client....
    const handleCallAccepted = useCallback( async(data) => {
        const {ans} = data;
        console.log("Call got accepted", ans);
        await setRemoteAns(ans);  // Set the remote description (answer) in the peer connection
    }, [setRemoteAns]);

     // Get user's camera + mic stream
    const getUserMediaStream = useCallback(async() => {
        const stream = await navigator.mediaDevices.getUserMedia({audio: true, video: true});
        setMyStream(stream);
    }, []);

    useEffect(() => {
        socket.on('user-joined', handleNewUserJoined);
        socket.on('incoming-call', handleIncomingCall);
        socket.on('call-accepted', handleCallAccepted);

        return () => {
            socket.off('user-joined', handleNewUserJoined);
            socket.off('incoming-call', handleIncomingCall);
            socket.off('call-accepted', handleCallAccepted);
        }
    },[socket, handleNewUserJoined, handleIncomingCall, handleCallAccepted]);

    // Get local camera/mic  on mount
    useEffect(() => {
        getUserMediaStream();
    }, [getUserMediaStream]);

     // Attach local stream to <video> element
     useEffect(()=> {
        if(myVideoRef.current && myStream){
            myVideoRef.current.srcObject = myStream;
        }
     }, [myStream]);

    return (
        <div>
            <h1> Room Page</h1>
             {/* Show the user's own camera feed */}
            <video
                ref={myVideoRef}
                autoPlay
                playsInline
                muted // prevent echo
                style={{ width: '500px', border: '2px solid black' }}
            />
        </div>
    )
}

export default RoomPage;