import {api} from "./api"
import {getDeviceId} from "./device.ts";

export type User = {
    id: string | number
    username: string
    full_name: string
    email: string
    role: string
}

type LoginSubmit = { access_token: string; user: User }

export async function login(email:string, password:string) {
    const {data} = await api.post<LoginSubmit>('/auth/login', {
        email,
        password,
        device_id:getDeviceId()
    })
    return data
}

export async function getMe(){
    const {data} =await api.get<User>('auth/me')
    return data
}