import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    generateRoomQuiz,
    getRoomQuiz,
    submitRoomQuiz,
    type QuizSubmitResponse,
} from "../lib/roomsApi";

interface RoomQuizTabProps {
    roomId: string;
    isMember: boolean;
    isClosed?: boolean;
    isCompleted?: boolean;
}

export function RoomQuizTab({
                                roomId,
                                isMember,
                                isClosed = false,
                                isCompleted = false,
                            }: RoomQuizTabProps) {
    const queryClient = useQueryClient();
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [quizResult, setQuizResult] = useState<QuizSubmitResponse | null>(null);

    const quizQuery = useQuery({
        queryKey: ["room-quiz", roomId],
        queryFn: () => getRoomQuiz(roomId),
        enabled: Boolean(roomId && isMember && isCompleted),
        staleTime: 30_000,
        retry: (failureCount, error: any) => {
            const status = error?.response?.status;
            if (status === 404 || status === 409) return false;
            return failureCount < 2;
        },
    });

    const generateQuizMutation = useMutation({
        mutationFn: () => generateRoomQuiz(roomId),
        onSuccess: (data) => {
            setAnswers({});
            setQuizResult(null);
            queryClient.setQueryData(["room-quiz", roomId], data);
        },
    });

    const submitQuizMutation = useMutation({
        mutationFn: () => submitRoomQuiz(roomId, answers),
        onSuccess: (data) => {
            setQuizResult(data);
            queryClient.invalidateQueries({ queryKey: ["room-quiz", roomId] });
        },
    });

    const questions = quizQuery.data?.questions ?? [];
    const totalQuestions = questions.length;
    const answeredCount = Object.keys(answers).length;
    const canSubmit =
        totalQuestions > 0 &&
        answeredCount === totalQuestions &&
        !submitQuizMutation.isPending;

    const handleSelectOption = (questionId: string, option: string) => {
        if (quizResult || submitQuizMutation.isPending) return;
        setAnswers((prev) => ({ ...prev, [questionId]: option }));
    };

    const handleSubmitQuiz = () => {
        if (!canSubmit) return;
        submitQuizMutation.mutate();
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-wider">
                    Room Quiz
                </h2>
                <button
                    type="button"
                    onClick={() => generateQuizMutation.mutate()}
                    disabled={generateQuizMutation.isPending || !isMember || !isCompleted}
                    className="nb-btn bg-[var(--color-accent-yellow)] px-3 py-1.5 text-xs font-black disabled:opacity-50"
                >
                    {generateQuizMutation.isPending
                        ? "Generating..."
                        : quizQuery.data
                            ? "Regenerate"
                            : "Generate Quiz"}
                </button>
            </div>

            {generateQuizMutation.isError && (
                <p className="rounded-xl border-2 border-ink bg-red-100 px-3 py-2 text-xs font-bold text-red-800">
                    Couldn&apos;t generate a quiz right now. Complete at least one
                    checklist goal and try again.
                </p>
            )}

            {submitQuizMutation.isError && (
                <p className="rounded-xl border-2 border-ink bg-red-100 px-3 py-2 text-xs font-bold text-red-800">
                    Failed to submit your answers. Please try again.
                </p>
            )}

            {quizQuery.isLoading && (
                <p className="text-xs font-bold text-neutral-600">Loading quiz...</p>
            )}

            {quizQuery.isError && (
                <p className="text-xs font-bold text-red-700">
                    Could not load the room quiz.
                </p>
            )}

            {!quizQuery.isLoading && !quizQuery.isError && !quizQuery.data && (
                <div className="rounded-xl border-2 border-ink bg-[#FBF4DF] p-3.5 text-center">
                    <p className="text-xs font-bold text-neutral-700">
                        No quiz yet. Complete at least one checklist goal, then click{" "}
                        <span className="font-black text-ink">Generate Quiz</span>.
                    </p>
                </div>
            )}

            {questions.map((q, idx) => {
                const questionResult = quizResult?.results?.find(
                    (r) => r.question_id === q.id
                );

                return (
                    <div
                        key={q.id}
                        className="space-y-2.5 rounded-xl border-2 border-ink bg-[#FBF4DF] p-3.5 shadow-[2px_2px_0_#141412]"
                    >
                        <p className="text-xs font-black leading-snug">
                            {idx + 1}. {q.question}
                        </p>
                        <div className="space-y-1.5">
                            {q.options.map((option) => {
                                const isSelected = answers[q.id] === option;
                                const isCorrectAnswer =
                                    questionResult && questionResult.correct === option;
                                const isWrongSelection =
                                    questionResult && isSelected && !questionResult.is_correct;

                                let optionStyle =
                                    "bg-surface hover:bg-[#F7F1E1] text-ink";
                                if (isCorrectAnswer) {
                                    optionStyle = "bg-[var(--color-accent-mint)] text-ink";
                                } else if (isWrongSelection) {
                                    optionStyle = "bg-red-200 text-red-900";
                                } else if (isSelected) {
                                    optionStyle = "bg-[var(--color-accent-yellow)] text-ink";
                                }

                                return (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() => handleSelectOption(q.id, option)}
                                        disabled={Boolean(quizResult) || submitQuizMutation.isPending}
                                        className={`w-full rounded-lg border-2 border-ink px-3 py-2 text-left text-xs font-bold transition-colors disabled:cursor-default ${optionStyle}`}
                                    >
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}

            {quizQuery.data && !quizResult && (
                <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={!canSubmit}
                    className="nb-btn bg-[var(--color-accent-mint)] w-full py-2 text-xs font-black disabled:opacity-50"
                >
                    {submitQuizMutation.isPending
                        ? "Submitting..."
                        : `Submit Quiz (${answeredCount}/${totalQuestions})`}
                </button>
            )}

            {quizResult && (
                <div className="rounded-xl border-2 border-ink bg-[var(--color-accent-mint)] p-3 text-center shadow-[2px_2px_0_#141412]">
                    <p className="text-sm font-black">
                        Score: {quizResult.score} / {quizResult.total}
                    </p>
                </div>
            )}
        </div>
    );
}