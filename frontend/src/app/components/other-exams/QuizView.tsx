import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function QuizView({
    questions,
    currentQ,
    answers,
    passage,
    onBack,
    onAnswer,
    onNext,
    onPrev,
    onSubmit,
    getOptionId,
    getOptionText,
}: any) {
    if (!questions?.length) return null;

    const q = questions[currentQ];

    return (
        <div className="space-y-6">
            <Button variant="ghost" onClick={onBack}>
                ← Back
            </Button>

            <Card>
                <CardContent className="p-6 space-y-4">

                    {/* ✅ Passage (question-level) */}
                    {q?.passage && (
                        <div className="p-4 bg-muted rounded-lg">
                            {q.passage}
                        </div>
                    )}

                    {/* ✅ Section-level passage */}
                    {passage && (
                        <div className="p-4 bg-muted rounded-lg whitespace-pre-line">
                            {passage}
                        </div>
                    )}

                    {/* ✅ Context */}
                    {q?.context && (
                        <div className="p-4 bg-muted rounded-lg">
                            {q.context}
                        </div>
                    )}

                    {/* ✅ TABLE SUPPORT (FIXED) */}
                    {q?.data?.type === "table" && (
                        <div className="overflow-x-auto border rounded-lg">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr>
                                        {q.data.headers?.map((h: string, i: number) => (
                                            <th
                                                key={i}
                                                className="border px-3 py-2 bg-gray-100"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {q.data.rows?.map((row: any[], i: number) => (
                                        <tr key={i}>
                                            {row.map((cell, j) => (
                                                <td
                                                    key={j}
                                                    className="border px-3 py-2"
                                                >
                                                    {cell}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* ✅ Question */}
                    <h3>
                        Q{currentQ + 1}. {q?.question}
                    </h3>

                    {/* ✅ Options */}
                    <div className="space-y-2">
                        {q?.options?.map((opt: any, idx: number) => {
                            const id = getOptionId(opt);
                            const text = getOptionText(opt);

                            return (
                                <Button
                                    key={idx}
                                    variant={
                                        answers[currentQ] === id
                                            ? "default"
                                            : "outline"
                                    }
                                    className="w-full justify-start whitespace-normal break-words text-left"
                                    onClick={() => onAnswer(id)}
                                >
                                    {text}
                                </Button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* ✅ Navigation */}
            <div className="flex justify-between">
                <Button disabled={currentQ === 0} onClick={onPrev}>
                    Previous
                </Button>

                {currentQ < questions.length - 1 ? (
                    <Button onClick={onNext}>
                        Next
                    </Button>
                ) : (
                    <Button onClick={onSubmit}>
                        Submit Section
                    </Button>
                )}
            </div>
        </div>
    );
}