"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-[#30302A] bg-[#1E1E1A] text-[#F3F0E8]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1 border-b border-[#30302A] px-5 py-4", className)}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h3 className={cn("text-sm font-semibold tracking-tight text-[#F3F0E8]", className)}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={cn("text-xs text-[#96938A]", className)}>{children}</p>;
}

export function CardContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "bg-[#D99A45] text-[#11110F] font-semibold hover:bg-[#E7AD60] disabled:opacity-50",
    secondary:
      "bg-[#252520] text-[#F3F0E8] border border-[#30302A] hover:bg-[#2F2F29] disabled:opacity-50",
    outline:
      "bg-transparent text-[#F3F0E8] border border-[#30302A] hover:bg-[#252520] disabled:opacity-50",
    ghost:
      "bg-transparent text-[#96938A] hover:text-[#F3F0E8] hover:bg-[#252520] disabled:opacity-50",
    danger:
      "bg-[#D66F63]/15 text-[#D66F63] border border-[#D66F63]/35 hover:bg-[#D66F63]/25 disabled:opacity-50",
  };

  const sizeClasses: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-xs rounded-md",
    md: "h-9 px-4 text-sm rounded-md",
    lg: "h-11 px-5 text-sm rounded-md",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const toneClasses: Record<BadgeTone, string> = {
    neutral: "bg-[#252520] text-[#96938A] border-[#30302A]",
    accent: "bg-[#D99A45]/15 text-[#D99A45] border-[#D99A45]/30",
    success: "bg-[#8EAD83]/15 text-[#8EAD83] border-[#8EAD83]/30",
    warning: "bg-[#D7AE66]/15 text-[#D7AE66] border-[#D7AE66]/30",
    danger: "bg-[#D66F63]/15 text-[#D66F63] border-[#D66F63]/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-md border border-[#30302A] bg-[#171714] px-3 py-2 text-sm text-[#F3F0E8] placeholder:text-[#6D6B64] focus:border-[#D99A45] focus:outline-none transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-[#30302A] bg-[#171714] px-3 py-2 text-sm text-[#F3F0E8] placeholder:text-[#6D6B64] focus:border-[#D99A45] focus:outline-none transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-md border border-[#30302A] bg-[#171714] px-3 py-2 text-sm text-[#F3F0E8] focus:border-[#D99A45] focus:outline-none transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#252520]", className)}
    />
  );
}

export function EmptySessionState({
  title,
  description,
  onNewValidation,
  onLoadDemo,
}: {
  title: string;
  description: string;
  onNewValidation: () => void;
  onLoadDemo: () => void;
}) {
  return (
    <Card className="border-dashed border-[#30302A] bg-[#1B1B18]">
      <CardContent className="flex flex-col items-center justify-center py-14 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#D99A45]/30 bg-[#D99A45]/10 text-[#D99A45]">
          <span className="text-lg font-bold">SA</span>
        </div>
        <h3 className="text-base font-semibold text-[#F3F0E8]">{title}</h3>
        <p className="mt-1.5 max-w-md text-sm text-[#96938A]">{description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={onNewValidation}>
            + New Validation
          </Button>
          <Button variant="secondary" onClick={onLoadDemo}>
            Explore Demo Mode (Indore Pilot)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
