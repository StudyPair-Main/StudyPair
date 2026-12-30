import {getToken} from "../lib/api.ts"
import {useMe} from "../lib/useMe.ts";
import axios from "axios"
import {Navigate, Outlet} from "react-router";

export function RequireAuth(){
    const token =getToken()
    const {isError, error} = useMe()

    if(!token) return <Navigate to="/login" replace/>

    if(isError && axios.isAxiosError(error) && error.response?.status === 401)
        return <Navigate to="/login" replace/>

    return <Outlet/>
}