import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { UserPlus, CheckSquare, MapPin, GraduationCap } from 'lucide-react';

export default function PostAdmitPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Post-Admit Support</h1>
        <p className="text-muted-foreground">Prepare for your journey after getting admitted</p>
      </div>

      {/* Decision Matrix */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <GraduationCap className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Compare Your Offers</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">University</th>
                <th className="text-left p-3">Program</th>
                <th className="text-left p-3">Scholarship</th>
                <th className="text-left p-3">Cost/Year</th>
                <th className="text-left p-3">Location</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 font-medium">Stanford University</td>
                <td className="p-3">MS CS</td>
                <td className="p-3 text-success-green">$15,000</td>
                <td className="p-3">$50,000</td>
                <td className="p-3">CA, USA</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium">MIT</td>
                <td className="p-3">MS CS</td>
                <td className="p-3 text-success-green">$20,000</td>
                <td className="p-3">$50,000</td>
                <td className="p-3">MA, USA</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Buddy Match */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <UserPlus className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Connect with Current Students</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { name: 'Rahul Sharma', university: 'Stanford', program: 'MS CS', year: '2nd Year' },
            { name: 'Priya Patel', university: 'MIT', program: 'MS CS', year: '1st Year' },
            { name: 'Amit Kumar', university: 'CMU', program: 'MS CS', year: '2nd Year' },
          ].map((buddy, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="font-semibold text-primary">{buddy.name[0]}</span>
                </div>
                <div>
                  <p className="font-medium">{buddy.name}</p>
                  <p className="text-xs text-muted-foreground">{buddy.year}</p>
                </div>
              </div>
              <div className="text-sm mb-3">
                <p className="text-muted-foreground">{buddy.university} • {buddy.program}</p>
              </div>
              <Button size="sm" variant="outline" className="w-full">
                Request Connection
              </Button>
            </Card>
          ))}
        </div>
      </Card>

      {/* Pre-Departure Checklist */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <CheckSquare className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Pre-Departure Checklist</h3>
        </div>
        <div className="space-y-3">
          {[
            { task: 'Apply for student visa', status: 'pending' },
            { task: 'Book flight tickets', status: 'pending' },
            { task: 'Arrange accommodation', status: 'pending' },
            { task: 'Get international health insurance', status: 'pending' },
            { task: 'Open international bank account', status: 'pending' },
            { task: 'Pack essentials', status: 'pending' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 border border-border rounded-lg">
              <input type="checkbox" className="w-4 h-4" />
              <span>{item.task}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
