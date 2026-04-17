"use client";

import { useState, useEffect, use, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { 
  ArrowLeft, 
  FileText, 
  Users, 
  Wifi,
  WifiOff,
  Loader2,
  AlertTriangle,
  Keyboard,
  Clipboard,
  Monitor,
  ChevronDown,
  Clock,
  ArrowRightLeft,
  Terminal
} from "lucide-react";
import { Alert, Student, ConnectionStatus, AlertSeverity, AlertType } from "@/lib/types";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";
import { ChatbotWidget } from "../../../components/chatbot-widget";
import { useAuth } from "@/hooks/useAuth";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

function getAlertIcon(type: AlertType) {
  switch (type) {
    case "Keyword Detected":
      return Keyboard;
    case "High Character Paste":
    case "Paste Detected":
      return Clipboard;
    case "Suspicious Window":
      return Monitor;
    case "Process Anomaly":
      return Terminal;
    case "Drag & Drop Detected":
      return ArrowRightLeft;
    default:
      return AlertTriangle;
  }
}

function getSeverityStyles(type: AlertType) {
  switch (type) {
    case "High Character Paste":
    case "Process Anomaly":
      return {
        border: "border-l-red-500",
        bg: "bg-red-500/5",
        badge: "bg-red-500/10 text-red-400 border-red-500/20",
        icon: "text-red-400"
      };
    case "Paste Detected":
    case "Drag & Drop Detected":
    case "Keyword Detected":
      return {
        border: "border-l-amber-500",
        bg: "bg-amber-500/5",
        badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        icon: "text-amber-400"
      };
    case "Suspicious Window":
      return {
        border: "border-l-blue-500",
        bg: "bg-blue-500/5",
        badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        icon: "text-blue-400"
      };
    default:
        return {
          border: "border-l-muted",
          bg: "bg-muted/5",
          badge: "bg-muted text-muted-foreground border-border/20",
          icon: "text-muted-foreground"
        };
  }
}

import { useHasMounted } from "@/hooks/use-has-mounted";

// ... existing code ...

function formatTimestamp(timestampStr: string | Date | undefined, hasMounted: boolean) {
  if (!timestampStr || !hasMounted) return "";
  let date: Date;
  if (typeof timestampStr === 'string') {
    date = new Date(`1970-01-01T${timestampStr}Z`);
  } else {
    date = timestampStr;
  }
  
  if (isNaN(date.getTime())) return String(timestampStr);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function AlertCard({ alert, hasMounted }: { alert: Alert; hasMounted: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const styles = getSeverityStyles(alert.type);
  const Icon = getAlertIcon(alert.type);

  const hasPastedContent = alert.type === "High Character Paste" && alert.pastedContent;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className={`border-l-4 ${styles.border} ${styles.bg} rounded-r-lg p-4 transition-colors`}>
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 ${styles.icon}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-mono text-sm font-medium" dangerouslySetInnerHTML={{__html: alert.studentId}}></span>
              <Badge variant="outline" className={`text-xs ${styles.badge}`}>
                {alert.type}
              </Badge>
            </div>
            <p className="text-sm text-foreground mb-1" dangerouslySetInnerHTML={{__html: alert.message}}></p>
            {alert.details && (
              <p className="text-xs text-muted-foreground">{alert.details}</p>
            )}
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              {formatTimestamp(alert.timestamp, hasMounted)}
            </div>
          </div>
          {hasPastedContent && (
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 px-2">
                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </Button>
            </CollapsibleTrigger>
          )}
        </div>
        {hasPastedContent && (
          <CollapsibleContent>
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Pasted Content:</p>
              <div className="bg-background/50 rounded-md p-3 text-xs font-mono text-muted-foreground max-h-40 overflow-auto">
                {alert.pastedContent}
              </div>
            </div>
          </CollapsibleContent>
        )}
      </div>
    </Collapsible>
  );
}

function ConnectionIndicator({ status }: { status: ConnectionStatus }) {
  switch (status) {
    case "connecting":
      return (
        <div className="flex items-center gap-2 text-amber-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm font-medium">Connecting</span>
        </div>
      );
    case "connected":
      return (
        <div className="flex items-center gap-2 text-emerald-400">
          <Wifi className="w-4 h-4" />
          <span className="text-sm font-medium">Live</span>
        </div>
      );
    case "disconnected":
      return (
        <div className="flex items-center gap-2 text-red-400">
          <WifiOff className="w-4 h-4" />
          <span className="text-sm font-medium">Disconnected</span>
        </div>
      );
  }
}

export default function DashboardPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const { user, loading: authLoading, hasRole } = useAuth();
  const hasMounted = useHasMounted();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [students, setStudents] = useState<Student[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!authLoading && user && !hasRole("admin")) {
      toast.error("Admin role is required for live room monitoring.");
      return;
    }

    if (authLoading || !user) return; // Note: dashboard still visual even if token expires, but let's wait for auth state
    if (!hasRole("admin")) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectionStatus("connected");
      socket.emit("join_room", { room_id: roomId });
    });

    socket.on("disconnect", () => {
      setConnectionStatus("disconnected");
    });

    socket.on("update_student_list", (data: { students: Student[] }) => {
      setStudents(data.students || []);
    });

    socket.on("new_alert", (alertData: any) => {
      const newAlert: Alert = {
        id: Date.now().toString() + Math.random(),
        studentId: alertData.student_id,
        timestamp: alertData.timestamp,
        type: alertData.type as AlertType,
        severity: "warning", // Compute locally based on type if needed
        message: alertData.message,
        color: alertData.color,
        pastedContent: alertData.paste_content
      };
      setAlerts(prev => [newAlert, ...prev]);
    });

    socket.on("student_joined", (data: { name: string }) => {
      toast.success(`${data.name} has joined the exam.`);
    });

    socket.on("student_left", (data: { name: string }) => {
      toast.error(`${data.name} has left the exam.`);
    });

    return () => {
      // Remove listeners first to avoid duplicate handlers in dev Strict Mode remounts.
      socket.removeAllListeners();
      // Disconnect only if socket is active; this avoids noisy teardown warnings.
      if (socket.connected || socket.active) {
        socket.disconnect();
      }
    };
  }, [roomId, user, authLoading, hasRole]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </Button>
              </Link>
              <div className="h-6 w-px bg-border/50" />
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
                  <span className="font-mono text-primary font-bold text-base relative z-10">EJ</span>
                </div>
                <div>
                  <span className="text-sm font-bold tracking-tight">ExamJudge</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">{roomId}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ConnectionIndicator status={connectionStatus} />
              <Link href={`/logs/${roomId}`}>
                <Button variant="outline" size="sm" className="gap-2 bg-background/50">
                  <FileText className="w-4 h-4" />
                  View Full Activity Log
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
        {authLoading ? (
           <div className="flex justify-center py-20">
             <Loader2 className="w-8 h-8 animate-spin text-primary" />
           </div>
        ) : !user ? (
           <div className="flex flex-col items-center justify-center py-20 text-center">
             <AlertTriangle className="w-12 h-12 text-destructive/50 mb-4" />
             <h3 className="text-xl font-bold mb-2">Authentication Required</h3>
             <p className="text-muted-foreground mb-4">You must be signed in to view live dashboard metrics.</p>
             <Link href="/admin"><Button>Go to Sign In</Button></Link>
           </div>
        ) : !hasRole("admin") ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertTriangle className="w-12 h-12 text-destructive/50 mb-4" />
            <h3 className="text-xl font-bold mb-2">Access Denied</h3>
            <p className="text-muted-foreground mb-4">Only admins can view live room monitoring.</p>
            <Link href="/dashboard"><Button>Back to Dashboard</Button></Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Alerts Feed - Takes 2 columns */}
            <div className="lg:col-span-2">
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-[calc(100vh-140px)]">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-primary" />
                      Live Feed
                    </CardTitle>
                    <Badge variant="outline" className="font-mono">
                      {alerts.length} events
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[calc(100vh-240px)]">
                    {alerts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 px-4">
                        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                          <AlertTriangle className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="text-base font-medium mb-2">No alerts yet</h3>
                        <p className="text-sm text-muted-foreground text-center">
                          Listening for suspicious activity...
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 space-y-3">
                        {alerts.map((alert) => (
                          <AlertCard key={alert.id} alert={alert} hasMounted={hasMounted} />
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* Connected Students - 1 column */}
            <div>
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-[calc(100vh-140px)]">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Connected Students
                    </CardTitle>
                    <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20">
                      {students.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[calc(100vh-240px)]">
                    {students.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 px-4">
                        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                          <Users className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="text-base font-medium mb-2">No students connected</h3>
                        <p className="text-sm text-muted-foreground text-center">
                          Waiting for students to join...
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border/50">
                        {students.map((student) => (
                          <div 
                            key={student.email} 
                            className="p-4 hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mt-1">
                                <span className="text-xs font-mono text-primary font-medium uppercase">
                                  {student.name.split(" ").map(n => n[0]).join("").substring(0,2)}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-medium truncate">{student.name}</p>
                                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                </div>
                                <div className="flex gap-2 items-center mt-1">
                                  <span className="text-xs text-muted-foreground font-mono">{student.enrollment}</span>
                                  <span className="text-xs text-muted-foreground bg-muted px-1.5 rounded-sm">{student.subsection}</span>
                                </div>
                                {/* Stats Badges */}
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {student.stats?.keywords > 0 && (
                                     <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded-md flex gap-1 items-center">
                                       <Keyboard className="w-3 h-3"/> {student.stats.keywords}
                                     </span>
                                  )}
                                  {student.stats?.paste > 0 && (
                                     <span className="text-[10px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded-md flex gap-1 items-center">
                                       <Clipboard className="w-3 h-3"/> {student.stats.paste}
                                     </span>
                                  )}
                                  {student.stats?.window_title > 0 && (
                                     <span className="text-[10px] bg-blue-500/10 text-blue-500 border border-blue-500/20 px-1.5 py-0.5 rounded-md flex gap-1 items-center">
                                       <Monitor className="w-3 h-3"/> {student.stats.window_title}
                                     </span>
                                  )}
                                  {student.stats?.process > 0 && (
                                     <span className="text-[10px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded-md flex gap-1 items-center">
                                       <Terminal className="w-3 h-3"/> {student.stats.process}
                                     </span>
                                  )}
                                  {student.stats?.drag_drop > 0 && (
                                     <span className="text-[10px] bg-purple-500/10 text-purple-500 border border-purple-500/20 px-1.5 py-0.5 rounded-md flex gap-1 items-center">
                                       <ArrowRightLeft className="w-3 h-3"/> {student.stats.drag_drop}
                                     </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
      <ChatbotWidget />
    </div>
  );
}
