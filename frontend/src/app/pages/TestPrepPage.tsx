import { useState, useEffect, useRef } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Progress } from "../components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { Play, Mic, Square, MessageSquare, Award } from "lucide-react";
import { motion } from "motion/react";

export default function TestPrepPage() {
  // --- State ---
  const [skillProfile, setSkillProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [difficultyModal, setDifficultyModal] = useState(false);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "">("");

  const [speakingModal, setSpeakingModal] = useState(false);
  const [question, setQuestion] = useState<any>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const [resultsModal, setResultsModal] = useState(false);
  const [speakingResults, setSpeakingResults] = useState<any>(null);

  const [writingModal, setWritingModal] = useState(false);
  const [writingText, setWritingText] = useState("");
  // WRITING STATES
  const [writingQuestion, setWritingQuestion] = useState<any>(null);
  const [writingQuestionId, setWritingQuestionId] = useState<string | null>(null);
  const [writingResultsModal, setWritingResultsModal] = useState(false);
  const [writingResults, setWritingResults] = useState<any>(null);

  const wordCount = writingText.trim().split(/\s+/).filter(Boolean).length;
  const targetWords = 500;

  const [mockModal, setMockModal] = useState(false);
  const [diagnosticId, setDiagnosticId] = useState<string | null>(null);
  const [mockStep, setMockStep] = useState<"intro" | "reading" | "speaking" | "writing" | "result">("intro");
  const [mockQuestions, setMockQuestions] = useState<any>(null);
  const [mockSummary, setMockSummary] = useState<any>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  // ======================================================================================
  // 1) Fetch Skill Profile on Load
  // ======================================================================================
  useEffect(() => {
    const fetchSkillProfile = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      try {
        const res = await fetch("http://localhost:5000/test-prep/skill-profile", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (res.ok) {
          setSkillProfile(data);
        }
      } catch (err) {
        console.error("Skill Profile Load Error:", err);
      }

      setLoading(false);
    };

    fetchSkillProfile();
  }, []);

  // ======================================================================================
  // 2) Fetch Speaking Question (after difficulty chosen)
  // ======================================================================================
  const fetchSpeakingQuestion = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token || !difficulty) return;

    try {
      const res = await fetch("http://localhost:5000/test-prep/speaking-question", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          difficulty,
          part: "Part 2",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setQuestion(data);
        setSpeakingModal(true);
      }
    } catch (err) {
      console.error("Failed to load speaking question", err);
    }
  };

  // ======================================================================================
  // 3) Recording Logic
  // ======================================================================================
  const startRecording = async () => {
    setRecordingTime(0);
    audioChunks.current = [];

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const recorder = new MediaRecorder(stream, {
      mimeType: "audio/webm"
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        audioChunks.current.push(e.data);
      }
    };

    recorder.start();
    setMediaRecorder(recorder);
    setIsRecording(true);
  };

  const stopRecording = async () => {
    if (!mediaRecorder) return;

    mediaRecorder.stop();
    setIsRecording(false);

    mediaRecorder.onstop = async () => {
      setSpeakingResults(null);
      setResultsModal(true);

      const webmBlob = new Blob(audioChunks.current, { type: "audio/webm" });

      // Stop mic
      mediaRecorder.stream.getTracks().forEach(track => track.stop());

      // Convert to WAV
      const arrayBuffer = await webmBlob.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const wavBlob = encodeWAV(audioBuffer);

      audioContext.close();

      await uploadAudio(wavBlob);
    };
  };

  // ======================================================================================
  // 4) Upload Audio to Backend → Get Metrics
  // ======================================================================================
  const uploadAudio = async (blob: Blob) => {
    const token = localStorage.getItem("accessToken");
    const form = new FormData();

    form.append("audio", blob, "recording.wav");
    form.append("difficulty", difficulty);

    try {
      const res = await fetch("http://localhost:5000/speaking/session", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      const data = await res.json();

      if (res.ok) {
        setSpeakingResults(data);
        setResultsModal(true);
      }
    } catch (err) {
      console.error("Audio upload error", err);
    }
  };
  const encodeWAV = (audioBuffer: AudioBuffer) => {
    const numOfChan = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numOfChan * 2 + 44;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);

    const channels = [];
    let offset = 0;
    let pos = 0;

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };

    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    // RIFF header
    setUint32(0x46464952);
    setUint32(length - 8);
    setUint32(0x45564157);

    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(numOfChan);
    setUint32(audioBuffer.sampleRate);
    setUint32(audioBuffer.sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);

    setUint32(0x61746164);
    setUint32(length - pos - 4);

    for (let i = 0; i < numOfChan; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < numOfChan; i++) {
        const sample = Math.max(-1, Math.min(1, channels[i][offset]));
        view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        pos += 2;
      }
      offset++;
    }

    return new Blob([buffer], { type: "audio/wav" });
  };

  const fetchWritingQuestion = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      const res = await fetch("http://localhost:5000/test-prep/writing-question", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task_type: "Task 2",
          difficulty: "medium",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setWritingQuestion(data.prompt);
        setWritingQuestionId(data.question_id);
        setWritingModal(true);
      }
    } catch (err) {
      console.error("Failed to fetch writing question", err);
    }
  };
  const submitWritingAnswer = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token || !writingQuestionId) return;

    try {
      const res = await fetch("http://localhost:5000/test-prep/writing-submit", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question_id: writingQuestionId,
          response_text: writingText,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setWritingResults(data);
        setWritingResultsModal(true);
      }
    } catch (err) {
      console.error("Writing submit error", err);
    }
  };

  const startMockTest = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      const res = await fetch("http://localhost:5000/test-prep/diagnostic/start", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setDiagnosticId(data.diagnostic_id);
        setMockQuestions(data.questions);
        setMockStep("reading");
        setMockModal(true);
      }
    } catch (err) {
      console.error("Mock test start error:", err);
    }
  };

  const finalizeDiagnostic = async () => {
    const token = localStorage.getItem("accessToken");

    const res = await fetch("http://localhost:5000/test-prep/diagnostic/finalize", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ diagnostic_id: diagnosticId })
    });

    const data = await res.json();

    if (res.ok) {
      setMockSummary(data);
      setMockStep("result");
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Test Prep Hub</h1>
        <p className="text-muted-foreground">
          Prepare for your English proficiency tests with adaptive practice
        </p>
      </div>

      {/* ====================================================================================== */}
      {/*  TABS */}
      {/* ====================================================================================== */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="practice">Practice</TabsTrigger>
          <TabsTrigger value="mock">Full Mock Test</TabsTrigger>
        </TabsList>

        {/* ====================================================================================== */}
        {/* OVERVIEW TAB */}
        {/* ====================================================================================== */}
        <TabsContent value="overview" className="space-y-6">
          <Card className="p-6">
            {loading ? (
              <p>Loading...</p>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Your {skillProfile?.test_type || "Test"} Progress
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Target Score: {skillProfile?.target_score}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">
                      {(
                        Object.values(skillProfile?.scores || {}).reduce(
                          (a: number, b: number) => a + b,
                          0
                        ) / 4
                      ).toFixed(1)}
                    </p>
                    <p className="text-sm text-muted-foreground">Current Average</p>
                  </div>
                </div>

                {/* Skills Breakdown */}
                <div className="grid md:grid-cols-2 gap-6">
                  {Object.entries(skillProfile?.scores || {}).map(([skill, score]) => {
                    const gap = skillProfile?.gaps[skill];
                    const target = skillProfile?.target_score;
                    const progress = (score / target) * 100;
                    const isWeakest = skill === skillProfile?.weakest_skill;

                    return (
                      <div
                        key={skill}
                        className={`p-4 rounded-lg border ${isWeakest ? "border-warning-orange bg-warning-orange/5" : "border-border"
                          }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold capitalize flex items-center gap-2">
                            {skill}
                            {isWeakest && (
                              <span className="text-xs bg-warning-orange text-white px-2 py-0.5 rounded">
                                Focus Area
                              </span>
                            )}
                          </h3>
                          <span className="text-2xl font-bold">{score}</span>
                        </div>
                        <Progress value={progress} className="h-2 mb-2" />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Target: {target}</span>
                          <span className={gap > 0 ? "text-warning-orange" : "text-success-green"}>
                            {gap > 0 ? `Gap: ${gap.toFixed(1)}` : "✓ On Target"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Card>
        </TabsContent>

        {/* ====================================================================================== */}
        {/* PRACTICE TAB */}
        {/* ====================================================================================== */}
        <TabsContent value="practice" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* SPEAKING PRACTICE */}
            <Card
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setDifficultyModal(true)}
            >
              <div className="w-12 h-12 bg-success-green/20 rounded-lg flex items-center justify-center mb-4">
                <Mic className="w-6 h-6 text-success-green" />
              </div>
              <h3 className="font-semibold mb-2">Speaking Practice</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Record responses and get AI feedback
              </p>
              
                <Button size="sm" variant="outline">
                  <Play className="w-4 h-4 mr-2" />
                  Start
                </Button>
              
            </Card>

            {/* WRITING */}
            <Card
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => fetchWritingQuestion()}
            >
              <div className="w-12 h-12 bg-warning-orange/20 rounded-lg flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-warning-orange" />
              </div>
              <h3 className="font-semibold mb-2">Writing Practice</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Essay prompts with AI scoring & feedback
              </p>
              <Button size="sm" variant="outline">
                <Play className="w-4 h-4 mr-2" />
                Start
              </Button>
            </Card>
          </div>
        </TabsContent>

        {/* ====================================================================================== */}
        {/* MOCK TEST TAB */}
        {/* ====================================================================================== */}
        <TabsContent value="mock" className="space-y-6">
          <Card className="p-8 text-center">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Full IELTS Mock Test</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Take a full-length test with Listening, Reading, Writing, and Speaking sections.
            </p>
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-accent"
              onClick={() => startMockTest()}
            >
              Start Mock Test
            </Button>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ====================================================================================== */}
      {/* MODAL 1: Difficulty Selection */}
      {/* ====================================================================================== */}
      <Dialog open={difficultyModal} onOpenChange={setDifficultyModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select Difficulty Level</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {["easy", "medium", "hard"].map((lvl) => (
              <Button
                key={lvl}
                className="w-full capitalize"
                variant={difficulty === lvl ? "default" : "outline"}
                onClick={() => setDifficulty(lvl as any)}
              >
                {lvl}
              </Button>
            ))}

            <Button
              className="w-full bg-primary text-white"
              disabled={!difficulty}
              onClick={() => {
                setDifficultyModal(false);
                fetchSpeakingQuestion();
              }}
            >
              Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ====================================================================================== */}
      {/* MODAL 2: Speaking Question + Recording */}
      {/* ====================================================================================== */}
      <Dialog open={speakingModal} onOpenChange={setSpeakingModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Speaking Practice — Part 2</DialogTitle>
          </DialogHeader>

          {question ? (
            <div className="space-y-6">
              {/* Cue Card */}
              <Card className="p-6 bg-muted/30">
                <h3 className="font-semibold mb-3">Cue Card</h3>
                <p className="whitespace-pre-line text-sm">{question.cue_card}</p>
              </Card>

              {/* Follow Up */}
              <div>
                <h3 className="font-semibold mb-3">Follow-up Questions</h3>
                <ul className="space-y-2">
                  {question.follow_up_questions.map((q: string, i: number) => (
                    <li key={i} className="text-sm flex gap-2">
                      <span className="text-primary">{i + 1}.</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recording */}
              <div className="text-center space-y-4">
                <motion.button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-20 h-20 rounded-full flex items-center justify-center ${isRecording ? "bg-red-500" : "bg-primary"
                    } text-white mx-auto`}
                  whileHover={{ scale: 1.05 }}
                >
                  {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </motion.button>

                <p className="text-sm text-muted-foreground">
                  {isRecording ? `Recording: ${recordingTime}s` : "Click to begin recording"}
                </p>
              </div>
            </div>
          ) : (
            <p>Loading question…</p>
          )}
        </DialogContent>
      </Dialog>

      {/* ====================================================================================== */}
      {/* MODAL 3: Speaking Results */}
      {/* ====================================================================================== */}
      <Dialog open={resultsModal} onOpenChange={setResultsModal}>
        <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Speaking Analysis Results</DialogTitle>
          </DialogHeader>

          {speakingResults ? (
            <div className="space-y-8">

              {/* 2 Column Layout */}
              <div className="grid grid-cols-2 gap-6">

                {/* Left Column — Metrics */}
                <Card className="p-6 h-fit">
                  <h3 className="font-semibold mb-4">Performance Metrics</h3>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {Object.entries(speakingResults.metrics).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</p>
                        <p className="font-semibold">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Right Column — Transcript */}
                <Card className="p-6 max-h-[70vh] overflow-y-auto">
                  <h3 className="font-semibold mb-3">Transcript</h3>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {speakingResults.transcript_preview}
                  </p>
                </Card>

              </div>

              {/* Strengths */}
              <div>
                <h3 className="font-semibold mb-2">Strengths</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {speakingResults.feedback.strengths.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              {/* Areas to Improve */}
              <div>
                <h3 className="font-semibold mb-2">Areas to Improve</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {speakingResults.feedback.areas_to_improve.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  setResultsModal(false);
                  setSpeakingModal(false);
                  setRecordingTime(0);
                }}
              >
                Try Another Topic
              </Button>

            </div>
          ) : (
            <p>Processing...</p>
          )}
        </DialogContent>
      </Dialog>

      {/* ====================================================================================== */}
      {/* MODAL 4: Writing Practice */}
      {/* ====================================================================================== */}
      {/* WRITING INPUT MODAL */}
      <Dialog open={writingModal} onOpenChange={setWritingModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Writing Practice — Task 2</DialogTitle>
          </DialogHeader>

          {writingQuestion ? (
            <div className="space-y-6">
              {/* Prompt */}
              <Card className="p-6 bg-muted/30">
                <p className="text-sm whitespace-pre-line">{writingQuestion}</p>
              </Card>

              {/* Word Counter */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Words: {wordCount} / 500</span>
                <span className={wordCount < 500 ? "text-warning-orange" : "text-success-green"}>
                  {wordCount < 500 ? `${500 - wordCount} more needed` : "✓ Target reached"}
                </span>
              </div>

              {/* Textarea */}
              <Textarea
                value={writingText}
                onChange={(e) => setWritingText(e.target.value)}
                placeholder="Start typing your essay..."
                className="min-h-[300px] font-mono text-sm"
              />

              {/* Submit + Clear */}
              <div className="flex gap-3">
                <Button
                  className="flex-1 bg-primary text-primary-foreground"
                  disabled={wordCount < targetWords}
                  onClick={submitWritingAnswer}
                >
                  Submit for Review
                </Button>
                <Button variant="outline" onClick={() => setWritingText("")}>
                  Clear
                </Button>
              </div>
            </div>
          ) : (
            <p>Loading question…</p>
          )}
        </DialogContent>
      </Dialog>
      {/* WRITING RESULTS MODAL */}
      <Dialog open={writingResultsModal} onOpenChange={setWritingResultsModal}>
        <DialogContent className="w-[90vw] max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Writing Analysis Results</DialogTitle>
          </DialogHeader>

          {writingResults ? (
            <div className="space-y-6">
              {/* Band Score */}
              <Card className="p-6 text-center bg-primary/10">
                <p className="text-4xl font-bold text-primary">{writingResults.overall_band}</p>
                <p className="text-sm text-muted-foreground">Overall Band</p>
              </Card>

              {/* Metrics Grid */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Score Breakdown</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Task Response:</strong> {writingResults.task_response}</div>
                  <div><strong>Coherence & Cohesion:</strong> {writingResults.coherence_cohesion}</div>
                  <div><strong>Lexical Resource:</strong> {writingResults.lexical_resource}</div>
                  <div><strong>Grammar Range & Accuracy:</strong> {writingResults.grammar_range_accuracy}</div>
                </div>
              </Card>

              {/* Feedback */}
              <div>
                <h3 className="font-semibold mb-2">Feedback</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {writingResults.feedback.map((line: string, i: number) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              {/* Improvement Suggestions */}
              <div>
                <h3 className="font-semibold mb-2">Suggestions for Improvement</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {writingResults.improvement_suggestions.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  setWritingResultsModal(false);
                  setWritingModal(false);
                  setWritingText("");
                }}
              >
                Try Another Topic
              </Button>
            </div>
          ) : (
            <p>Processing...</p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={mockModal} onOpenChange={setMockModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Full IELTS Mock Test</DialogTitle>
          </DialogHeader>

          {/* READING SECTION */}
          {mockStep === "reading" && mockQuestions?.reading && (
            <ReadingSection
              data={mockQuestions.reading}
              diagnosticId={diagnosticId}
              onComplete={() => setMockStep("speaking")}
            />
          )}

          {/* SPEAKING SECTION */}
          {mockStep === "speaking" && (
            <SpeakingSection
              diagnosticId={diagnosticId}
              speakingData={mockQuestions.speaking}
              onComplete={() => setMockStep("writing")}
            />
          )}

          {/* WRITING SECTION */}
          {mockStep === "writing" && (
            <WritingSection
              diagnosticId={diagnosticId}
              onFinish={() => finalizeDiagnostic()}
            />
          )}

          {/* FINAL RESULTS */}
          {mockStep === "result" && (
            <FinalResultsSection summary={mockSummary} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReadingSection({ data, diagnosticId, onComplete }) {
  const [answers, setAnswers] = useState({});

  const submitReading = async () => {
    const token = localStorage.getItem("accessToken");

    const body = {
      diagnostic_id: diagnosticId,
      answers: Object.values(answers),
      questions: data.questions
    };

    const res = await fetch("http://localhost:5000/test-prep/diagnostic/reading-submit", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 bg-muted/40">
        <p className="whitespace-pre-line">{data.passage}</p>
      </Card>

      {data.questions.map((q, i) => (
        <Card key={i} className="p-4">
          <p className="font-medium mb-3">{q.question}</p>

          {q.options.map((opt, idx) => {
            const letter = opt.charAt(0);
            return (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <input
                  type="radio"
                  name={`q${i}`}
                  value={letter}
                  onChange={() =>
                    setAnswers(prev => ({ ...prev, [i]: letter }))
                  }
                />
                <label>{opt}</label>
              </div>
            );
          })}
        </Card>
      ))}

      <Button
        className="w-full bg-primary text-white"
        disabled={Object.keys(answers).length !== data.questions.length}
        onClick={submitReading}
      >
        Submit Reading Section
      </Button>
    </div>
  );
}

function FinalResultsSection({ summary }) {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-primary/10 text-center">
        <p className="text-3xl font-bold">{summary.average_band}</p>
        <p className="text-muted-foreground">Overall Band</p>
      </Card>

      <Card className="p-6">
        <p><strong>Reading:</strong> {summary.reading}</p>
        <p><strong>Speaking:</strong> {summary.speaking}</p>
        <p><strong>Writing:</strong> {summary.writing}</p>
      </Card>

      <Button className="w-full" onClick={() => window.location.reload()}>
        Close
      </Button>
    </div>
  );
}

function SpeakingSection({ diagnosticId, speakingData, onComplete }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const [results, setResults] = useState<any>(null);

  // timer
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  const startRecording = async () => {
    setRecordingTime(0);
    audioChunks.current = [];

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunks.current.push(e.data);
    };

    recorder.start();
    setMediaRecorder(recorder);
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (!mediaRecorder) return;

    // attach FIRST
    mediaRecorder.onstop = async () => {
      // stop microphone tracks
      mediaRecorder.stream.getTracks().forEach(track => track.stop());

      const blob = new Blob(audioChunks.current, { type: "audio/webm" });

      const arrayBuffer = await blob.arrayBuffer();
      const ctx = new AudioContext();
      const audioBuf = await ctx.decodeAudioData(arrayBuffer);
      const wavBlob = encodeWAV(audioBuf);
      ctx.close();

      await uploadSpeaking(wavBlob);
    };

    setIsRecording(false);
    mediaRecorder.stop();
  };

  const uploadSpeaking = async (wavBlob: Blob) => {
    const token = localStorage.getItem("accessToken");
    const form = new FormData();
    form.append("audio", wavBlob, "recording.wav");
    form.append("diagnostic_id", diagnosticId);

    const res = await fetch("http://localhost:5000/speaking/session", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });

    const data = await res.json();
    if (res.ok) {
      setResults(data);
    }
  };
  const encodeWAV = (audioBuffer: AudioBuffer) => {
    const numOfChan = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numOfChan * 2 + 44;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);

    const channels = [];
    let offset = 0;
    let pos = 0;

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };

    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    // RIFF header
    setUint32(0x46464952);
    setUint32(length - 8);
    setUint32(0x45564157);

    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(numOfChan);
    setUint32(audioBuffer.sampleRate);
    setUint32(audioBuffer.sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);

    setUint32(0x61746164);
    setUint32(length - pos - 4);

    for (let i = 0; i < numOfChan; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < numOfChan; i++) {
        const sample = Math.max(-1, Math.min(1, channels[i][offset]));
        view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        pos += 2;
      }
      offset++;
    }

    return new Blob([buffer], { type: "audio/wav" });
  };

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-xl">Speaking Section</h2>

      {/* Cue Card */}
      <Card className="p-6 bg-muted/30">
        <h3 className="font-semibold mb-3">Cue Card</h3>
        <p className="whitespace-pre-line">{speakingData.cue_card}</p>
      </Card>

      {/* Recording Area */}
      {!results && (
        <div className="text-center space-y-4">
          <motion.button
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center ${isRecording ? "bg-red-500" : "bg-primary"
              } text-white mx-auto`}
            whileHover={{ scale: 1.05 }}
          >
            {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </motion.button>

          <p className="text-sm text-muted-foreground">
            {isRecording ? `Recording: ${recordingTime}s` : "Click to begin recording"}
          </p>
        </div>
      )}

      {/* Result */}
      {results && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Transcript</h3>
          <p className="text-sm whitespace-pre-wrap">{results.transcript_preview}</p>

          <h3 className="font-semibold mt-6 mb-2">Performance Metrics</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {Object.entries(results.metrics).map(([k, v]) => (
              <div key={k}>
                <p className="text-muted-foreground">{k.replace(/_/g, " ")}</p>
                <p className="font-medium">{String(v)}</p>
              </div>
            ))}
          </div>

          <h3 className="font-semibold mt-6 mb-2">Strengths</h3>
          <ul className="list-disc ml-6 mb-4 text-muted-foreground text-sm">
            {results.feedback.strengths.map((s: string, i: number) => (
              <li key={i}>{s}</li>
            ))}
          </ul>

          <Button className="w-full" onClick={onComplete}>
            Continue to Writing Section →
          </Button>
        </Card>
      )}
    </div>
  );
}

function WritingSection({ diagnosticId, onFinish }) {
  const [question, setQuestion] = useState(null);
  const [questionId, setQuestionId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    fetchWritingQuestion();
  }, []);

  const fetchWritingQuestion = async () => {
    const token = localStorage.getItem("accessToken");

    const res = await fetch("http://localhost:5000/test-prep/writing-question", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setQuestion(data.prompt);
      setQuestionId(data.question_id);
    }
  };

  const submitWriting = async () => {
    const token = localStorage.getItem("accessToken");

    const res = await fetch("http://localhost:5000/test-prep/writing-submit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question_id: questionId,
        response_text: text,
        diagnostic_id: diagnosticId,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setResult(data);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-xl">Writing Section</h2>

      {/* Question */}
      {question && (
        <Card className="p-6 bg-muted/30">
          <p className="whitespace-pre-line text-sm">{question}</p>
        </Card>
      )}

      {/* Editor */}
      {!result && (
        <>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Words: {wordCount}</span>
            <span className={wordCount < 500 ? "text-orange-500" : "text-green-600"}>
              {wordCount < 500 ? `${500 - wordCount} more needed` : "✓ Minimum reached"}
            </span>
          </div>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[250px] font-mono text-sm"
            placeholder="Write your essay here..."
          />

          <Button
            className="w-full bg-primary text-white"
            disabled={wordCount < 500}
            onClick={submitWriting}
          >
            Submit Writing →
          </Button>
        </>
      )}

      {/* Result */}
      {result && (
        <Card className="p-6">
          <h3 className="text-3xl font-bold text-center mb-2">{result.overall_band}</h3>
          <p className="text-center text-muted-foreground mb-4">Overall Band</p>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><strong>Task Response:</strong> {result.task_response}</div>
            <div><strong>Coherence & Cohesion:</strong> {result.coherence_cohesion}</div>
            <div><strong>Lexical Resource:</strong> {result.lexical_resource}</div>
            <div><strong>Grammar Range & Accuracy:</strong> {result.grammar_range_accuracy}</div>
          </div>

          <h3 className="font-semibold mt-6 mb-2">Feedback</h3>
          <ul className="list-disc ml-6 text-sm text-muted-foreground space-y-1">
            {result.feedback.map((f: string, i: number) => (
              <li key={i}>{f}</li>
            ))}
          </ul>

          <Button className="w-full mt-6" onClick={onFinish}>
            Finish Mock Test →
          </Button>
        </Card>
      )}
    </div>
  );
}