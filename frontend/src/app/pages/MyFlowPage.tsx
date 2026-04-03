import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Calendar, Target, TrendingUp, FileText, Plus, Lightbulb } from 'lucide-react';
import { Link } from 'react-router';
import { useEffect, useState } from "react";





const upcomingDeadlines = [
  { program: 'MIT MS CS', deadline: '15 Dec 2026', daysLeft: 290, priority: 'high' },
  { program: 'Stanford MS CS', deadline: '2 Jan 2027', daysLeft: 308, priority: 'high' },
  { program: 'CMU MSCS', deadline: '10 Dec 2026', daysLeft: 285, priority: 'high' },
];

const admitProbability = {
  topChoice: 'Stanford MS CS',
  probability: 68,
  strengthAreas: ['Strong CGPA', 'Relevant Projects'],
  improvementAreas: ['Test Scores', 'Research Publications'],
};

export default function MyFlowPage() {
  const [digest, setDigest] = useState<{ insights: string[], motivation: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [todayTasks, setTodayTasks] = useState([]);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  useEffect(() => {
    const fetchWeeklyDigest = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setError("No access token found");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/schedule/weekly-digest", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to fetch weekly digest");
          setLoading(false);
          return;
        }

        setDigest({
          insights: data.insights,
          motivation: data.motivation,
        });
        setLoading(false);

      } catch (err) {
        console.error(err);
        setError("Network error");
        setLoading(false);
      }
    };

    fetchWeeklyDigest();
  }, []);
  useEffect(() => {
    const fetchSchedule = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setScheduleError("No access token found");
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/schedule/", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          setScheduleError(data.error || "Failed to load schedule");
          return;
        }

        // Convert backend date → local date string YYYY-MM-DD
        const formatDate = (d: string) => {
          return new Date(d).toISOString().split("T")[0];
        };

        const todayStr = new Date().toISOString().split("T")[0];

        // Filter tasks for today
        const tasksForToday = data.filter((task: any) => {
          return formatDate(task.date) === todayStr;
        });

        setTodayTasks(tasksForToday);

      } catch (err) {
        console.error(err);
        setScheduleError("Network error");
      }
    };

    fetchSchedule();
  }, []);
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Welcome back! 👋</h1>
        <p className="text-muted-foreground">Here's your personalized study abroad roadmap</p>
      </div>

      {/* Weekly Digest */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">Weekly Digest</h2>
            <p className="text-sm text-muted-foreground">Your personalized insights for this week</p>
          </div>
        </div>

        {loading && <p className="text-sm text-muted-foreground">Loading insights...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {digest && (
          <>
            <div className="space-y-4 mb-4">
              {digest.insights.map((insight, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-primary">{index + 1}</span>
                  </div>
                  <p className="text-sm">{insight}</p>
                </div>
              ))}
            </div>

            <div className="bg-white/60 rounded-lg p-4 border border-primary/10">
              <p className="text-sm font-medium text-primary">
                💡 {digest.motivation}
              </p>
            </div>
          </>
        )}
      </Card>

      {/* Main Dashboard Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Profile & Progress */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Summary */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Profile</h3>
              <Button variant="ghost" size="sm">Edit</Button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Institution</p>
                <p className="font-medium">IIT Bombay, CS</p>
              </div>
              <div>
                <p className="text-muted-foreground">CGPA</p>
                <p className="font-medium">8.50/10.0</p>
              </div>
              <div>
                <p className="text-muted-foreground">Target</p>
                <p className="font-medium">MS CS, Spring 2027</p>
              </div>
              <div>
                <p className="text-muted-foreground">Countries</p>
                <p className="font-medium">USA, Canada, UK</p>
              </div>
            </div>
          </Card>

          {/* Progress Tracker */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Overall Progress</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Test Prep</span>
                  <span className="font-medium">35%</span>
                </div>
                <Progress value={35} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Applications</span>
                  <span className="font-medium">15%</span>
                </div>
                <Progress value={15} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Documents</span>
                  <span className="font-medium">60%</span>
                </div>
                <Progress value={60} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Financial Planning</span>
                  <span className="font-medium">20%</span>
                </div>
                <Progress value={20} className="h-2" />
              </div>
            </div>
          </Card>

          {/* Admit Probability */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Admit Probability</h3>
            </div>
            <div className="text-center mb-4">
              <p className="text-sm text-muted-foreground mb-1">Top Choice</p>
              <p className="font-semibold mb-2">{admitProbability.topChoice}</p>
              <div className="text-4xl font-bold text-primary mb-2">
                {admitProbability.probability}%
              </div>
              <Progress value={admitProbability.probability} className="h-2" />
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium mb-1">Strengths:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {admitProbability.strengthAreas.map((area, i) => (
                    <li key={i}>{area}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-medium mb-1">Improve:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {admitProbability.improvementAreas.map((area, i) => (
                    <li key={i}>{area}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </div>

        {/* Center Column - Schedule & Deadlines */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Schedule */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Today's Schedule</h3>
              </div>
              <Link to="/app/schedule">
                <Button variant="ghost" size="sm">View Full</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {scheduleError && (
                <p className="text-red-500 text-sm">{scheduleError}</p>
              )}

              {todayTasks.length === 0 && !scheduleError && (
                <p className="text-muted-foreground text-sm">No tasks scheduled for today.</p>
              )}

              {todayTasks.map((item: any, index: number) => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                  <div className="text-sm font-medium text-muted-foreground w-20">
                    {item.time || "All day"}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.title}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full 
      ${item.priority === "green" ? "bg-primary" : "bg-red-500"}`}
                  />
                </div>
              ))}
            </div>
            <Button className="w-full mt-4" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </Card>

          {/* Upcoming Deadlines */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-warning-orange" />
              <h3 className="font-semibold">Upcoming Deadlines</h3>
            </div>
            <div className="space-y-3">
              {upcomingDeadlines.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="font-medium">{item.program}</p>
                    <p className="text-xs text-muted-foreground">{item.deadline}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-warning-orange">{item.daysLeft} days</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${item.priority === 'high'
                      ? 'bg-error-red/10 text-error-red'
                      : 'bg-warning-orange/10 text-warning-orange'
                      }`}>
                      {item.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/app/test-prep">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Take Diagnostic
                </Button>
              </Link>
              <Link to="/app/programs">
                <Button variant="outline" className="w-full justify-start">
                  <Target className="w-4 h-4 mr-2" />
                  Find Programs
                </Button>
              </Link>
              <Link to="/app/sop">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Write SOP
                </Button>
              </Link>
              <Link to="/app/documents">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Upload Docs
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
