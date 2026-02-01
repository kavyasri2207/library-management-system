import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { ReactNode } from "react";

interface ProtectedRouteProps {
  requiredRole?: "admin" | "staff";
  children: ReactNode;
}

export default function ProtectedRoute({ requiredRole = "staff", children }: ProtectedRouteProps) {
  const location = useLocation();
  const [status, setStatus] = useState<"loading" | "unauthenticated" | "forbidden" | "ok">("loading");

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;
      if (!session) {
        if (!cancelled) setStatus("unauthenticated");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (error) {
        if (!cancelled) setStatus("forbidden");
        return;
      }

      const role = (profile as { role?: string })?.role ?? "staff";
      if (!session || (session.user as { role?: string })?.role !== "admin") {
        const allowed = requiredRole === "staff" || role === requiredRole;
        if (!cancelled) setStatus(allowed ? "ok" : "forbidden");
      }
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [requiredRole]);

  if (status === "loading") return null;
  if (status === "unauthenticated") return <Navigate to="/auth" state={{ from: location }} replace />;
  if (status === "forbidden") return <Navigate to="/" replace />;
  return <>{children}</>;
}
