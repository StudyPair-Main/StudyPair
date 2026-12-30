import {useQuery} from "@tanstack/react-query";
import {getMe} from "./authApi.ts";

export function useMe() {
    const token = localStorage.getItem("token");
    return useQuery({
        queryKey:['me'],
        queryFn:getMe,
        retry: false,
        enabled:Boolean(token),
    })
}