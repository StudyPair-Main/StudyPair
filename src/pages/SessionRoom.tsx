import { useState, useRef, useEffect, type SubmitEvent } from "react";
import { useNavigate, useParams, Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Send,
  Users,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Trophy,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import {
  cancelStudyRoom,
  endStudyRoom,
  getRoomMessages,
  getStudyRoom,
  joinStudyRoom,
  leaveStudyRoom,
  sendRoomMessage,
  startStudyRoom,
  type RoomMessageOut, listChecklist,createChecklistItem, updateChecklistItem, deleteChecklistItem,
} from "../lib/roomsApi";
import { api } from "../lib/api";
import { supabase } from "../lib/supabase"
import {RoomQuizTab} from "../components/RoomQuizTab.tsx";

interface CurrentUser {
  id: string;
  email: string;
  fullname: string;
  department: string | null;
  bio: string | null;
}


export default function SessionRoom() {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [input, setInput] = useState("");

  const [newTask, setNewTask] = useState("");

  
  const DEFAULT_SECONDS = 45 * 60;
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_SECONDS);
  const [running, setRunning] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

const meQuery = useQuery({
  queryKey: ["current-user"],
  queryFn: () => api.get<CurrentUser>("/users/me").then((r) => r.data),
  staleTime: 5 * 60 * 1000,
  retry: false,
});

const checklistQuery = useQuery({
  queryKey: ["checklist", roomId],
  queryFn: () => listChecklist(roomId!),
  enabled:!!roomId,
})
  const checklistItems = checklistQuery.data ?? [];
  const currentUserId = meQuery.data?.id ?? "";

  const roomQuery = useQuery({
    queryKey: ["study-room", roomId],
    queryFn: () => getStudyRoom(roomId!),
    enabled: !!roomId,
  });

  const messagesQuery = useQuery({
    queryKey: ["room-messages", roomId],
    queryFn: () => getRoomMessages(roomId!),
    enabled: !!roomId,
    refetchInterval: 3000,
  });


  useEffect(() => {
    if (!roomId) return;

    const channel = supabase
      .channel(`room-messages-${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `request_id=eq.${roomId}`,
        },
        (payload) => {
          const incoming = payload.new as RoomMessageOut;
          queryClient.setQueryData<RoomMessageOut[]>(
            ["room-messages", roomId],
            (prev = []) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [roomId, queryClient]);

  const room = roomQuery.data;
  const messages = messagesQuery.data ?? [];
  const members = room?.members ?? [];

  const isHost = !!room && !!currentUserId && room.user_id === currentUserId;
  const isMember = !!currentUserId && members.some((m) => m.id === currentUserId);
  const isClosed = room?.status === "completed" || room?.status === "cancelled";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const sendMsgMutation = useMutation({
    mutationFn: (body: string) => sendRoomMessage(roomId!, body),
    onSuccess: (created) => {
      setInput("");
      queryClient.setQueryData<RoomMessageOut[]>(
        ["room-messages", roomId],
        (prev = []) =>
          prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
    },
    onError: () => {
      toast.error("Could not send message.");
    },
  });

  const lifecycleMutation = useMutation({
    mutationFn: async (
      action: "join" | "leave" | "cancel" | "start" | "end"
    ) => {
      if (!roomId) throw new Error("Missing room id");
      if (action === "join") return joinStudyRoom(roomId);
      if (action === "leave") return leaveStudyRoom(roomId);
      if (action === "cancel") return cancelStudyRoom(roomId);
      if (action === "start") return startStudyRoom(roomId);
      return endStudyRoom(roomId);
    },
    onSuccess: (updated, action) => {
      queryClient.setQueryData(["study-room", roomId], updated);
      queryClient.invalidateQueries({ queryKey: ["my-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["open-rooms"] });

      if (action === "leave") {
        toast.success("Left study room.");
        navigate("/home");
      } else if (action === "cancel") {
        toast.success("Study room cancelled.");
        navigate("/home");
      } else if (action === "start") {
        toast.success("Session started!");
      } else if (action === "end") {
        toast.success("Session completed!");
      } else if (action === "join") {
        toast.success("Joined study room!");
        queryClient.invalidateQueries({ queryKey: ["room-messages", roomId] });
      }
    },
    onError: () => {
      toast.error("Could not update study room.");
    },
  });

  const createChecklistMutation = useMutation({
    mutationFn: (title: string) =>
        createChecklistItem(roomId!, { title }),
    onSuccess: () => {
      setNewTask("");
      toast.success("Checklist item added.");
    },
    onError: () => {
      toast.error("Could not add checklist item.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["checklist", roomId] });
    },
  });

  const toggleChecklistMutation = useMutation({
    mutationFn: ({ itemId, done }: { itemId: string; done: boolean }) =>
        updateChecklistItem(roomId!, itemId, { done }),
    onMutate: async ({ itemId, done }) => {
      const key = ["checklist", roomId];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old: any) => {
        if (!old) return old;
        const mapItems = (items: any[]) =>
            items.map((item) => (item.id === itemId ? { ...item, done } : item));
        return Array.isArray(old)
            ? mapItems(old)
            : { ...old, items: Array.isArray(old.items) ? mapItems(old.items) : old.items };
      });

      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous !== undefined) {
        queryClient.setQueryData(["checklist", roomId], ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["checklist", roomId] });
    },
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: (itemId: string) => deleteChecklistItem(roomId!, itemId),
    onSuccess: () => {
      toast.success("Checklist item removed.");
    },
    onError: () => {
      toast.error("Could not remove checklist item.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["checklist", roomId] });
    },
  });

  const handleSend = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !roomId || !isMember || isClosed || sendMsgMutation.isPending) {
      return;
    }
    sendMsgMutation.mutate(trimmed);
  };

  const handleAddTask = (e: SubmitEvent) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed || !roomId || !isMember || isClosed || createChecklistMutation.isPending) {
      return;
    }

   createChecklistMutation.mutate(trimmed);
  };

  const toggleTask = (itemId: string, done:boolean) => {
    if(!roomId || !isMember || isClosed || toggleChecklistMutation.isPending) {
      return;
    }
    toggleChecklistMutation.mutate({itemId, done});
  };

  console.log("room status:", room?.status, { isMember, isClosed });
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b-[3px] border-ink bg-canvas sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/home"
              className="nb-btn bg-surface px-3 py-1.5 text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-md border-2 border-ink bg-[var(--color-accent-yellow)] px-2 py-0.5 text-[10px] font-black uppercase">
                  {room?.topic.course ?? "ROOM"}
                </span>
                <h1 className="text-sm sm:text-lg font-black truncate">
                  {roomQuery.isLoading
                    ? "Loading room..."
                    : room?.topic.name ?? "Study Room"}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isMember && room?.status === "open" && (
              <button
                type="button"
                disabled={lifecycleMutation.isPending}
                onClick={() => lifecycleMutation.mutate("join")}
                className="nb-btn bg-[var(--color-accent-mint)] px-3 py-2 text-xs font-black"
              >
                Join Room
              </button>
            )}
            {isHost && (room?.status === "open" || room?.status === "matched") && (
              <button
                type="button"
                disabled={lifecycleMutation.isPending}
                onClick={() => lifecycleMutation.mutate("start")}
                className="nb-btn bg-[var(--color-accent-yellow)] px-3 py-2 text-xs font-black"
              >
                Start Session
              </button>
            )}
            {isHost && room?.status === "in_progress" && (
              <button
                type="button"
                disabled={lifecycleMutation.isPending}
                onClick={() => lifecycleMutation.mutate("end")}
                className="nb-btn bg-[var(--color-accent-mint)] px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                <Trophy size={16} className="shrink-0" />
                Finish Studying
              </button>
            )}
            {isHost && room?.status === "open" && (
              <button
                type="button"
                disabled={lifecycleMutation.isPending}
                onClick={() => lifecycleMutation.mutate("cancel")}
                className="nb-btn bg-surface px-3 py-2 text-xs font-black"
              >
                Cancel
              </button>
            )}
            {isMember &&
              !isHost &&
              (room?.status === "open" || room?.status === "matched") && (
                <button
                  type="button"
                  disabled={lifecycleMutation.isPending}
                  onClick={() => lifecycleMutation.mutate("leave")}
                  className="nb-btn bg-surface px-3 py-2 text-xs font-black"
                >
                  Leave
                </button>
              )}
            {room?.status === "completed" && (
              <span className="rounded-md border-2 border-ink bg-accent-mint px-3 py-1.5 text-xs font-black uppercase">
                Completed
              </span>
            )}
            {room?.status === "cancelled" && (
              <span className="rounded-md border-2 border-ink bg-surface px-3 py-1.5 text-xs font-black uppercase">
                Cancelled
              </span>
            )}
          </div>
        </div>
      </header>


      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        <section className="lg:col-span-8 nb-card bg-surface shadow-[5px_5px_0_#141412] flex flex-col h-[76vh] min-h-[520px] overflow-hidden">
          <div className="border-b-[2.5px] border-ink bg-[#F7F1E1] px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider">
              Pod Chat
            </span>
            <span className="text-xs font-bold text-neutral-600 inline-flex items-center gap-1.5">
              <Users size={14} />
              {members.length}/{room?.max_members ?? members.length} members
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
            {messagesQuery.isError && !isMember ? (
              <p className="text-sm font-bold text-neutral-600 text-center my-auto">
                Join this study room to read and send messages.
              </p>
            ) : messages.length === 0 ? (
              <p className="text-sm font-bold text-neutral-500 text-center my-auto">
                No messages yet. Start the conversation!
              </p>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === currentUserId;
                const sender = members.find((m) => m.id === msg.sender_id);
                const label = isMe ? "You" : sender?.fullname ?? "Member";
                const time = new Date(msg.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[82%] ${
                      isMe ? "self-end items-end" : "self-start items-start"
                    }`}
                  >
                    <div
                      className={`rounded-2xl border-[2.5px] border-ink px-4 py-2.5 text-sm font-semibold leading-relaxed shadow-[3px_3px_0_#141412] ${
                        isMe
                          ? "bg-[var(--color-accent-yellow)]"
                          : "bg-[#FBF4DF]"
                      }`}
                    >
                      {msg.body}
                    </div>
                    <span className="text-[11px] font-bold text-neutral-500 mt-1 px-1">
                      {label} • {time}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t-[2.5px] border-ink bg-canvas p-3 sm:p-4 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!isMember || isClosed || sendMsgMutation.isPending}
              placeholder={
                isClosed
                  ? "This session has ended."
                  : !isMember
                  ? "Join the room to send messages..."
                  : "Message your study partner..."
              }
              className="flex-1 rounded-xl border-[2.5px] border-ink bg-surface px-4 py-2.5 text-sm font-semibold focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={
                !input.trim() || !isMember || isClosed || sendMsgMutation.isPending
              }
              className="nb-btn bg-[var(--color-accent-yellow)] px-4 py-2.5 text-sm inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Send size={16} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>


        <aside className="lg:col-span-4 flex flex-col gap-5">

          <div className="nb-card bg-[var(--color-accent-yellow)] p-5 shadow-[4px_4px_0_#141412]">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                <Clock size={15} />
                Focus Timer
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(DEFAULT_SECONDS);
                }}
                aria-label="Reset timer"
                className="p-1 hover:opacity-70"
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <p className="text-4xl font-black tracking-tight tabular-nums mb-4">
              {mins}:{secs}
            </p>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="nb-btn bg-surface w-full py-2 text-xs font-black inline-flex items-center justify-center gap-1.5"
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              {running ? "Pause" : "Start Timer"}
            </button>
          </div>

          {/* Pod Members */}
          <div className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412]">
            <h2 className="text-xs font-black uppercase tracking-wider mb-3">
              In This Room
            </h2>
            <ul className="flex flex-col gap-2">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border-2 border-ink bg-[#FBF4DF] px-3 py-2 text-xs font-bold"
                >
                  <div>
                    <p className="font-black">
                      {m.id === currentUserId ? `${m.fullname} (You)` : m.fullname}
                    </p>
                    <p className="text-neutral-600">
                      {m.department ?? "Student"}
                    </p>
                  </div>
                  <span className="inline-block w-2.5 h-2.5 rounded-full border border-ink bg-[var(--color-accent-mint)]" />
                </li>
              ))}
            </ul>
          </div>

          {/* Shared Checklist */}
          {/* Shared Checklist */}
          <div className="nb-card bg-[var(--color-accent-mint)] p-5 shadow-[4px_4px_0_#141412]">
            <h2 className="text-xs font-black uppercase tracking-wider mb-1">
              Shared Checklist
            </h2>
            <p className="text-xs font-bold text-neutral-800 mb-3">
              {checklistItems.filter((c) => c.done).length}/{checklistItems.length} done
            </p>

            {checklistQuery.isLoading ? (
                <p className="text-xs font-bold text-neutral-700 mb-3">
                  Loading checklist...
                </p>
            ) : checklistQuery.isError ? (
                <p className="text-xs font-bold text-red-700 mb-3">
                  Could not load checklist.
                </p>
            ) : (
                <ul className="flex flex-col gap-2 mb-3">
                  {checklistItems.map((item) => (
                      <li key={item.id} className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={
                                !isMember ||
                                isClosed ||
                                toggleChecklistMutation.isPending
                            }
                            onClick={() => toggleTask(item.id, !item.done)}
                            className="flex-1 min-w-0 text-left flex items-center gap-2.5 rounded-xl border-2 border-ink bg-surface px-3 py-2 text-xs font-bold hover:bg-[#FBF4DF] transition-colors disabled:opacity-60"
                        >
                          {item.done ? (
                              <CheckCircle2 size={16} className="shrink-0" />
                          ) : (
                              <Circle size={16} className="shrink-0" />
                          )}
                          <span
                              className={
                                item.done ? "line-through text-neutral-500" : ""
                              }
                          >
                        {item.title}
                      </span>
                        </button>
                        {isMember && !isClosed && (
                            <button
                                type="button"
                                disabled={deleteChecklistMutation.isPending}
                                onClick={() => deleteChecklistMutation.mutate(item.id)}
                                aria-label={`Delete ${item.title}`}
                                className="nb-btn bg-surface px-2.5 py-2 text-xs font-black disabled:opacity-50 shrink-0"
                            >
                              ×
                            </button>
                        )}
                      </li>
                  ))}
                </ul>
            )}

            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  disabled={!isMember ||  isClosed || createChecklistMutation.isPending}
                  placeholder={
                    isClosed
                        ? "Session ended."
                        : !isMember
                            ? "Join room to add goals..."
                            : "Add shared goal..."
                  }
                  className="flex-1 min-w-0 rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-xs font-semibold focus:outline-none disabled:opacity-60"
              />
              <button
                  type="submit"
                  disabled={
                      !newTask.trim() ||
                      !isMember ||
                      isClosed ||
                      createChecklistMutation.isPending
                  }
                  aria-label="Add goal"
                  className="nb-btn bg-[var(--color-accent-yellow)] p-2 shrink-0 disabled:opacity-50"
              >
                <Plus size={14} />
              </button>
            </form>
          </div>
          {room?.status === "completed" && (
              <div className="nb-card bg-surface p-5 shadow-[4px_4px_0_#141412]">
                <RoomQuizTab
                    roomId={roomId!}
                    isMember={isMember}
                    isClosed={isClosed}
                    isCompleted={room?.status === "completed"}
                />
              </div>
          )}
        </aside>
      </main>
    </div>
  );
}
