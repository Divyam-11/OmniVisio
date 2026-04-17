"use client";

import { useState, useEffect } from "react";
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
  CardDescription
} from "@/components/ui/card";
import { 
  Plus, 
  Trash2, 
  ExternalLink, 
  LayoutDashboard, 
  LogOut, 
  PlusCircle, 
  Loader2,
  Flag,
  Users
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { fetchRooms, createRoom, deleteRoom, fetchStudents } from "@/lib/api";
import { ChatbotWidget } from "../../components/chatbot-widget";
import { toast } from "sonner";

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading, error: authError, hasRole, signOut } = useAuth();
  const [rooms, setRooms] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user && profile && !hasRole('admin')) {
      router.push("/dashboard"); // Redirect students to their dashboard
    } else if (user && profile && hasRole('admin')) {
      loadData();
    }
  }, [user, profile, authLoading, hasRole, router]);

  async function loadData() {
    try {
      setLoading(true);
      const roomData = await fetchRooms();
      setRooms(roomData);
      
      // Fetch students through backend to keep auth enforcement centralized.
      const studentsData = await fetchStudents();

      // For each student, count unique rooms they have violations in
      setStudents((studentsData || []).map((student: any) => ({ ...student, flags: 0 })));
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    try {
      setIsCreating(true);
      await createRoom(newRoomName);
      setNewRoomName("");
      toast.success("Exam room created successfully");
      loadData();
    } catch (err) {
      toast.error("Failed to create exam room");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleDeleteRoom(roomId: string) {
    if (!confirm("Are you sure you want to delete this room? All logs will be lost.")) return;

    try {
      await deleteRoom(roomId);
      toast.success("Room deleted");
      loadData();
    } catch (err) {
      toast.error("Failed to delete room");
    }
  }

  if (authLoading || (!user && !authError)) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-mono">Verifying credentials...</p>
      </div>
    );
  }

    if (!profile || !hasRole('admin')) {
     return null; // Effect or mid-render redirect will handle it
  }


  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-mono">Synchronizing profile data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation onSignOut={async () => { await signOut(); router.push('/login'); }} />
      
      <main className="max-w-7xl mx-auto px-6 lg:px-8 pt-28">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight mb-2">Examiner Dashboard</h1>
            <p className="text-muted-foreground">Manage and monitor your secure examination environments.</p>
          </div>
          <div className="flex items-center gap-3 bg-muted/30 p-2 rounded-lg border border-border/50">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium leading-none">{profile?.full_name || user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">Admin Access</p>
            </div>
          </div>
        </header>

        <section className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-8">
            {/* Create Room Card */}
            <Card className="border-border/50 card-shadow h-fit">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-primary" />
                  New Room
                </CardTitle>
                <CardDescription>Initialize a session ID.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateRoom} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="room-name">Room ID</Label>
                    <Input 
                      id="room-name"
                      placeholder="e.g. CS101-FINAL" 
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      disabled={isCreating}
                    />
                  </div>
                  <Button className="w-full" disabled={isCreating || !newRoomName.trim()}>
                    {isCreating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                    Create
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Students List Card */}
            <Card className="border-border/50 card-shadow">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Student Watchlist
                </CardTitle>
                <CardDescription>Live flags across all rooms.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {students.slice(0, 5).map((student) => (
                    <div key={student.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="text-sm font-medium">{student.full_name}</p>
                        <p className="text-xs text-muted-foreground">{student.enrollment}</p>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${
                        student.flags > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        <Flag className="w-3 h-3" />
                        {student.flags}
                      </div>
                    </div>
                  ))}
                  {students.length === 0 && (
                     <div className="p-8 text-center text-sm text-muted-foreground">No students registered yet.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Rooms List */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5 text-muted-foreground" />
                Active Exam Environments
              </h3>
              <span className="text-xs font-mono px-2 py-1 bg-muted rounded-md text-muted-foreground">
                {rooms.length} ROOMS
              </span>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center border border-dashed border-border rounded-xl">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm font-mono">Fetching data packets...</p>
              </div>
            ) : rooms.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center border border-dashed border-border rounded-xl bg-muted/5">
                <PlusCircle className="w-12 h-12 text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground font-medium">No active exam rooms found.</p>
                <p className="text-sm text-muted-foreground/60 mt-1">Create your first room to begin monitoring.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.map((room) => {
                  const roomId = typeof room === 'string' ? room : room.id;
                  return (
                  <Card key={roomId} className="border-border/50 hover:border-primary/30 transition-all card-shadow group">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-mono text-primary mb-1 uppercase tracking-wider">ROOM_ID</p>
                          <CardTitle className="text-xl font-bold">{roomId}</CardTitle>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleDeleteRoom(roomId)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-4 pt-0">
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <Button variant="outline" className="w-full text-xs h-9 justify-center" asChild>
                          <Link href={`/dashboard/${roomId}`}>
                            <LayoutDashboard className="w-3 h-3 mr-2 text-primary" />
                            Dashboard
                          </Link>
                        </Button>
                        <Button variant="outline" className="w-full text-xs h-9 justify-center" asChild>
                          <Link href={`/logs/${roomId}`}>
                            <ExternalLink className="w-3 h-3 mr-2 text-primary" />
                            Logs
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )})}
              </div>
            )}
          </div>
        </section>
      </main>

      <ChatbotWidget />
    </div>
  );
}

function Navigation({ onSignOut }: { onSignOut: () => void }) {
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-18 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg group-hover:scale-105 transition-transform">
            E
          </div>
          <span className="font-bold tracking-tight text-xl">ExamJudge</span>
        </Link>
        
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Home
          </Link>
          <Button variant="ghost" size="sm" onClick={onSignOut} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </nav>
  );
}
