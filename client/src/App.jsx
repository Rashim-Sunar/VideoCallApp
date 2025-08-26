import './App.css'
import {BrowserRouter, Routes, Route} from 'react-router-dom';
import HomePage from './pages/Home';
import RoomPage from './pages/Room';

import { SocketProvider } from './providers/Socket';
import { PeerProvider } from './providers/Peer';

function App() {

  return (
    <>
    <PeerProvider>
    <SocketProvider>
      <BrowserRouter>
          <Routes>
            <Route path='/' element={<HomePage/>}></Route>
            <Route path='/room/:roomId' element = {<RoomPage/>}/>
          </Routes>
      </BrowserRouter>
      </SocketProvider>
      </PeerProvider>
    </>
  )
}

export default App
