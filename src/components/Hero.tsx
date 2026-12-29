import { User, ThumbsUp } from "lucide-react";
interface RequestCardProps {
  name: string;
  topic: string;
  duration: string;
  note: string;
}

export default function RequestCard({
  name,
  topic,
  duration,
  note,
}: RequestCardProps) {
  return (
    <div className="nb-card p-5 bg-surface">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl border-[2.5px] border-color-ink bg-[#F7F1E1] flex items-center justify-center shrink-0">
         <User size={20}/>
          
        </div>
        <div>
          <h3 className="text-lg font-extrabold leading-tight">{name}</h3>
          <p className="text-sm font-medium text-neutral-600">
            {topic} • {duration}
          </p>
        </div>
      </div>

      <p className="wrap-break-word mt-4 text-sm font-medium">{note}</p>

      <button className="justify-center gap-2 whitespace-nowrap nb-btn bg-accent-yellow w-full py-2 mt-4 flex items-center px-4 text-sm">
        
        <ThumbsUp className="shrink-0" size={20}/>ACCEPT &amp; PAIR
       
      </button>
    </div>
  );
}