import Landing from './pages/Landing.tsx'
import Login from './pages/Login.tsx'
import Register from './pages/Reigister.tsx'
import {BrowserRouter, Routes, Route} from "react-router";
import {X} from "lucide-react"
// import Transfer from "./pages/Transfer.tsx";
import Home from "./pages/Home.tsx";
import {RequireAuth} from "./components/RequireAuth.tsx";
import toast, {ToastBar, Toaster} from "react-hot-toast";
import NetworkWatcher from "./components/NetworkWatcher.tsx";
import AiTutor from './pages/AiTutor.tsx';
import SessionRoom from './pages/SessionRoom.tsx';


export default function App (){

  return (
      <BrowserRouter>
          <Toaster
          position="top-right"
          toastOptions={{style:{border: '2px solid #171717', background:'#FFFFFF',
                  color: '#171717', boxShadow: '4px 4px 0 #171717', fontWeight:600},
          }}
          >
              {(t) => (
                  <ToastBar toast={t}>
                      {({icon, message})=>(
                          <>
                              {icon}
                              {message}
                              {t.type !== "loading" && (
                                  <button
                                      type="button"
                                      onClick={() => toast.dismiss(t.id)}
                                      aria-label="Close"
                                      className="ml-3 shrink-0 inline-flex items-center justify-center w-6 h-6 bg-[#FFFFFF] text-[#171717] border-2 border-[#171717] shadow-[2px_2px_0_#171717] hover:bg-[#171717] hover:text-[#FFFFFF] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer"
                                  >
                                      <X size={13} strokeWidth={3} />
                                  </button>
                              )}
                          </>
                      )}
                  </ToastBar>
              )}
          </Toaster>
          <NetworkWatcher />
        <Routes>
          <Route path="/" element={<Landing/>} />
          <Route path="/login" element={<Login/>} />
            <Route path="/register" element={<Register/>}/>
             <Route element={<RequireAuth/>}>
            <Route path="/home" element={<Home/>}/>
            <Route path="/ai-tutor" element={<AiTutor/>}/>
            <Route path="/sessions/:id" element={<SessionRoom/>}/>
             </Route>
          {/*  <Route path="/register" element={<Register/>}/>*/}

          {/*     <Route path="/transfer" element={<Transfer/>}/>*/}
          {/*     <Route path="/home" element={<Home/>}/>*/}
          {/* </Route>*/}
        </Routes>

      </BrowserRouter>
  )
}