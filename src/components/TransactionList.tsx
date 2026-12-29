import { ArrowUpRight } from 'lucide-react'
import type {Transaction} from "../lib/useTransactions.ts";

const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })

const statusStyles: Record<Transaction['status'], string> = {
    approved: 'bg-green-100 text-green-800 border-green-800',
    held: 'bg-amber-100 text-amber-800 border-amber-800',
    blocked: 'bg-red-100 text-red-800 border-red-800',
    cancelled: 'bg-gray-100 text-gray-700 border-gray-500',
}

export default function TransactionList({ items }: { items: Transaction[] }) {
    return (
        <section className="border-2 border-ink bg-white shadow-hard">
            <h2 className="border-b-2 border-ink px-5 py-4 text-xs font-bold uppercase tracking-widest">
                Recent activity
            </h2>

            {items.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted">No transactions yet.</p>
            ) : (
                <ul>
                    {items.map((t) => (
                        <li
                            key={t.id}
                            className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0"
                        >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-accent-tint">
                <ArrowUpRight size={20} />
              </span>

                            <div className="min-w-0 flex-1">
                                <p className="truncate font-bold">{t.recipient_name}</p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                    {/*<p className="text-sm text-muted">*/}
                                    {/*    {new Date(t.created_at).toLocaleString('en-NG', {*/}
                                    {/*        dateStyle: 'medium',*/}
                                    {/*        timeStyle: 'short',*/}
                                    {/*    })}*/}
                                    {/*</p>*/}
                                    <span
                                        className={`border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusStyles[t.status]}`}
                                    >
                    {t.status}
                  </span>
                                </div>
                            </div>

                            <p className="font-bold">-{naira.format(Math.abs(t.amount))}</p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}