import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const documents = [
  { name: 'Transcripts', status: 'uploaded', files: 2 },
  { name: 'Resume/CV', status: 'uploaded', files: 1 },
  { name: 'Test Scores', status: 'pending', files: 0 },
  { name: 'Passport Copy', status: 'uploaded', files: 1 },
  { name: 'Financial Documents', status: 'pending', files: 0 },
];

export default function DocumentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Document Manager</h1>
        <p className="text-muted-foreground">Upload and track your application documents</p>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Document Checklist</h3>
        <div className="space-y-3">
          {documents.map((doc) => (
            <div key={doc.name} className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3">
                {doc.status === 'uploaded' ? (
                  <CheckCircle className="w-5 h-5 text-success-green" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-warning-orange" />
                )}
                <div>
                  <p className="font-medium">{doc.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {doc.status === 'uploaded' ? `${doc.files} file(s) uploaded` : 'Not uploaded yet'}
                  </p>
                </div>
              </div>
              <Button size="sm" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-12 text-center border-dashed">
        <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="font-semibold mb-2">Upload New Document</h3>
        <p className="text-sm text-muted-foreground mb-4">Drag and drop or click to browse</p>
        <Button className="bg-primary text-primary-foreground hover:bg-accent">
          Choose Files
        </Button>
      </Card>
    </div>
  );
}
