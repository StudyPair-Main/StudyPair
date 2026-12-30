import {api} from "./api"


export type User = {
    id: string | number;
    username: string;
    full_name: string;
    department?: string |null;
    bio?: string |null;
    points:number;
}
type AuthResponse = {
    access_token: string;
    user: User;
}


export async function login(email:string, password:string) {
    const {data} = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
    });
    return data
}

export async function register(payload: {
    fullname: string;
    email: string;
    password: string;
}) {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return data;
}

export async function getMe(){
    const {data} =await api.get<User>('/users/me')
    return data
}