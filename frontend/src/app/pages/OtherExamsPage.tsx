import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import LoadingOverlay from "../components/other-exams/LoadingOverlay";
import ExamSelection from "../components/other-exams/ExamSelection";
import SectionSelection from "../components/other-exams/SectionSelection";
import QuizView from "../components/other-exams/QuizView";
import AWAView from "../components/other-exams/AWAView";
import SectionResult from "../components/other-exams/SectionResult";
import AWAResult from "../components/other-exams/AWAResult";
import AnalyticsView from "../components/other-exams/AnalyticsView";

/* ------------------ TYPES ------------------ */

type ViewState = "exam" | "section" | "quiz" | "section-result" | "awa" | "awa-result";
type TabState = "practice" | "analytics";

/* ------------------ CONFIG ------------------ */

const exams = [
    { id: "gre", title: "GRE", sections: ["Quant", "Verbal", "AWA"] },
    { id: "gmat", title: "GMAT", sections: ["Quant", "Verbal", "Data Insights"] },
    { id: "lsat", title: "LSAT", sections: ["Logical", "Reading Comprehension"] },
];

/* ------------------ DUMMY QUESTIONS ------------------ */



/* ------------------ DUMMY ANALYTICS ------------------ */



/* ------------------ COMPONENT ------------------ */

