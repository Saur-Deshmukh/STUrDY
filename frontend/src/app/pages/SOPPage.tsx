import { useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { FileText, Lightbulb, Mail, Download } from 'lucide-react';

export default function SOPPage() {
  const [sopForm, setSOPForm] = useState({
    sop_text: '',
    target_university: '',
    program_name: '',
    career_goal: '',
  });
  const [showFeedback, setShowFeedback] = useState(false);
  const [backendFeedback, setBackendFeedback] = useState(null);
  const [coldEmailResult, setColdEmailResult] = useState(null);
  const [coldEmailForm, setColdEmailForm] = useState({
    professor_name: "",
    university: "",
    paper_abstract: "",
    student_background: "",
    relevant_project: "",
    intended_duration: "",
  });

  const [loadingColdEmail, setLoadingColdEmail] = useState(false);

  const wordCount = sopForm.sop_text.trim().split(/\s+/).filter(Boolean).length;



  const handleGenerateFeedback = async () => {
    if (wordCount < 50) return;

    try {
      const token = localStorage.getItem("accessToken");

      const response = await fetch("http://localhost:5000/sop/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sop_text: sopForm.sop_text,
          target_university: sopForm.target_university,
          program_name: sopForm.program_name,
          career_goal: sopForm.career_goal,
        }),
      });

      if (!response.ok) {
        console.error("API Error", await response.text());
        return;
      }

      const data = await response.json();
      console.log("Backend SOP Analysis:", data);
      setBackendFeedback(data);
      setShowFeedback(true);

    } catch (error) {
      console.error("Request failed:", error);
    }
  };

  const generateColdEmail = async () => {
    try {
      setLoadingColdEmail(true);

      const token = localStorage.getItem("accessToken");

      const response = await fetch("http://localhost:5000/cold-email/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(coldEmailForm),
      });

      if (!response.ok) {
        console.error("API Error:", await response.text());
        setLoadingColdEmail(false);
        return;
      }

      const data = await response.json();
      setColdEmailResult(data);
      setLoadingColdEmail(false);

    } catch (err) {
      console.error(err);
      setLoadingColdEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">SOP & Application Assistant</h1>
        <p className="text-muted-foreground">Get AI-powered feedback on your statement of purpose</p>
      </div>

      <Tabs defaultValue="sop" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sop">SOP Builder</TabsTrigger>
          <TabsTrigger value="cold-email">Cold Email</TabsTrigger>
        </TabsList>

        {/* SOP Builder Tab */}
        <TabsContent value="sop" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left: Input Form & Editor */}
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Program Details</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="university">Target University</Label>
                    <Input
                      id="university"
                      value={sopForm.target_university}
                      onChange={(e) => setSOPForm({ ...sopForm, target_university: e.target.value })}
                      placeholder="e.g., Stanford University"
                    />
                  </div>
                  <div>
                    <Label htmlFor="program">Program Name</Label>
                    <Input
                      id="program"
                      value={sopForm.program_name}
                      onChange={(e) => setSOPForm({ ...sopForm, program_name: e.target.value })}
                      placeholder="e.g., MS in Computer Science"
                    />
                  </div>
                  <div>
                    <Label htmlFor="goal">Career Goal</Label>
                    <Input
                      id="goal"
                      value={sopForm.career_goal}
                      onChange={(e) => setSOPForm({ ...sopForm, career_goal: e.target.value })}
                      placeholder="e.g., AI Research Scientist"
                    />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Your SOP</h3>
                  <span className="text-sm text-muted-foreground">
                    {wordCount} words
                  </span>
                </div>
                <Textarea
                  value={sopForm.sop_text}
                  onChange={(e) => setSOPForm({ ...sopForm, sop_text: e.target.value })}
                  placeholder="Write your statement of purpose here..."
                  className="min-h-[400px] font-mono text-sm"
                />
                <Button
                  onClick={handleGenerateFeedback}
                  className="w-full mt-4 bg-primary text-primary-foreground hover:bg-accent"
                  disabled={wordCount < 50}
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Generate AI Feedback
                </Button>
              </Card>
            </div>

            {/* Right: AI Feedback Panel */}
            <div className="space-y-6">
              {showFeedback ? (
                <>
                  {/* Rubric Scores */}
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Rubric Scores</h3>
                    <div className="space-y-4">
                      {Object.entries(backendFeedback.rubric_scores).map(([key, value]) => (
                        <div key={key}>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="capitalize">{key}</span>
                            <span className="font-semibold">{value}/10</span>
                          </div>
                          <Progress value={value * 10} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Generic Phrases */}
                  <Card className="p-6 bg-warning-orange/5 border-warning-orange/20">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 bg-warning-orange/20 rounded-lg flex items-center justify-center">
                        <FileText className="w-4 h-4 text-warning-orange" />
                      </div>
                      <h3 className="font-semibold">Generic Phrases Detected</h3>
                    </div>
                    <ul className="space-y-2">
                      {backendFeedback.generic_phrases_detected.map((phrase, i) => (
                        <li key={i} className="text-sm">{phrase}</li>
                      ))}
                    </ul>
                  </Card>

                  {/* Missing Elements */}
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Missing Elements</h3>
                    <ul className="space-y-2">
                      {backendFeedback.missing_elements.map((element, i) => (
                        <li key={i} className="text-sm flex gap-2">
                          <span className="text-error-red">•</span>
                          <span>{element}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>

                  {/* Improvement Suggestions */}
                  <Card className="p-6 bg-success-green/5 border-success-green/20">
                    <h3 className="font-semibold mb-4">Improvement Suggestions</h3>
                    <ul className="space-y-2">
                      {backendFeedback.improvement_suggestions.map((suggestion, i) => (
                        <li key={i} className="text-sm flex gap-2">
                          <span className="text-success-green">✓</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </>
              ) : (
                <Card className="p-12 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    Write at least 50 words in your SOP to generate AI feedback
                  </p>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Cold Email Tab */}
        <TabsContent value="cold-email" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Generate Professor Cold Email</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Create a personalized research inquiry email based on professor's work and your background
            </p>

            <div className="grid md:grid-cols-2 gap-6">

              {/* ---------------- LEFT FORM ---------------- */}
              <div className="space-y-4">
                <div>
                  <Label>Professor Name</Label>
                  <Input
                    value={coldEmailForm.professor_name}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, professor_name: e.target.value })}
                    placeholder="Dr. Emily Carter"
                  />
                </div>

                <div>
                  <Label>University</Label>
                  <Input
                    value={coldEmailForm.university}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, university: e.target.value })}
                    placeholder="Stanford University"
                  />
                </div>

                <div>
                  <Label>Paper Abstract / Research Area</Label>
                  <Textarea
                    className="h-24"
                    value={coldEmailForm.paper_abstract}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, paper_abstract: e.target.value })}
                    placeholder="Paste paper abstract or summarize research area..."
                  />
                </div>

                <div>
                  <Label>Your Background</Label>
                  <Textarea
                    className="h-24"
                    value={coldEmailForm.student_background}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, student_background: e.target.value })}
                    placeholder="Third year CS student focusing on ML and robotics..."
                  />
                </div>

                <div>
                  <Label>Relevant Project</Label>
                  <Textarea
                    className="h-24"
                    value={coldEmailForm.relevant_project}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, relevant_project: e.target.value })}
                    placeholder="e.g., RL-based robotic arm simulation using PPO..."
                  />
                </div>

                <div>
                  <Label>Intended Duration</Label>
                  <Input
                    value={coldEmailForm.intended_duration}
                    onChange={(e) => setColdEmailForm({ ...coldEmailForm, intended_duration: e.target.value })}
                    placeholder="Summer 2026 (3 months)"
                  />
                </div>

                <Button
                  className="w-full bg-primary"
                  onClick={generateColdEmail}
                  disabled={loadingColdEmail}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  {loadingColdEmail ? "Generating..." : "Generate Email"}
                </Button>
              </div>

              {/* ---------------- RIGHT OUTPUT ---------------- */}
              {coldEmailResult ? (
                <div className="space-y-4">

                  <Card className="p-4 bg-muted/30">
                    <Label className="text-xs text-muted-foreground">Subject Line</Label>
                    <p className="text-sm font-medium mt-1">{coldEmailResult.email_subject}</p>

                    <Label className="text-xs text-muted-foreground mt-4 block">Email Body</Label>
                    <div className="text-sm whitespace-pre-line mt-1">
                      {coldEmailResult.email_body}
                    </div>
                  </Card>

                  <div className="p-4 bg-success-green/10 rounded-lg flex justify-between">
                    <div>
                      <p className="text-sm font-medium">Response Probability</p>
                      <p className="text-2xl font-bold text-success-green">
                        {coldEmailResult.response_probability_score}%
                      </p>
                    </div>

                    
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">Copy Email</Button>
                    <Button variant="outline" className="flex-1">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>

                </div>
              ) : (
                <Card className="p-12 text-center">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-semibold mb-2">No email generated yet</p>
                  <p className="text-sm text-muted-foreground">
                    Fill in the form to generate a personalized cold email
                  </p>
                </Card>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}