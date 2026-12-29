import Landing from './pages/Landing.tsx'
import Login from './pages/Login.tsx'
import Register from './pages/Reigister.tsx'
import {BrowserRouter, Routes, Route} from "react-router";
// import Transfer from "./pages/Transfer.tsx";
import Home from "./pages/Home.tsx";
// import {RequireAuth} from "./components/RequireAuth.tsx";
import {Toaster} from "react-hot-toast";
import NetworkWatcher from "./components/NetworkWatcher.tsx";
import AiTutor from './pages/AiTutor.tsx';
import SessionRoom from './pages/SessionRoom.tsx';


export default function App (){

  return (
      <BrowserRouter>
          <Toaster
          position="top-right"
          toastOptions={{style:{border: '2px solid #171717', background:'#FFFFFF', color: '#171717', boxShadow: '4px 4px 0 #171717', fontWeight:600},
          }}
          />
          <NetworkWatcher />
        <Routes>
          <Route path="/" element={<Landing/>} />
          <Route path="/login" element={<Login/>} />
            <Route path="/home" element={<Home/>}/>
            <Route path="/register" element={<Register/>}/>
            <Route path="/ai-tutor" element={<AiTutor/>}/>
            <Route path="/sessions/:id" element={<SessionRoom/>}/>
          {/*  <Route path="/register" element={<Register/>}/>*/}
          {/* <Route element={<RequireAuth/>}>*/}
          {/*     <Route path="/transfer" element={<Transfer/>}/>*/}
          {/*     <Route path="/home" element={<Home/>}/>*/}
          {/* </Route>*/}
        </Routes>

      </BrowserRouter>
  )
}