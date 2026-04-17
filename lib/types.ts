export interface StudentStats {
  keywords: number;
  paste: number;
  window_title: number;
  drag_drop: number;
}

export interface Room {
  id: string;
  name: string;
  createdAt: Date;
  studentCount: number;
  alertCount: number;
}

export interface Student {
  id: string;
  name: string;
  enrollment: string;
  subsection: string;
  email: string;
  stats: StudentStats;
  connectedAt?: Date; // Local tracking
}

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

export type AlertSeverity = "critical" | "warning" | "info";

export type AlertType = 
  | "Keyword Detected" 
  | "High Character Paste" 
  | "Paste Detected"
  | "Suspicious Window"
  | "Drag & Drop Detected";

export interface Alert {
  id: string;      // Generated locally for React key
  studentId: string;
  timestamp: Date;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  color?: string;  // Emitted by backend
  details?: string; // Additional string built locally
  pastedContent?: string;
}

export interface ActivityLog {
  id: number | string;
  timestamp: Date;
  room_id: string;
  student_id: string;
  event_type: AlertType | string;
  message: string;
  details?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: Date;
}
