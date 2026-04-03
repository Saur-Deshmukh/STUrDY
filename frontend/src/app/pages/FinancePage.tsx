import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { DollarSign, TrendingUp, PiggyBank, Calculator } from 'lucide-react';

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Financial Planning</h1>
        <p className="text-muted-foreground">Calculate costs, explore loans, and track scholarships</p>
      </div>

      {/* Cost Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold">Total Cost</h3>
          </div>
          <p className="text-3xl font-bold mb-2">$75,000</p>
          <p className="text-sm text-muted-foreground">Per year (estimated)</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-success-green/20 rounded-lg flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-success-green" />
            </div>
            <h3 className="font-semibold">Available Funds</h3>
          </div>
          <p className="text-3xl font-bold mb-2">$25,000</p>
          <p className="text-sm text-muted-foreground">Savings + scholarships</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-warning-orange/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-warning-orange" />
            </div>
            <h3 className="font-semibold">Funding Gap</h3>
          </div>
          <p className="text-3xl font-bold mb-2">$50,000</p>
          <p className="text-sm text-muted-foreground">Loan required</p>
        </Card>
      </div>

      {/* Loan Calculator */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Calculator className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Education Loan Calculator</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="loan-amount">Loan Amount ($)</Label>
              <Input id="loan-amount" type="number" placeholder="50000" defaultValue="50000" />
            </div>
            <div>
              <Label htmlFor="interest-rate">Interest Rate (%)</Label>
              <Input id="interest-rate" type="number" placeholder="7.5" defaultValue="7.5" />
            </div>
            <div>
              <Label htmlFor="tenure">Loan Tenure (years)</Label>
              <Input id="tenure" type="number" placeholder="10" defaultValue="10" />
            </div>
            <Button className="w-full bg-primary text-primary-foreground hover:bg-accent">
              Calculate EMI
            </Button>
          </div>

          <div className="space-y-4">
            <Card className="p-4 bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Monthly EMI</p>
              <p className="text-3xl font-bold text-primary">$593</p>
            </Card>
            <Card className="p-4 bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Total Interest</p>
              <p className="text-2xl font-bold">$21,160</p>
            </Card>
            <Card className="p-4 bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
              <p className="text-2xl font-bold">$71,160</p>
            </Card>
          </div>
        </div>
      </Card>

      {/* Scholarship Tracker */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Scholarship Opportunities</h3>
        <div className="space-y-3">
          {[
            { name: 'Stanford Merit Scholarship', amount: 15000, deadline: '15 Dec 2026', probability: 75 },
            { name: 'Fulbright Scholarship', amount: 25000, deadline: '1 Oct 2026', probability: 45 },
            { name: 'University Grant', amount: 10000, deadline: '2 Jan 2027', probability: 80 },
          ].map((scholarship, i) => (
            <div key={i} className="p-4 border border-border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{scholarship.name}</p>
                <span className="text-lg font-bold text-primary">${scholarship.amount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Deadline: {scholarship.deadline}</span>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Match: {scholarship.probability}%</span>
                  <Progress value={scholarship.probability} className="w-16 h-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
