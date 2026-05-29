import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <>
      <Header />
      <main className="bg-slate-50">
        <AuthForm mode="login" />
      </main>
      <Footer />
    </>
  );
}
