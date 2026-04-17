"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { 
  LogOut, 
  Flag,
  Loader2,
  GraduationCap
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function StudentDashboard() {
  const router = useRouter();
  const { user, profile, loading: authLoading, hasRole, signOut } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user && profile && hasRole('admin') && !hasRole('student')) {
      router.push("/admin");
    }
  }, [user, profile, authLoading, hasRole, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  if (authLoading || (!user && !profile)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-mono">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-18 flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg group-hover:scale-105 transition-transform">
              E
            </div>
            <span className="font-bold tracking-tight text-xl">ExamJudge</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 pt-28">
         <Card className="border-border/50 card-shadow overflow-hidden">
           <div className="h-2 bg-primary" />
           <CardHeader className="pb-8">
             <div className="flex items-center gap-4 mb-4">
               <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                 <GraduationCap className="w-8 h-8" />
               </div>
               <div>
                 <CardTitle className="text-3xl font-bold tracking-tight">Welcome, {profile?.full_name}</CardTitle>
                 <CardDescription className="text-base">Student Portal & Examination Status</CardDescription>
               </div>
             </div>
           </CardHeader>
           <CardContent className="space-y-8">
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-muted/30 border border-border/50 backdrop-blur-sm">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Enrollment Number</h3>
                  <p className="text-2xl font-bold tracking-tight">{profile?.enrollment || "Not Assigned"}</p>
                </div>
                <div className="p-6 rounded-2xl bg-muted/30 border border-border/50 backdrop-blur-sm">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Academic Subsection</h3>
                  <p className="text-2xl font-bold tracking-tight">{profile?.subsection || "General"}</p>
                </div>
                <div className="p-6 rounded-2xl bg-orange-500/10 border border-orange-500/20">
                  <h3 className="text-sm font-medium text-orange-600 mb-2 flex items-center gap-2">
                     <Flag className="w-4 h-4" />
                     Behavior Alerts
                  </h3>
                  <p className="text-2xl font-bold text-orange-700">
                     Active
                  </p>
                  <p className="text-xs text-orange-600/70 mt-1">Your activity is being monitored by AI.</p>
                </div>
              </div>

              <div className="bg-primary/5 p-8 rounded-3xl border border-primary/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <GraduationCap className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-3">Ready for your examination?</h3>
                  <p className="text-muted-foreground max-w-2xl mb-6">
                    To begin a monitored session, you must use the **ExamJudge Monitoring Desktop App**. 
                    Simply log in with your credentials, enter the **Room ID** provided by your instructor, 
                    and the monitoring will start automatically.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      Status: Active
                    </div>
                  </div>
                </div>
              </div>
           </CardContent>
         </Card>
      </main>

      <div className="fixed bottom-8 right-8">
        {/* Placeholder for chatbot or help widget */}
      </div>
    </div>
  );
}
