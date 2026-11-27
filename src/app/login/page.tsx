/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isLocalMockAuth, supabase } from "@/lib/supabase";
import { BookOpen, Eye, EyeOff } from "lucide-react";
import { GrimoireCard, GrimoireButton, StatusMessage } from "@/components/ui/grimoire";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLocalMockAuth) {
        const mockUser = { 
          id: 'dev-user-001', 
          email: email.trim(), 
          user_metadata: { username: email.split('@')[0] } 
        };
        localStorage.setItem('codex_mock_user', JSON.stringify(mockUser));
        router.push("/dashboard");
        return;
      }

      if (isSignUp) {
        const accessRes = await fetch("/api/auth/check-access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const accessData = await accessRes.json().catch(() => ({ allowed: true }));
        if (!accessRes.ok || accessData?.allowed === false) {
          throw new Error(accessData?.error || "Acesso restrito. Seu email não possui um convite para o Códice.");
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: email.split("@")[0],
            },
          },
        });
        if (signUpError) throw signUpError;
        
        if (data?.session) {
          router.push("/dashboard");
          return;
        }
        
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (!loginError) {
          router.push("/dashboard");
          return;
        }
        
        setError("Pacto iniciado! Verifique seu e-mail para confirmar a conta.");
        setIsSignUp(false);
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "A magia falhou. Verifique seus dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex text-foreground font-sans relative overflow-hidden">
      {/* Background ambient glow - Mobile/Tablet fallback */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-subtle rounded-full blur-[100px] pointer-events-none lg:hidden opacity-30" />

      {/* Split Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 w-full">
        
        {/* Left Side: Art Panel (Desktop Only) */}
        <div className="lg:col-span-6 hidden lg:flex flex-col justify-between p-12 relative overflow-hidden border-r border-border">
          {/* Cover image (Reaproveitando class_mago) */}
          <div 
            className="absolute inset-0 bg-cover bg-center select-none brightness-75 scale-102"
            style={{ backgroundImage: "url('/class_mago_1782020893172.png')" }}
          />
          {/* Overlay color gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/50" />
          
          {/* Top Branding */}
          <div 
            className="relative z-10 flex items-center gap-2 cursor-pointer select-none"
            onClick={() => router.push("/")}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-[#9c8033] to-[#c9a84c]">
              <BookOpen className="w-4 h-4 text-background" />
            </div>
            <span className="font-heading font-black text-lg tracking-wider text-primary">
              CODEX D20
            </span>
          </div>

          {/* Quote details */}
          <div className="relative z-10 space-y-3 max-w-md">
            <p className="font-serif italic text-lg text-primary leading-relaxed">
              &quot;O universo não passa de uma equação mágica aguardando solução.&quot;
            </p>
            <p className="text-xs uppercase tracking-widest text-text-secondary font-bold font-heading">
              — Mago do Códice
            </p>
          </div>
        </div>

        {/* Right Side: Form Panel */}
        <div className="lg:col-span-6 flex flex-col justify-center items-center p-6 md:p-12 relative z-10">
          <div className="w-full max-w-sm space-y-6">
            {/* Header info */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#9c8033] to-[#c9a84c] mx-auto mb-2 lg:hidden">
                <BookOpen className="w-6 h-6 text-background" />
              </div>
              <h1 className="text-2xl md:text-3xl font-heading font-black text-white uppercase tracking-wider">
                {isSignUp ? "Selar novo Pacto" : "Entrar no Codex"}
              </h1>
              <p className="text-xs md:text-sm text-text-secondary font-serif">
                {isSignUp ? "Preencha seus dados para criar sua ficha." : "O Códice aguarda a assinatura de uma nova alma."}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <StatusMessage 
                variant={error.includes("confirmar") || error.includes("iniciado") ? "success" : "error"} 
                message={error} 
                className="animate-in fade-in duration-200"
              />
            )}

            {/* Form */}
            <GrimoireCard variant="elevated" className="p-6 md:p-8 space-y-6 border-border/80 shadow-lg">
              <form onSubmit={handleAuth} className="space-y-4">
                {/* Email field */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="login-email" 
                    className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block"
                  >
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-codex text-sm"
                    placeholder="aventureiro@faerun.com"
                    autoComplete="email"
                  />
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label 
                      htmlFor="login-password" 
                      className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block"
                    >
                      Senha
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-codex text-sm pr-10"
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-primary focus:outline-none cursor-pointer"
                      aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <GrimoireButton
                  type="submit"
                  isLoading={loading}
                  className="w-full text-center mt-6"
                >
                  {isSignUp ? "Criar conta" : "Entrar"}
                </GrimoireButton>
              </form>
            </GrimoireCard>

            {/* Toggle Sign Up / Sign In Links */}
            <div className="text-center space-y-4 pt-2">
              <p className="text-xs text-text-secondary">
                {isSignUp ? "Já tem um pacto assinado? " : "Sua lenda ainda não começou? "}
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-primary hover:underline font-bold transition-colors cursor-pointer"
                >
                  {isSignUp ? "Entrar" : "Criar conta"}
                </button>
              </p>
              
              <button 
                onClick={() => router.push("/")}
                className="text-[10px] uppercase font-bold tracking-widest text-text-muted hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded p-1"
              >
                ← Voltar à página inicial
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
