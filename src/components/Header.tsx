import { PlusCircle, UserPlus } from "lucide-react";
import {Link} from "react-router";

export default function Navbar() {
  return (
    <header className="w-full border-b-[3px] border-ink bg-canvas">
      <div className="max-w-7xl mx-auto ppx-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2">
        
        <div className="flex items-center">
            <img src="/studypair.png" alt="" className="w-9 h-9 sm:w-12 sm:h-12 shrink-0" />
          <span className="text-2xl font-black tracking-tight shrink-0">StudyPair.</span>
          
        </div>

      
        <nav className="hidden lg:flex items-center gap-5 font-bold text-sm">
          <button className="nb-btn bg-surface px-3.5 py-1.5 text-sm">
            Browse Requests
          </button>
          <a href="#leaderboard" className="hover:underline">
            Leaderboard
          </a>
          <a href="#how-it-works" className="hover:underline">
            How It Works
          </a>
        </nav>

    
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

         <Link to="/login">
           <button className="whitespace-nowrap shrink-0 nb-btn bg-surface px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm">
             <PlusCircle size={20}/>
             Log in
           </button>
         </Link>
          {/* <button className="nb-btn bg-accent-yellow px-3.5 py-1.5 text-sm">
            Post Request
          </button> */}
          <Link to="/register">

            <button className="whitespace-nowrap shrink-0 nb-btn bg-accent-coral px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm ">
              <UserPlus size={20}/>
              Join Now
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}