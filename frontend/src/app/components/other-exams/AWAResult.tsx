import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function AWAResult({
    sectionResult,
    onBack,
}: any) {
    return (
        <Card>
            <CardContent className="p-6 space-y-4">
                <h2>AWA Evaluation</h2>

                <p>Score: {sectionResult.overall_score}</p>

                {sectionResult.feedback.map((f: string, i: number) => (
                    <p key={i}>• {f}</p>
                ))}

                <Button onClick={onBack}>
                    Back
                </Button>
            </CardContent>
        </Card>
    );
}