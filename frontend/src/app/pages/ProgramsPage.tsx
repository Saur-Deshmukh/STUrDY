import { useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Slider } from '../components/ui/slider';
import { Badge } from '../components/ui/badge';
import { Search, MapPin, DollarSign, TrendingUp, Award } from 'lucide-react';

interface Program {
  id: string;
  university: string;
  programName: string;
  location: string;
  country: string;
  tuitionFee: number;
  admitProb: number;
  scholarshipLikelihood: number;
  fitScore: number;
  hasTA: boolean;
  hasRA: boolean;
  deadline: string;
}

const mockPrograms: Program[] = [
  {
    id: '1',
    university: 'Stanford University',
    programName: 'MS in Computer Science',
    location: 'Stanford, CA',
    country: 'USA',
    tuitionFee: 65000,
    admitProb: 68,
    scholarshipLikelihood: 75,
    fitScore: 92,
    hasTA: true,
    hasRA: true,
    deadline: '2 Jan 2027',
  },
  {
    id: '2',
    university: 'MIT',
    programName: 'MS in Computer Science',
    location: 'Cambridge, MA',
    country: 'USA',
    tuitionFee: 70000,
    admitProb: 62,
    scholarshipLikelihood: 70,
    fitScore: 89,
    hasTA: true,
    hasRA: true,
    deadline: '15 Dec 2026',
  },
  {
    id: '3',
    university: 'Carnegie Mellon University',
    programName: 'MS in Computer Science',
    location: 'Pittsburgh, PA',
    country: 'USA',
    tuitionFee: 68000,
    admitProb: 71,
    scholarshipLikelihood: 65,
    fitScore: 88,
    hasTA: true,
    hasRA: false,
    deadline: '10 Dec 2026',
  },
  {
    id: '4',
    university: 'University of Toronto',
    programName: 'MSc in Computer Science',
    location: 'Toronto, ON',
    country: 'Canada',
    tuitionFee: 45000,
    admitProb: 78,
    scholarshipLikelihood: 80,
    fitScore: 85,
    hasTA: true,
    hasRA: true,
    deadline: '1 Feb 2027',
  },
];

export default function ProgramsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [greScore, setGreScore] = useState([320]);

  const filteredPrograms = mockPrograms.filter(program => {
    const matchesSearch = program.university.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         program.programName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = selectedCountries.length === 0 || selectedCountries.includes(program.country);
    return matchesSearch && matchesCountry;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Program & Scholarship Matcher</h1>
        <p className="text-muted-foreground">AI-powered recommendations based on your profile</p>
      </div>

      {/* Search and Filters */}
      <Card className="p-6">
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by university or program name..."
              className="pl-10"
            />
          </div>

          {/* Country Filter */}
          <div>
            <label className="text-sm font-medium mb-2 block">Countries</label>
            <div className="flex gap-2 flex-wrap">
              {['USA', 'Canada', 'UK', 'Germany', 'Australia'].map((country) => (
                <Button
                  key={country}
                  size="sm"
                  variant={selectedCountries.includes(country) ? 'default' : 'outline'}
                  onClick={() => {
                    setSelectedCountries((prev) =>
                      prev.includes(country)
                        ? prev.filter((c) => c !== country)
                        : [...prev, country]
                    );
                  }}
                  className={selectedCountries.includes(country) ? 'bg-primary text-primary-foreground' : ''}
                >
                  {country}
                </Button>
              ))}
            </div>
          </div>

          {/* GRE Score Slider (What-if) */}
          <div>
            <label className="text-sm font-medium mb-2 block">What if my GRE score is: {greScore[0]}</label>
            <Slider
              value={greScore}
              onValueChange={setGreScore}
              min={260}
              max={340}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>260</span>
              <span>340</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Found {filteredPrograms.length} matching programs
        </p>
        <div className="flex gap-2 text-xs">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-success-green" />
            High fit
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-warning-orange" />
            Moderate fit
          </span>
        </div>
      </div>

      {/* Program Cards */}
      <div className="space-y-4">
        {filteredPrograms.map((program) => (
          <Card key={program.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Left: Program Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{program.university}</h3>
                    <p className="text-muted-foreground">{program.programName}</p>
                  </div>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    {program.fitScore}% Fit
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-4 text-sm mb-4">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {program.location}, {program.country}
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <DollarSign className="w-4 h-4" />
                    ${(program.tuitionFee / 1000).toFixed(0)}k/year
                  </div>
                  <div className="text-muted-foreground">
                    Deadline: {program.deadline}
                  </div>
                </div>

                <div className="flex gap-2">
                  {program.hasTA && (
                    <Badge variant="secondary" className="bg-success-green/10 text-success-green">
                      TA Available
                    </Badge>
                  )}
                  {program.hasRA && (
                    <Badge variant="secondary" className="bg-accent-blue/10 text-accent-blue">
                      RA Available
                    </Badge>
                  )}
                </div>
              </div>

              {/* Right: Probability Scores */}
              <div className="md:w-64 space-y-3">
                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Admit Probability</span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-bold text-primary">{program.admitProb}%</span>
                    <span className="text-sm text-muted-foreground mb-1">Match</span>
                  </div>
                </div>

                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-warning-orange" />
                    <span className="text-sm font-medium">Scholarship Likelihood</span>
                  </div>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-bold text-warning-orange">{program.scholarshipLikelihood}%</span>
                    <span className="text-sm text-muted-foreground mb-1">Chance</span>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredPrograms.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No programs match your current filters. Try adjusting your search criteria.</p>
        </Card>
      )}
    </div>
  );
}
