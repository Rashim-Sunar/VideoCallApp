import { useState, useEffect } from 'react'
import { useSocket } from '../providers/Socket'
import { useNavigate } from 'react-router-dom'

const HomePage = () => {
  const { socket } = useSocket()
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [roomId, setRoomId] = useState("")

  const handleJoinRoom = () => {
    if (!email || !roomId) return alert("Please enter both email and room ID")
    socket.emit("join-room", { emailId: email, roomId })
  }

  // Callback when the server confirms room join
  const handleRoomJoined = ({ roomId }) => {
    navigate(`/room/${roomId}`) // redirect to the room page
  }

  // Setup socket listener for "joined-room"
  useEffect(() => {
    socket.on("joined-room", handleRoomJoined)

    // Cleanup listener on unmount
    return () => {
      socket.off("joined-room", handleRoomJoined)
    }
  }, [socket])

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      {/* Card container */}
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        
        {/* Heading */}
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Join a Video Room
        </h1>

        {/* Email Input */}
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        {/* Room ID Input */}
        <input
          type="text"
          placeholder="Enter Room Code"
          value={roomId}
          onChange={e => setRoomId(e.target.value)}
          className="w-full p-3 mb-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        {/* Join Button */}
        <button
          onClick={handleJoinRoom}
          className="w-full bg-indigo-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-indigo-700 transition"
        >
          Enter Room
        </button>
      </div>
    </div>
  )
}

export default HomePage
