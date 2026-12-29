import {Link} from "react-router";
import {Send, Plus, Receipt, HandCoins} from "lucide-react";


const actions = [
    {label:'Send money', Icon:Send, to: "/transfer"},
    {label: 'Add money', Icon:Plus},
    {label: 'Pay bills', Icon:Receipt},
    {label:'Loan', Icon:HandCoins}
]

export default function QuickActions() {
    return (
        <div className="mt-4 grid grid-cols-4 gap-3">
            {
                actions.map(({label, Icon, to})=>{
                    const tile = (
                        <>
                            <span className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-accent-tint
                            "><Icon size={20}/></span>
                            <span className="text-center text-xs font-bold">{label}</span>
                        </>
                    )
                    const base = 'flex flex-col items-center gap-2 border-2 border-ink bg-white p-3'
                    if(to){
                        return (
                            <Link key={label} to={to} className={`${base} shadow-hard transition hover:translate-x-[3px] hover:translate-y-[3px]
                            hover:shadow-hard-sm`}>
                            {tile}
                        </Link>)
                    }
                return(
                    <button
                    key={label}
                    type='button'
                    disabled
                    aria-label={`${label}, coming soon`}
                    className={`${base} cursor-not-allowed opacity-50`}>
                        {tile}
                    </button>
                )

                })}
        </div>
    )
}