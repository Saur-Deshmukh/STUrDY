import { useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { FileText, Download, Edit } from 'lucide-react';

export default function LORPage() {
  const [lorForm, setLORForm] = useState({
    recommender_type: 'Professor',
    relationship_duration: '',
    student_strengths: '',
    projects: '',
    target_university: '',
    program_name: '',
  });

  const [highlightedExamples, setHighlightedExamples] = useState<string[]>([]);
  const [lorDraft, setLORDraft] = useState<string>('');
  const [showDraft, setShowDraft] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");
      if (!token) {
        console.error("No access token found");
        return;
      }

      const response = await fetch("http://localhost:5000/lor/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(lorForm),
      });

      if (!response.ok) {
        console.error("API error", await response.text());
        setLoading(false);
        return;
      }

      const data = await response.json();
      setHighlightedExamples(data.highlighted_examples || []);
      setLORDraft(data.lor_draft || '');
      setShowDraft(true);
      setLoading(false);

    } catch (err) {
      console.error("Request failed", err);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Letter of Recommendation Manager</h1>
        <p className="text-muted-foreground">Generate personalized LOR drafts for your recommenders</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Input Form */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Recommender Details</h3>

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Recommender Type */}
              <div>
                <Label>Recommender Type</Label>
                <Select
                  value={lorForm.recommender_type}
                  onValueChange={(value) => setLORForm({ ...lorForm, recommender_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professor">Professor</SelectItem>
                    <SelectItem value="Research Supervisor">Research Supervisor</SelectItem>
                    <SelectItem value="Industry Mentor">Industry Mentor</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Relationship Duration */}
              <div>
                <Label>Relationship Duration</Label>
                <Input
                  value={lorForm.relationship_duration}
                  onChange={(e) => setLORForm({ ...lorForm, relationship_duration: e.target.value })}
                  placeholder="e.g., 2 years"
                  required
                />
              </div>

              {/* Strengths */}
              <div>
                <Label>Student Strengths</Label>
                <Textarea
                  value={lorForm.student_strengths}
                  onChange={(e) => setLORForm({ ...lorForm, student_strengths: e.target.value })}
                  className="h-24"
                  placeholder="e.g., Analytical ability, teamwork, academic excellence"
                  required
                />
              </div>

              {/* Projects */}
              <div>
                <Label>Key Projects / Contributions</Label>
                <Textarea
                  value={lorForm.projects}
                  onChange={(e) => setLORForm({ ...lorForm, projects: e.target.value })}
                  className="h-24"
                  placeholder="e.g., Distributed systems optimization, ML research paper"
                  required
                />
              </div>

              {/* University */}
              <div>
                <Label>Target University</Label>
                <Input
                  value={lorForm.target_university}
                  onChange={(e) => setLORForm({ ...lorForm, target_university: e.target.value })}
                  placeholder="e.g., Carnegie Mellon University"
                  required
                />
              </div>

              {/* Program */}
              <div>
                <Label>Program Name</Label>
                <Input
                  value={lorForm.program_name}
                  onChange={(e) => setLORForm({ ...lorForm, program_name: e.target.value })}
                  placeholder="e.g., MS in Computer Science"
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-primary" disabled={loading}>
                <FileText className="w-4 h-4 mr-2" />
                {loading ? "Generating..." : "Generate LOR Draft"}
              </Button>
            </form>
          </Card>

          {/* Highlighted Examples */}
          {showDraft && highlightedExamples.length > 0 && (
            <Card className="p-6 bg-success-green/5 border-success-green/20">
              <h3 className="font-semibold mb-3">Highlighted Examples</h3>
              <div className="space-y-3">
                {highlightedExamples.map((example, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg text-sm">
                    {example}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right: Generated Draft */}
        <div className="space-y-6">
          {showDraft ? (
            <>
              {/* LOR Draft */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Generated LOR Draft</h3>
                  <Button size="sm" variant="ghost">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>

                <Textarea
                  value={lorDraft}
                  readOnly
                  className="min-h-[500px] font-mono text-sm"
                />
              </Card>

              {/* Next Steps */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Next Steps</h3>
                <div className="space-y-3 text-sm">
                  <p>1. Review & customize the draft</p>
                  <p>2. Share with recommender</p>
                  <p>3. Provide context and deadlines</p>
                </div>
              </Card>

              <div className="flex gap-3">
                <Button className="flex-1 bg-primary">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                <Button className="flex-1" variant="outline">
                  Copy to Clipboard
                </Button>
              </div>
            </>
          ) : (
            <Card className="p-12 text-center">
              <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-lg font-semibold mb-2">No draft yet</p>
              <p className="text-sm text-muted-foreground">
                Fill in the form to generate a personalized LOR draft
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}