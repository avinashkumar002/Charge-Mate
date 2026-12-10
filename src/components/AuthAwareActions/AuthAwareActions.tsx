"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Button from "@/components/Button/Button";
import Spinner from "@/components/Spinner/Spinner";
import { useAuth } from "@/hooks/useAuth";

interface AuthAwareActionsProps {
  children: ReactNode;
  className?: string;
}

export default function AuthAwareActions({
  children,
  className = "",
}: AuthAwareActionsProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className={className} aria-live="polite">
        <Spinner size="sm" color="#365314" />
      </div>
    );
  }

  if (!user) {
    return <div className={className}>{children}</div>;
  }

  const dashboardPath = user.role === "host" ? "/host" : "/driver";
  const dashboardLabel =
    user.role === "host" ? "Go to Host Dashboard" : "Go to Driver Dashboard";

  return (
    <div className={className}>
      <Link href={dashboardPath}>
        <Button
          text={dashboardLabel}
          bg="#365314"
          color="#FFFFFF"
          hoverBg="#1a2e05"
          variant="lg"
        />
      </Link>
    </div>
  );
}
