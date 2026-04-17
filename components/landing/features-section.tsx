"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { AsciiCube } from "./ascii-cube";

// Animated ASCII generators for ExamJudge
const asciiAnimations = {
  keystroke: (frame: number) => {
    const keys = ["⌨", "█", "▓", "░"];
    const cursor = ["_", "█", "_", " "];
    const k = keys[frame % keys.length];
    const c = cursor[frame % cursor.length];
    return `  ┌─────────┐
  │ ${k} ${k} ${k} ${k} │
  │ ${k} ${k} ${k} ${k} │
  └────${c}────┘`;
  },
  clipboard: (frame: number) => {
    const data = ["░░░░", "▓▓▓▓", "████", "▓▓▓▓"];
    const alert = ["!", "⚠", "◆", "⚠"];
    const d = data[frame % data.length];
    const a = alert[frame % alert.length];
    return `  ┌─────┐
  │ ${a}   │
  ├─────┤
  │${d}│
  └─────┘`;
  },
  window: (frame: number) => {
    const states = ["◉", "◎", "○", "◎"];
    const focus = ["▓▓▓▓", "████", "▓▓▓▓", "░░░░"];
    const s = states[frame % states.length];
    const f = focus[frame % focus.length];
    return `  ┌──${s}──┐
  │ EXAM │
  ├──────┤
  │${f}│
  └──────┘`;
  },
  archive: (frame: number) => {
    const scroll = ["▲", "△", "▽", "▼"];
    const bars = ["░", "▒", "▓", "█"];
    const sc = scroll[frame % scroll.length];
    const b = bars[frame % bars.length];
    return `  ┌──────┐
  │ ${sc} LOG│
  ├──────┤
  │${b}${b}${b}${b}${b}${b}│
  └──────┘`;
  },
};

const features = [
  {
    title: "Keystone Vigilance",
    description: "Track every keystroke with real-time semantic analysis to identify prepared text or suspicious commands.",
    animationKey: "keystroke" as const,
  },
  {
    title: "Clipboard Sentry",
    description: "Detect and expand high-volume paste events instantly, pinpointing the exact source of external material.",
    animationKey: "clipboard" as const,
  },
  {
    title: "Context Aware",
    description: "Monitor application window titles and browser tab switching to ensure focus remains on the examination.",
    animationKey: "window" as const,
  },
  {
    title: "Evidence Archive",
    description: "Access detailed, historical activity logs with playback features to verify integrity long after the exam ends.",
    animationKey: "archive" as const,
  },
];

function AnimatedAscii({ animationKey }: { animationKey: keyof typeof asciiAnimations }) {
  const [frame, setFrame] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame((f) => f + 1);
    }, 400);
    return () => clearInterval(interval);
  }, []);
  
  const getAscii = useCallback(() => {
    return asciiAnimations[animationKey](frame);
  }, [animationKey, frame]);
  
  return (
    <pre className="font-mono text-xs text-primary leading-tight whitespace-pre">
      {getAscii()}
    </pre>
  );
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[0];
  index: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-xl p-8 card-shadow transition-all duration-700 hover:border-primary/50 bg-transparent border-0 border-none border-transparent ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Animated ASCII Icon */}
      <div className="mb-6 h-20 flex items-center">
        <AnimatedAscii animationKey={feature.animationKey} />
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {feature.description}
      </p>
    </div>
  );
}

export function FeaturesSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header with ASCII cube */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          <div>
            <p className="text-sm font-mono text-primary mb-3">// MONITORING</p>
            <h2
              className={`text-3xl lg:text-5xl font-semibold tracking-tight mb-6 transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              <span className="text-balance">Complete visibility</span>
              <br />
              <span className="text-balance">into every action.</span>
            </h2>
            <p
              className={`text-lg text-muted-foreground leading-relaxed max-w-lg transition-all duration-700 delay-100 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              Advanced proctoring that captures keystrokes, clipboard activity, and window focus 
              to ensure absolute integrity in every digital examination.
            </p>
          </div>
          
          {/* ASCII Cube visualization */}
          <div className="flex justify-center lg:justify-end">
            <AsciiCube className="w-[480px] h-[640px]" />
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
