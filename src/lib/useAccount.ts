import {api} from './api'
import {useQuery} from "@tanstack/react-query";
export type Account = {
    id: string
    account_number: string
    balance: number
    currency: string
}

export async function getAccount() {
    const{data} = await api.get<Account>('/accounts/me')
    return data
}

export function useAccount() {
    const token = localStorage.getItem('Sentri_Token')
    return useQuery(
        {
         queryKey:['amount'],
         queryFn:getAccount,
         enabled:Boolean(token),
        }
    )
}