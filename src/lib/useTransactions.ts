import {api} from "./api.ts";
import {useQuery} from "@tanstack/react-query";

export type Transaction = {
    id: string
    amount: number
    currency: string
    recipient_name: string
    status: 'approved' | 'held' | 'blocked' | 'cancelled'
    risk_score: number | null
    reason: string | null
    created_at: string | null
}

export async function getTransactions(limit=20){
    const {data} = await api.get<Transaction[]>('/transactions', {
        params: {limit}
    });
    return data;
}

export function useTransaction(limit=20){
    const token = localStorage.getItem('SENTRI_TOKEN');
    return useQuery({
        queryKey : ['transaction', limit],
        queryFn: ()=>getTransactions,
        enabled:Boolean(token),
    })
}
