export default function CustomTooltip ({ active, payload, label }: any)  {
    if (active && payload && payload.length) {
        const data = payload[0].payload;

        return (
            <div className="bg-white border rounded-lg p-3 shadow-md text-sm">
                <p className="font-semibold">{label}</p>
                <p>Avg: {data.avg}</p>
                <p>Best: {data.best}</p>
                <p>Latest: {data.latest}</p>
                <p>
                    Improvement:{" "}
                    <span
                        className={
                            data.improvement >= 0 ? data.improvement === 0 ? "text-gray-600" : "text-green-600" : "text-red-600"
                        }
                    >
                        {data.improvement >= 0 ? data.improvement === 0 ? "-" : "↑" : "↓"}{" "}
                        {Math.abs(data.improvement)}
                    </span>
                </p>
            </div>
        );
    }
    return null;
};