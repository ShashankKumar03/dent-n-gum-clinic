"use client";

import React from "react";
import {
  Stethoscope,
  Sparkles,
  ShieldCheck,
  Layers,
  Smile,
  Crown,
  CheckCircle2,
  Wrench,
  Sun,
  HeartHandshake,
} from "lucide-react";

const ICONS = {
  Stethoscope,
  Sparkles,
  ShieldCheck,
  Layers,
  Smile,
  Crown,
  CheckCircle2,
  Wrench,
  Sun,
  HeartHandshake,
};

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICONS[name as keyof typeof ICONS] || Stethoscope;
  return <Icon className={className} />;
}
