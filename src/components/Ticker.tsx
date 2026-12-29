const names = [
    'Find a Room','Learn with Fun','Climb LeaderBoard', 'Study Buddy', 'Create A Room', 'Earn Points'
]

export default function Ticket (){
const items = [...names, ...names]

    return(
        <div aria-hidden={true} className="overflow-hidden py-10">
        <div className="-mx-4 sm:-mx-12 -rotate-1 border-y-2 border-ink bg-surface py-3 text-paper">
            <div className="flex w-max animate-marquee whitespace-nowrap font-display uppercase
            tracking-widest motion-reduce:animate-none">
                {items.map((name,i) => (
                    <span key={i} className="flex items-center gap-8 pr-8 font-bold text-sm">
                      {name}
                        <span className="h-2 w-2 bg-accent"/>
                    </span>
                ))}

            </div>
        </div>
        </div>
    )
}