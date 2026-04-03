import { Card, CardContent } from "../ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Legend,
    Cell,
} from "recharts";
import CustomTooltip from "./CustomTooltip";

export default function AnalyticsView({
    analytics,
    transformData,
}: any) {
    return (
        <div className="space-y-6">
            {Object.entries(analytics).map(([exam, sections]: any) => {
                const chartData = transformData(sections);

                return (
                    <div key={exam} className="space-y-4">
                        <h2 className="text-2xl font-semibold">{exam}</h2>

                        <Card>
                            <CardContent className="p-6">
                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData}>
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend />

                                            <Bar dataKey="avg" name="Average" fill="#3b82f6">
                                                {chartData.map((_: any, index: number) => (
                                                    <Cell key={`avg-${index}`} />
                                                ))}
                                            </Bar>

                                            <Bar dataKey="best" name="Best" fill="#22c55e" />
                                            <Bar dataKey="latest" name="Latest" fill="#f59e0b" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                );
            })}
        </div>
    );
}