"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { 
  ShieldCheck, 
  User, 
  Mail, 
  Lock, 
  UserPlus, 
  ArrowLeft,
  GraduationCap
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<'student' | 'admin' | 'both'>('student');
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    full_name: "",
    enrollment: "",
    subsection: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.full_name) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const selectedRoles = role === 'both' ? ['student', 'admin'] : [role];
    const includesStudent = selectedRoles.includes('student');

    if (includesStudent && (!formData.enrollment || !formData.subsection)) {
      toast.error("Enrollment and subsection are required for student access.");
      return;
    }

    try {
      setLoading(true);
      await signUp(formData.email, formData.password, {
        full_name: formData.full_name,
        role: selectedRoles.includes('admin') ? 'admin' : 'student',
        roles: selectedRoles,
        enrollment: includesStudent ? formData.enrollment : null,
        subsection: includesStudent ? formData.subsection : null
      });
      
      toast.success("Registration successful! You can now log in.");
      router.push(selectedRoles.includes('admin') ? "/admin" : "/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 bg-grid-pattern relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background pointer-events-none" />
      
      <Link 
        href="/" 
        className="absolute top-8 left-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors z-20"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <Card className="w-full max-w-lg relative z-10 border-border/50 card-shadow bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
            <UserPlus className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Create your ExamJudge account
          </CardTitle>
          <CardDescription>
            Join the unified platform for secure examinations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Role Selection */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                role === 'student' 
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary' 
                  : 'border-border bg-muted/20 text-muted-foreground hover:border-border/80'
              }`}
            >
              <GraduationCap className="w-6 h-6 mb-2" />
              <span className="font-medium">Student</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                role === 'admin' 
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary' 
                  : 'border-border bg-muted/20 text-muted-foreground hover:border-border/80'
              }`}
            >
              <ShieldCheck className="w-6 h-6 mb-2" />
              <span className="font-medium">Examiner</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('both')}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${
                role === 'both'
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                  : 'border-border bg-muted/20 text-muted-foreground hover:border-border/80'
              }`}
            >
              <UserPlus className="w-6 h-6 mb-2" />
              <span className="font-medium">Both</span>
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="full_name" 
                    placeholder="John Doe" 
                    className="pl-10"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="john@example.com" 
                    className="pl-10"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="pl-10"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {(role === 'student' || role === 'both') && (
              <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                <div className="space-y-2">
                  <Label htmlFor="enrollment">Enrollment No.</Label>
                  <Input 
                    id="enrollment" 
                    placeholder="e.g. 102203xxx" 
                    value={formData.enrollment}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subsection">Subsection</Label>
                  <Input 
                    id="subsection" 
                    placeholder="e.g. A1" 
                    value={formData.subsection}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? "Creating Account..." : "Register Now"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Sign In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
