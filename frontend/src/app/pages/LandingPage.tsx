import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Horizon } from '../components/Horizon';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { GraduationCap, Target, DollarSign, BookOpen, FileText, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const email = (document.getElementById("email") as HTMLInputElement).value;
    const password = (document.getElementById("password") as HTMLInputElement).value;

    const res = await fetch("http://localhost:5000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Login failed");
      return;
    }

    localStorage.setItem("accessToken", data.access_token);
    navigate("/app");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const email = (document.getElementById("reg-email") as HTMLInputElement).value;
    const password = (document.getElementById("reg-password") as HTMLInputElement).value;
    const confirmPassword = (document.getElementById("confirm-password") as HTMLInputElement).value;

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    // Step 1 — Register
    const regRes = await fetch("http://localhost:5000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!regRes.ok) {
      const err = await regRes.json();
      alert(err.message || "Registration failed");
      return;
    }

    // Step 2 — Auto Login
    const loginRes = await fetch("http://localhost:5000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const loginData = await loginRes.json();

    if (!loginRes.ok) {
      alert("Registered but login failed — try logging in manually");
      return;
    }

    localStorage.setItem("accessToken", loginData.access_token);

    // Step 3 — Navigate
    navigate("/onboarding");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-bg via-white to-cool-neutral">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <nav className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3">
            <Horizon size="md" state="happy" />
            <span className="font-semibold text-2xl text-foreground">Horizon</span>
          </div>
          <Button variant="outline" onClick={() => setShowAuthModal(true)}>
            Login
          </Button>
        </nav>

        <div className="max-w-4xl mx-auto text-center mb-16">
          <h1 className="text-5xl font-bold mb-6 text-foreground">
            Make your study-abroad journey predictable
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            One profile. Personalized schedule. Money-saving scholarship matches.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-accent"
              onClick={() => setShowAuthModal(true)}
            >
              Start your Profile
            </Button>
            <Button size="lg" variant="outline">
              See Demo
            </Button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <FeatureCard
            icon={<Target className="w-8 h-8" />}
            title="Smart Matching"
            description="AI-powered program and scholarship recommendations based on your profile"
          />
          <FeatureCard
            icon={<BookOpen className="w-8 h-8" />}
            title="Test Prep Hub"
            description="Adaptive diagnostics, practice modules, and personalized study plans"
          />
          <FeatureCard
            icon={<FileText className="w-8 h-8" />}
            title="Application Assistant"
            description="SOP/LOR builder with AI feedback and cold email templates"
          />
          <FeatureCard
            icon={<TrendingUp className="w-8 h-8" />}
            title="Daily Schedule"
            description="Auto-generated timeline with tasks, deadlines, and progress tracking"
          />
          <FeatureCard
            icon={<DollarSign className="w-8 h-8" />}
            title="Financial Planning"
            description="Loan calculator, scholarship tracker, and cost projections"
          />
          <FeatureCard
            icon={<GraduationCap className="w-8 h-8" />}
            title="Post-Admit Support"
            description="Decision matrix, buddy matching, and pre-departure checklist"
          />
        </div>

        {/* Social Proof */}
        <div className="text-center py-12 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">Trusted by students from</p>
          <div className="flex gap-8 justify-center items-center flex-wrap opacity-50">
            <span className="font-semibold">IIT Bombay</span>
            <span className="font-semibold">BITS Pilani</span>
            <span className="font-semibold">NIT Trichy</span>
            <span className="font-semibold">Delhi University</span>
            <span className="font-semibold">VIT</span>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Horizon size="sm" />
              Welcome to Horizon
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="your.email@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required />
                </div>
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-accent">
                  Continue
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input id="reg-email" type="email" placeholder="your.email@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Create Password</Label>
                  <Input id="reg-password" type="password" required />
                  <p className="text-xs text-muted-foreground">Use 8+ characters</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input id="confirm-password" type="password" required />
                </div>
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-accent">
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white p-6 rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
