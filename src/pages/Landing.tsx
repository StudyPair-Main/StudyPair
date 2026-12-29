import {Link} from "react-router"
import Header from "../components/Header.tsx"
import RequestCard from "../components/Hero.tsx"
import HowItWorks from "../components/HowItWorks.tsx"
import Reveal from "../components/Reveal.tsx";
import Ticker from "../components/Ticker.tsx"
import Leaderboard from "../components/LeaderBoard.tsx";
import Footer from "../components/footer.tsx"
import { Compass, Send } from "lucide-react"


export default function Landing() {

    return(
         <div className="min-h-screen overflow-x-hidden">
      <Header />

      <Reveal><main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-16 lg:py-20 gap-7 sm:gap-10 grid grid-cols-1 lg:grid-cols-12 items-center">
       
        <div className="lg:col-span-6">
          <div className="nb-sticker font-black px-4 sm:px-5 py-2.5 sm:py-3 text-2xl sm:text-3xl md:text-4xl mb-4 sm:mb-6">
            Find a study partner
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight">
            Match by topic &amp; time. Study together, take challenges, level up.
          </h1>

          <p className="mt-4 text-base text-neutral-700 max-w-lg">
            Don't study alone. Connect instantly with peers, track your checklist,
            and test what you learned in real-time.
          </p>

          <div className="mt-8 flex flex-wrap gap-3 flex-col sm:flex-row w-full sm:w-auto justify-center">
            <button className="nb-btn bg-accent-yellow px-6 py-3 text-sm">
            <Send size={20}/>
              Post a Study Request
            </button>
           <Link to="/home">
             <button className="nb-btn bg-surface px-6 py-3 text-sm">
               <Compass size={20}/>
               Browse Open Rooms
             </button>
           </Link>
          </div>

        </div>

        <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6">
          <RequestCard
            name="Tunde"
            topic="Discrete Math"
            duration="45 min"
            note="Reviewing graph theory & recurrence relations for quiz tomorrow"
          />
          <RequestCard
            name="Ada"
            topic="SQL Basics"
            duration="60 min"
            note="Practicing joins and subqueries. Let's crush this together!"
          />
        </div>
      </main></Reveal>
<Reveal>   <Ticker/></Reveal>
     <Reveal> <HowItWorks /></Reveal>
           <Reveal><Leaderboard/></Reveal>
           <Footer/>
           {/*
         
         <Reveal>  <HowItWorks/></Reveal>
            <Reveal>  <MeetPurge/></Reveal>
       <Reveal>   <Cards/></Reveal>
         <Reveal>  <ApiSection/></Reveal>
       <Reveal>   <NineChecks/></Reveal>
*/}
        </div>
    )
}