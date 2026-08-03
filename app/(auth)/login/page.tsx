"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import AuthFlow from "../../components/AuthFlow";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    // If already authenticated, skip login
    if (isAuthenticated()) {
      router.replace("/calculator");
    }
  }, [router]);

  return <AuthFlow />;
}
