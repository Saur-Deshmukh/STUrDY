import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function SectionResult({
    selectedSection,
    sectionResult,
    reviewData,
    onBack,
}: any) {
    return (
        <Card>
            <CardContent className="p-6 space-y-6">
                <h2>{selectedSection} Results</h2>

                <p>
                    Score: {sectionResult.correct} / {sectionResult.total}
                </p>

                <p>
                    Accuracy: {sectionResult.score?.toFixed(1)}%
                </p>

                {/* REVIEW BLOCK */}
                <div className="space-y-6">
                    {reviewData.map((q: any, idx: number) => {
                        const isCorrect = q.userAnswer === q.correctAnswer;

                        return (
                            <div
                                key={idx}
                                className={`p-4 rounded-lg border ${
                                    isCorrect ? "bg-green-50" : "bg-red-50"
                                }`}
                            >
                                <p className="font-medium">
                                    Q{idx + 1}. {q.question}
                                </p>

                                <p>
                                    Your Answer:{" "}
                                    <span className="font-semibold">
                                        {q.userAnswer || "Not Attempted"}
                                    </span>
                                </p>

                                {!isCorrect && (
                                    <>
                                        <p>
                                            Correct Answer:{" "}
                                            <span className="font-semibold">
                                                {q.correctAnswer}
                                            </span>
                                        </p>

                                        {q.explanation && (
                                            <div className="mt-2 text-sm text-muted-foreground">
                                                <strong>Explanation:</strong>{" "}
                                                {q.explanation}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <Button onClick={onBack}>
                    Back to Sections
                </Button>
            </CardContent>
        </Card>
    );
}