import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function AWAView({
    prompt,
    awaResponse,
    setAwaResponse,
    onBack,
    onSubmit,
}: any) {
    return (
        <div className="space-y-6">
            <Button onClick={onBack}>← Back</Button>

            <Card>
                <CardContent className="p-6 space-y-4">
                    <p>{prompt}</p>

                    <textarea
                        className="w-full border p-3 rounded-lg bg-gray-300"
                        rows={10}
                        value={awaResponse}
                        onChange={(e) => setAwaResponse(e.target.value)}
                    />
                </CardContent>
            </Card>

            <Button onClick={onSubmit}>
                Submit Essay
            </Button>
        </div>
    );
}