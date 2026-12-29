import {Navigate,Outlet} from "react-router";
import {useMe} from "../lib/useMe.ts";
import axios from "axios";
import {WifiOff, Loader2} from "lucide-react";

export function RequireAuth() {
    const token = localStorage.getItem("Sentri_Token");
    const {isLoading, isError, error, refetch } = useMe();

    if(!token)
        return <Navigate to='/login' replace/>
    if(isLoading)
        return <div role="status" className="mx-auto mt-20 flex max-w-md items-center gap-3 border-2 border-ink bg-white
        p-6 shadow-hard">
            <Loader2 size={24} className="animate-spin" />
            <p className="font-bold">Checking your session...</p>
        </div>
    if(isError){
        if(axios.isAxiosError(error) && error.response?.status === 401){
            <Navigate to="/login" replace />
        }
        return (
            <div className="mx-auto mt-20 max-w-md border-2 border-ink bg-white p-6 shadow-hard">
                <p className="flex items-center gap-2 font-bold">
                    <WifiOff size={20} />
                    Can't reach Sentri right now.
                </p>
                <p className="mt-2 text-sm">Check your connection and try again.</p>
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 w-full border-2 border-ink bg-accent px-4 py-2 font-bold text-white shadow-hard-sm"
                >
                    Retry
                </button>
            </div>
        )
    }

    return <Outlet />
}