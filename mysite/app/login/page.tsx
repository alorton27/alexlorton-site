import type { Metadata } from "next";
import { Suspense } from "react";
import { studyFontVars } from "@/components/study/fonts";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign-in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className={`login-wrap ${studyFontVars}`}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
