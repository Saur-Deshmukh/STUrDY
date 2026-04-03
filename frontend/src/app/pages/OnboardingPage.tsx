import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Horizon } from '../components/Horizon';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Send, Save } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

interface ProfileData {
  institution?: string;
  cgpa?: number;
  branch?: string;
  targetCountries?: string[];
  degree?: string;
  intake?: string;
  familyIncome?: string;
  savings?: string;
  loanWillingness?: string;
  currentScores?: string;
  targetScores?: string;
  careerGoal?: string;
}

const questions = [
  { key: 'institution', question: 'Describe your college and current academic standing (e.g., IIT Bombay, CSE, 8.5 CGPA). Also include hat degree you are aiming for (e.g., MS, MBA, PhD), which country you are targeting (e.g., USA, UK, Canada), and what your target intake is (e.g., Fall 2027).' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      text: "Hi! I'm Horizon, your study abroad assistant. Let's build your profile together so I can help you find the best programs and scholarships. Ready to start?",
      sender: 'ai',
      timestamp: new Date(),
    },
  ]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [profileData, setProfileData] = useState<ProfileData>({});
  const [isAiTyping, setIsAiTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addAiMessage = (text: string) => {
    setIsAiTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          text,
          sender: 'ai',
          timestamp: new Date(),
        },
      ]);
      setIsAiTyping(false);
    }, 800);
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: currentInput,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    const token = localStorage.getItem("accessToken");

    const res = await fetch("http://localhost:5000/profile/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ text: currentInput }),
    });

    const data = await res.json();
    setCurrentInput("");

    // ❌ Backend validation error
    if (!res.ok) {
      addAiMessage(data.error || "Something went wrong.");
      return;
    }

    // If backend says “no next_question → we are done”
    if (!data.next_question) {
      addAiMessage("Great! Your profile is complete. Setting up your dashboard...");
      const res2 = await fetch("http://localhost:5000/test-prep/skill-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          "test_type": "IELTS",
          "reading": 7.0,
          "writing": 7.5,
          "speaking": 6.0,
          "listening": 8.0,
          "target_score": 7.5
        }),
      });
      const res3 = await fetch("http://127.0.0.1:5000/schedule/generate-milestones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          "text": "I am from IIT CSE currently in 3rd year with 8.5 cgpa out of 10 aiming for Spring 2027 MS in US for research."
        }),
      });
      const res4 = await fetch("http://localhost:5000/schedule/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });
      navigate("/app");
      return;
    }

    // Show backend-generated next question
    addAiMessage(data.next_question);
  };

  const handleStart = () => {
    setCurrentQuestionIndex(0);
    addAiMessage(questions[0].question);
  };

  const progress = currentQuestionIndex >= 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-bg to-cool-neutral flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-border p-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Horizon size="sm" state={isAiTyping ? 'thinking' : 'neutral'} />
            <div>
              <h1 className="font-semibold">Let's build your profile</h1>
              {currentQuestionIndex >= 0 && (
                <p className="text-sm text-muted-foreground">
                  Step {currentQuestionIndex + 1} of {questions.length}
                </p>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/app')}>
            <Save className="w-4 h-4 mr-2" />
            Save & Exit
          </Button>
        </div>
        {currentQuestionIndex >= 0 && (
          <div className="max-w-3xl mx-auto mt-4">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.sender === 'ai' && (
                <div className="mr-3 flex-shrink-0">
                  <Horizon size="sm" state="neutral" />
                </div>
              )}
              <div
                className={`max-w-lg p-4 rounded-lg ${message.sender === 'ai'
                  ? 'bg-white border border-border'
                  : 'bg-primary text-primary-foreground'
                  }`}
              >
                <p className="text-sm">{message.text}</p>
                <p className="text-xs opacity-60 mt-1">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}

          {isAiTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="mr-3">
                <Horizon size="sm" state="thinking" />
              </div>
              <div className="bg-white border border-border p-4 rounded-lg">
                <div className="flex gap-1">
                  <motion.div
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-muted-foreground rounded-full"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-border p-4">
        <div className="max-w-3xl mx-auto">
          {currentQuestionIndex === -1 ? (
            <Button
              onClick={handleStart}
              className="w-full bg-primary text-primary-foreground hover:bg-accent"
            >
              Yes, let's start!
            </Button>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Type your answer..."
                className="flex-1 bg-input-background"
                autoFocus
              />
              <Button type="submit" size="icon" className="bg-primary hover:bg-accent">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          )}
          {currentQuestionIndex >= 0 && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Your information is private and secure
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