export default function OtherExamsPage() {
    const [tab, setTab] = useState<TabState>("practice");

    const [view, setView] = useState<ViewState>("exam");
    const [selectedExam, setSelectedExam] = useState<any>(null);
    const [selectedSection, setSelectedSection] = useState<string | null>(null);

    const [answers, setAnswers] = useState<any>({});
    const [currentQ, setCurrentQ] = useState(0);

    const [sectionResult, setSectionResult] = useState<any>(null);
    const [analytics, setAnalytics] = useState<any>(null);
    const [questions, setQuestions] = useState<any[]>([]);
    const [prompt, setPrompt] = useState("");
    const [awaResponse, setAwaResponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [passage, setPassage] = useState("");
    const [reviewData, setReviewData] = useState<any[]>([]);

    const token = localStorage.getItem("accessToken");


    const fetchAnalytics = async () => {
        // replace with real API later
        const res = await fetch(`${API_BASE}/analytics`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setAnalytics(data);
    };

    useEffect(() => {
        if (tab === "analytics") fetchAnalytics();
    }, [tab]);

    /* ------------------ HANDLERS ------------------ */

    const handleAnswer = (ans: string) => {
        setAnswers((prev: any) => ({
            ...prev,
            [currentQ]: ans,
        }));
    };

    const submitSection = async () => {
        if (selectedSection?.toLowerCase() === "awa") return;

        setLoading(true);

        try {
            const formattedAnswers = questions.map((_: any, i: number) => {
                return answers[i] || "";
            });

            const result = await submitAnswersAPI(
                selectedExam.title,
                normalizeSection(selectedSection), // ✅ FIXED
                formattedAnswers,
                questions
            );

            setSectionResult(result);
            setView("section-result");

            const review = questions.map((q: any, i: number) => ({
                question: q.question,
                options: q.options,
                correctAnswer: q.correct_answer,
                userAnswer: answers[i], // already ID ✅
                explanation: q.explanation,
            }));

            setReviewData(review);
            setAnswers({});
            setCurrentQ(0);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    const API_BASE = "http://127.0.0.1:5000/test-module";

    const fetchQuestionsAPI = async (exam: string, section: string) => {
        const res = await fetch(`${API_BASE}/start`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ test_type: exam, section }),
        });
        return res.json();
    };

    const submitAnswersAPI = async (
        exam: string,
        section: string,
        answers: string[],
        questions: any[]
    ) => {
        const res = await fetch(`${API_BASE}/submit`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({
                test_type: exam,
                section,
                answers,
                questions: questions.map((q) => ({
                    correct_answer: q.correct_answer,
                })),
            }),
        });
        return res.json();
    };

    const submitAWAAPI = async (prompt: string, response: string) => {
        const res = await fetch(`${API_BASE}/submit-awa`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ prompt, response }),
        });
        return res.json();
    };
    const getOptionId = (opt: any) => {
        if (typeof opt === "string") {
            const match = opt.match(/^([A-Z])/);
            return match ? match[1] : "";
        }
        return opt.id;
    };

    const getOptionText = (opt: any) => {
        if (typeof opt === "string") {
            return opt.replace(/^[A-Z]\.\s*/, "");
        }
        return opt.text;
    };

    const normalizeSection = (section: string) => {
        const map: any = {
            "Quant": "quant",
            "Verbal": "verbal",
            "AWA": "awa",
            "Data Insights": "data_insights",
            "Logical": "logical_reasoning",
            "Reading Comprehension": "reading_comprehension",
        };

        return map[section] || section.toLowerCase();
    };

    const transformData = (sections: any) => {
        return Object.entries(sections).map(([name, data]: any) => ({
            name: name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            avg: data.average_score,
            best: data.best_score,
            latest: data.latest_score,
            improvement: data.improvement,
        }));
    };


    /* ------------------ UI ------------------ */

    return (
        <>
            <LoadingOverlay loading={loading} />
            <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
                {/* HEADER */}
                <div>
                    <h1 className="text-3xl font-bold">Other Exams</h1>
                    <p className="text-muted-foreground">
                        Practice exams or track your performance over time.
                    </p>
                </div>

                {/* ---------------- TABS ---------------- */}
                <div className="flex gap-3">
                    <Button
                        variant={tab === "practice" ? "default" : "outline"}
                        onClick={() => setTab("practice")}
                    >
                        Practice
                    </Button>

                    <Button
                        variant={tab === "analytics" ? "default" : "outline"}
                        onClick={() => setTab("analytics")}
                    >
                        Analytics
                    </Button>
                </div>

                {/* ================================================= */}
                {/* ================= PRACTICE TAB =================== */}
                {/* ================================================= */}

                {tab === "practice" && (
                    <>
                        {/* EXAM */}
                        {view === "exam" && (
                            <ExamSelection
                                exams={exams}
                                onSelect={(exam: any) => {
                                    setSelectedExam(exam);
                                    setView("section");
                                }}
                            />
                        )}

                        {/* SECTION */}
                        {view === "section" && (
                            <SectionSelection
                                selectedExam={selectedExam}
                                onBack={() => setView("exam")}
                                onSelectSection={async (section: string) => {
                                    setSelectedSection(section);
                                    setLoading(true);

                                    try {
                                        const data = await fetchQuestionsAPI(
                                            selectedExam.title,
                                            normalizeSection(section)
                                        );

                                        if (normalizeSection(section) === "awa") {
                                            setPrompt(data.prompt);
                                            setView("awa");
                                        } else {
                                            setQuestions(data?.questions || []);
                                            setPassage(data?.passage || "");
                                            setView("quiz");
                                        }
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                            />
                        )}

                        {/* QUIZ */}
                        {view === "quiz" && questions?.length > 0 && (
                            <QuizView
                                questions={questions}
                                currentQ={currentQ}
                                answers={answers}
                                passage={passage}
                                onBack={() => setView("section")}
                                onAnswer={handleAnswer}
                                onNext={() => setCurrentQ((q) => q + 1)}
                                onPrev={() => setCurrentQ((q) => q - 1)}
                                onSubmit={submitSection}
                                getOptionId={getOptionId}
                                getOptionText={getOptionText}
                            />
                        )}
                        {view === "awa" && (
                            <AWAView
                                prompt={prompt}
                                awaResponse={awaResponse}
                                setAwaResponse={setAwaResponse}
                                onBack={() => setView("section")}
                                onSubmit={async () => {
                                    setLoading(true);

                                    try {
                                        const result = await submitAWAAPI(prompt, awaResponse);
                                        setSectionResult(result);
                                        setView("awa-result");
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                            />
                        )}

                        {/* SECTION RESULT */}
                        {view === "section-result" && sectionResult && (
                            <SectionResult
                                selectedSection={selectedSection}
                                sectionResult={sectionResult}
                                reviewData={reviewData}
                                onBack={() => setView("section")}
                            />
                        )}
                        {view === "awa-result" && sectionResult && (
                            <AWAResult
                                sectionResult={sectionResult}
                                onBack={() => setView("section")}
                            />
                        )}
                    </>
                )}

                {/* ================================================= */}
                {/* ================= ANALYTICS TAB ================== */}
                {/* ================================================= */}

                {tab === "analytics" && analytics && (
                    <AnalyticsView
                        analytics={analytics}
                        transformData={transformData}
                    />
                )}
            </div>
        </>
    );
}



