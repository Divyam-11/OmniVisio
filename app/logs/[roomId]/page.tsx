"use client";

import { useState, use, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  LayoutDashboard, 
  FileText,
  Keyboard,
  Clipboard,
  Monitor,
  AlertTriangle,
  Eye,
  Loader2,
  ArrowRightLeft
} from "lucide-react";
import { ActivityLog, AlertType } from "@/lib/types";
import { fetchLogs } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useHasMounted } from "@/hooks/use-has-mounted";

function getEventIcon(type: string) {
  switch (type) {
    case "Keyword Detected":
      return Keyboard;
    case "High Character Paste":
    case "Paste Detected":
      return Clipboard;
    case "Suspicious Window":
      return Monitor;
    case "Drag & Drop Detected":
      return ArrowRightLeft;
    default:
      return AlertTriangle;
  }
}

function getEventBadgeStyles(type: string) {
  switch (type) {
    case "High Character Paste":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    case "Keyword Detected":
    case "Paste Detected":
    case "Drag & Drop Detected":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "Suspicious Window":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function formatTimestampStr(timestampStr: string | Date, hasMounted: boolean) {
  if (!hasMounted) return "";
  let date: Date;
  if (typeof timestampStr === 'string') {
    date = new Date(`1970-01-01T${timestampStr}Z`);
    if(isNaN(date.getTime())) {
       // fallback if it's already a full date string like "2023-10-10 12:00:00"
       date = new Date(timestampStr.replace(' ', 'T'));
    }
  } else {
    date = timestampStr;
  }

  if (isNaN(date.getTime())) return String(timestampStr);

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function truncateText(text: string, maxLength: number = 50) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

export default function LogsPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const { user, loading: authLoading, hasRole } = useAuth();
  const hasMounted = useHasMounted();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && !authLoading && hasRole('admin')) {
      loadLogs();
    }
  }, [user, authLoading, roomId, hasRole]);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLogs(roomId);
      setLogs(data || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to load logs");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TooltipProvider>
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
                    <span className="font-mono text-primary font-bold text-base relative z-10">E</span>
                  </div>
                  <div>
                    <span className="text-sm font-bold tracking-tight">ExamJudge</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-mono">{roomId}</span>
                    </div>
                  </div>
                </div>
              </div>
              <Link href={`/dashboard/${roomId}`}>
                <Button variant="outline" size="sm" className="gap-2 bg-background/50">
                  <LayoutDashboard className="w-4 h-4" />
                  Live Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          {/* Page Title */}
          <div className="mb-6 flex justify-between items-end">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-primary" />
                <h1 
                  className="text-2xl font-semibold tracking-tight"
                  style={{ fontFamily: 'var(--font-geist-pixel-line), monospace' }}
                >
                  Activity Logs
                </h1>
              </div>
              <p className="text-muted-foreground">
                Historical activity data for room <span className="font-mono text-foreground">{roomId}</span>
              </p>
            </div>
            
            <Button variant="outline" onClick={loadLogs} disabled={isLoading || !user} className="gap-2">
              <ArrowLeft className={`w-4 h-4 ${isLoading ? 'animate-spin' : 'hidden'}`} />
              Refresh
            </Button>
          </div>

          {/* Logs Table */}
          {authLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            </div>
          ) : !user ? (
            <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4 text-destructive">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium mb-2">Authentication Required</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Sign in to view logs.
                </p>
              </CardContent>
            </Card>
          ) : !hasRole('admin') ? (
            <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4 text-destructive">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium mb-2">Admin Access Required</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Only admins can view room activity logs.
                </p>
              </CardContent>
            </Card>
          ) : isLoading && logs.length === 0 ? (
             <div className="py-20 flex flex-col items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary/50 mb-4" />
                <p className="text-sm text-muted-foreground font-mono">Loading records...</p>
             </div>
          ) : logs.length === 0 ? (
            <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-medium mb-2">No activity has been logged for this room yet</h3>
                <p className="text-sm text-muted-foreground text-center max-w-sm">
                  Activity will appear here once students start using the exam system.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="w-[180px] text-muted-foreground font-medium">Timestamp</TableHead>
                      <TableHead className="w-[180px] text-muted-foreground font-medium">Student</TableHead>
                      <TableHead className="w-[200px] text-muted-foreground font-medium">Event Type</TableHead>
                      <TableHead className="min-w-[200px] text-muted-foreground font-medium">Message</TableHead>
                      <TableHead className="w-[250px] text-muted-foreground font-medium">Details</TableHead>
                      <TableHead className="w-[60px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => {
                      const eventTypeStr = String(log.event_type);
                      const Icon = getEventIcon(eventTypeStr);
                      const badgeStyles = getEventBadgeStyles(eventTypeStr);
                      const isLongDetails = log.details && log.details.length > 50;

                      return (
                        <TableRow 
                          key={log.id} 
                          className="border-border/50 hover:bg-muted/30 transition-colors"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                            {formatTimestampStr(log.timestamp, hasMounted)}
                          </TableCell>
                          <TableCell className="font-mono text-sm font-medium">
                            <span dangerouslySetInnerHTML={{__html: log.student_id}}></span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`gap-1.5 ${badgeStyles}`}>
                              <Icon className="w-3 h-3" />
                              {eventTypeStr}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            <span dangerouslySetInnerHTML={{__html: log.message}}></span>
                          </TableCell>
                          <TableCell>
                            {log.details && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-xs text-muted-foreground cursor-help">
                                    {truncateText(log.details)}
                                  </span>
                                </TooltipTrigger>
                                {isLongDetails && (
                                  <TooltipContent 
                                    side="left" 
                                    className="max-w-sm bg-card border-border/50"
                                  >
                                    <p className="text-xs">{log.details}</p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            )}
                          </TableCell>
                          <TableCell>
                            {isLongDetails && (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="border-border/50 bg-card max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                      <Icon className="w-4 h-4 text-primary" />
                                      Event Details
                                    </DialogTitle>
                                    <DialogDescription>
                                      <span dangerouslySetInnerHTML={{__html: log.message}}></span> - <span dangerouslySetInnerHTML={{__html: log.student_id}}></span>
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="mt-4">
                                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                      <div>
                                        <span className="text-muted-foreground">Timestamp:</span>
                                        <p className="font-mono">{formatTimestampStr(log.timestamp, hasMounted)}</p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">Event Type:</span>
                                        <p className="capitalize">{eventTypeStr}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <span className="text-sm text-muted-foreground">Full Details:</span>
                                      <div className="mt-2 bg-background/50 rounded-lg p-4 text-sm font-mono text-muted-foreground max-h-60 overflow-auto whitespace-pre-wrap">
                                        {log.details}
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}
