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
  api.post<RoomMessageOut>(`/study-requests/${requestId}/messages`, { body })
    .then((r) => r.data);

export interface  ChecklistItem{
    id: string;
    request_id: string;
    title: string;
    done: boolean;
    created_at: string;
}

export interface ChecklistListResponse {
    items:ChecklistItem[];
    total?: number;
    page?: number;
    page_size?: number;
}

export interface CreateChecklistPayload {
    title: string;
}

export interface UpdateChecklistPayload {
    title?:string;
    done?: boolean;
}

export async function listChecklist(requestId: string, page = 1, page_size = 20,):Promise<ChecklistItem[]> {
    const {data} = await api.get<ChecklistItem[] | ChecklistListResponse>(`/study-requests/${requestId}/checklist`,
        {params:{page, page_size:page_size}}
    );
    return Array.isArray(data) ? data: data.items;
}

export async function createChecklistItem(requestId: string,payload:CreateChecklistPayload,):Promise<ChecklistItem> {
    const {data} = await api.post<ChecklistItem>(`/study-requests/${requestId}/checklist`,payload
    );
    return data
}

export async function updateChecklistItem(requestId: string, itemId:string, payload:UpdateChecklistPayload):Promise<ChecklistItem> {
    const {data} = await api.patch<ChecklistItem>(`/study-requests/${requestId}/checklist/${itemId}`,payload);
    return data;
}

export async function deleteChecklistItem(requestId: string, itemId:string, ):Promise<void> {
    await api.delete<ChecklistItem>(`/study-requests/${requestId}/checklist/${itemId}`);
}

export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correct_option?: string;
}

export interface RoomQuiz {
    id: string;
    room_id: string;
    questions: QuizQuestion[];
    created_at?: string;
}

export interface QuizSubmitResponse {
    attempt: {
        id: string;
        request_id: string;
        user_id: string;
        score: number;
        total_questions: number;
        created_at: string;
    };
    answers?: Array<{
        question_id: string;
        question_number: number;
        question: string;
        options: string[];
        selected_option?: number;
        correct_option?: number;
        is_correct?: boolean;
    }>;
}

export interface QuizAnswerSubmission {
    question_id: string;
    selected_option: number;
}

export const getRoomQuiz = (requestId: string): Promise<RoomQuiz | null> =>
    api
        .get<RoomQuiz>(`/study-requests/${requestId}/quiz`)
        .then((r) => r.data)
        .catch((err) => {
            const status = err?.response?.status;
            if (status === 404 || status === 409) return null;
            throw err;
        });

export const generateRoomQuiz = (requestId: string): Promise<RoomQuiz> =>
    api
        .post<RoomQuiz>(`/study-requests/${requestId}/quiz`)
        .then((r) => r.data);

export const submitRoomQuiz = (
    requestId: string,
    answers: QuizAnswerSubmission[] | Record<string, number>
): Promise<QuizSubmitResponse> =>{
    const formattedAnswers: QuizAnswerSubmission [] = Array.isArray(answers) ? answers
    : Object.entries(answers).map(([question_id, selected_option]) =>({
        question_id,
        selected_option,
    }));
    return api.post<QuizSubmitResponse>(`/study-requests/${requestId}/quiz/submit`, {
        answers:formattedAnswers,
    })
    .then((r) => r.data);
};
    
export interface QuizAttemptSummary {
  id?: string;
  request_id?: string;
  user_id?: string;
  score: number;
  total_questions: number;
  created_at?: string;
}

export interface GradedQuizAnswer {
  question_id: string;
  question_number?: number;
  question?: string;
  options?: string[];
  selected_option?: number;
  correct_option?: number;
  is_correct?: boolean;
  explanation?: string;
}

export interface QuizAttemptResponse {
  attempt: QuizAttemptSummary | null;
  answers: GradedQuizAnswer[];
}

export const getMyQuizAttempt = async (
  roomId: string
): Promise<QuizAttemptResponse> => {
  const { data } = await api.get<QuizAttemptResponse>(
    `/study-requests/${roomId}/quiz/attempt`
  );
  return data;
};