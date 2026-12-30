import {api} from './api'

export interface TopicOut {
    id: string;
    course: string;
    name: string;
    description?: string | null;
    category?: string | null;
}
export interface RoomMemberOut {
    id: string;
    fullname: string;
    department?: string | null;
    bio?: string | null;
    joined_at: string;
    attended: boolean;
}

export type BackendRoomStatus =
    | "open"
    | "matched"
    | "in_progress"
    | "completed"
    | "cancelled";

export interface StudyRequestOut {
    id: string;
    user_id: string;
    topic_id: string;
    note: string;
    start_time: string;
    duration_minutes: number;
    max_members: number;
    status: BackendRoomStatus;
    created_at: string;
    topic: TopicOut;
    members: RoomMemberOut[];
}

export const fetchTopics =(search?:string)=>
    api.get<TopicOut[]>("/topics", { params: search ? { search, page_size: 100 } : { page_size: 100 } }).then((r) => r.data);

export const fetchOpenRooms = () =>
    api.get<StudyRequestOut[]>("/study-requests").then((r) => r.data);

export const fetchMyRooms = () =>
    api.get<StudyRequestOut[]>("/study-requests/mine").then((r) => r.data);

export const createStudyRoom = (payload: {
    topic_id: string;
    start_time: string;
    duration_minutes: number;
    max_members: number;
}) => api.post<StudyRequestOut>("/study-requests", payload).then((r) => r.data);

export const joinStudyRoom = (requestId: string) =>
    api.post<StudyRequestOut>(`/study-requests/${requestId}/join`).then((r) => r.data);

export const leaveStudyRoom = (requestId: string) =>
    api.delete<StudyRequestOut>(`/study-requests/${requestId}/leave`).then((r) => r.data);

export const cancelStudyRoom = (requestId: string) =>
    api.patch<StudyRequestOut>(`/study-requests/${requestId}/cancel`).then((r) => r.data);

export const startStudyRoom = (requestId: string) =>
    api.patch<StudyRequestOut>(`/study-requests/${requestId}/start`).then((r) => r.data);

export const endStudyRoom = (requestId: string) =>
    api.patch<StudyRequestOut>(`/study-requests/${requestId}/end`).then((r) => r.data);
export interface CreateTopicPayload {
    course:string;
    name:string;
    description:string;
    category:string;
}

export const createTopic = (payload: CreateTopicPayload) =>
    api.post<TopicOut>("/topics", payload).then((r) => r.data);

export interface RoomMessageOut {
  id: string;
  request_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export const getStudyRoom = (requestId: string) =>
  api.get<StudyRequestOut>(`/study-requests/${requestId}`).then((r) => r.data);

export const getRoomMessages = (requestId: string) =>
  api
    .get<RoomMessageOut[]>(`/study-requests/${requestId}/messages`)
    .then((r) => r.data);

export const sendRoomMessage = (requestId: string, body: string) =>
  api
    .post<RoomMessageOut>(`/study-requests/${requestId}/messages`, { body })
    .then((r) => r.data);