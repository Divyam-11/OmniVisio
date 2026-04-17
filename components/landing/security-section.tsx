"use client";

import { useEffect, useState, useRef } from "react";
import { AsciiTorus } from "./ascii-torus";

const securityFeatures = [
  {
    title: "Data Encryption",
    description: "All exam data encrypted with AES-256 at rest and in transit",
    ascii: `  ╔═══╗
  ║ ◈ ║
  ╚═══╝`
  },
  {
    title: "Secure Connections",
    description: "WebSocket connections over TLS for real-time monitoring",
    ascii: `  ┌───┐
  │ ✓ │
  └───┘`
  },
  {
    title: "FERPA Compliant",
    description: "Full compliance with student data protection regulations",
    ascii: `  ╭───╮
  │ ★ │
  ╰───╯`
  },
  {
    title: "Data Retention",
    description: "Configurable retention policies with automatic purging",
    ascii: `  [===]
  [===]`
  },
  {
    title: "Access Control",
    description: "Room-based permissions for examiners and administrators",
    ascii: `  ◉─◉─◉
  │ │ │`
  },
  {
    title: "Complete Audit Trail",
    description: "Every action logged with timestamps for accountability",
    ascii: `  ▪ ▪ ▪
  ▪ ▪ ▪`
  },
];

const certifications = [
  { name: "FERPA", status: "Compliant" },
  { name: "COPPA", status: "Compliant" },
  { name: "GDPR", status: "Ready" },
  { name: "WCAG", status: "AA Level" },
];

export function SecuritySection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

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
    <section ref={sectionRef} className="relative py-32 bg-muted/30 overflow-hidden">
      {/* ASCII Torus Background */}
      <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
        <AsciiTorus className="w-[500px] h-[450px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-sm font-mono text-primary mb-4">// DATA PROTECTION</p>
          <h2 className="text-4xl lg:text-5xl font-semibold tracking-tight mb-6 text-balance">
            Student privacy first.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Enterprise-grade security designed for educational institutions. Compliant with 
            FERPA and ready for any regulatory requirement.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {securityFeatures.map((feature, index) => (
            <div
              key={feature.title}
              className={`bg-card rounded-xl p-6 border border-border card-shadow transition-all duration-500 hover:border-primary/50 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              {/* ASCII Icon */}
              <pre className="font-mono text-sm text-primary mb-4 leading-tight h-12 flex items-center">
                {feature.ascii}
              </pre>

              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Certifications Bar */}
        <div
          className={`rounded-xl bg-card border border-border card-shadow p-8 transition-all duration-700 delay-300 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Certified & Compliant</h3>
              <p className="text-sm text-muted-foreground">
                Independently verified security and compliance standards
              </p>
            </div>

            <div className="flex flex-wrap gap-4 justify-center md:justify-end">
              {certifications.map((cert) => (
                <div
                  key={cert.name}
                  className="flex flex-col items-center gap-2 px-6 py-4 rounded-lg bg-muted/50 border border-border"
                >
                  <span className="font-mono text-xs text-primary">{cert.name}</span>
                  <span className="text-xs text-muted-foreground">{cert.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div
          className={`mt-8 p-6 rounded-xl bg-foreground/5 border border-primary/20 transition-all duration-700 delay-400 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex items-start gap-4">
            <pre className="font-mono text-2xl text-primary mt-1">◈</pre>
            <div>
              <h4 className="font-semibold mb-2">Institutional Security Review</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We provide detailed security documentation for your IT department review. 
                SOC 2 Type II audit in progress with expected completion Q2 2026.
                <a href="#" className="text-primary hover:underline ml-1">Request security docs →</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
