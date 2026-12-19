import { Clock, Database, Lock, Megaphone, Share2, Target, UserCheck, type LucideIcon } from "lucide-react";
import type { Category } from "@/lib/topics";

export const ICONS: Record<Category, LucideIcon> = { collection: Database, usage: Target, sharing: Share2, retention: Clock, security: Lock, rights: UserCheck, profiling: Megaphone };
