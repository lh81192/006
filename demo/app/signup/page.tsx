import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <>
      <Header />
      <main className="bg-slate-50">
        <AuthForm mode="signup" />
      </main>
      <Footer />
    </>
  );
}
