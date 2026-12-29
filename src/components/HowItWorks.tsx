import { Globe,  MessageSquare, Swords } from "lucide-react";
export default function HowItWorks() {
  const steps = [
    {
      title: "1. Post or Find",
      icon: Globe,
      desc: "Pick your topic and time.",
      bg: "bg-[var(--color-accent-mint)]",
    },
    {
      title: "2. Study & Chat ",
      icon: MessageSquare,
      desc: "Work through your checklist in real-time.",
      bg: "bg-[var(--color-accent-yellow)]",
    },
    {
      title: "3. Take the Challenge",
      icon: Swords,
      desc: "Earn points on server-scored quizzes.",
      bg: "bg-[var(--color-accent-coral)]",
    },
  ];

  return (
    <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 sm:pb-12">
      <p className="text-xs font-extrabold uppercase tracking-wider mb-3">
        How It Works
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step) => (
          <div
            key={step.title}
            className={`nb-card p-5 ${step.bg} shadow-[4px_4px_0_#141412]`}
          >  
           <div className="min-w-0 flex items-center gap-2"><h3 className="font-extrabold text-base">{step.title}</h3><step.icon size={20} className="shrink-0"/></div>
            <p className="text-sm mt-1 font-medium">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}