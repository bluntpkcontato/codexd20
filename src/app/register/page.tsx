/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isLocalMockAuth, supabase } from "@/lib/supabase";
import { BookOpen, Eye, EyeOff } from "lucide-react";
import { GrimoireCard, GrimoireButton, StatusMessage } from "@/components/ui/grimoire";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isLocalMockAuth) {
        const mockUser = {
          id: 'dev-user-001',
          email: formData.email.trim(),
          user_metadata: { username: formData.username || formData.email.split("@")[0] },
        };
        localStorage.setItem('codex_mock_user', JSON.stringify(mockUser));
        router.push("/dashboard");
        return;
      }

      const accessRes = await fetch("/api/auth/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email.trim() }),
      });
      const accessData = await accessRes.json().catch(() => ({ allowed: true }));
      if (!accessRes.ok || accessData?.allowed === false) {
        throw new Error(accessData?.error || "Acesso restrito. Seu email não possui um convite para o Códice.");
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.username || formData.email.split("@")[0],
          },
        },
      });
      if (signUpError) throw signUpError;

      if (data?.session) {
        router.push("/dashboard");
        return;
      }

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });
      if (!loginError) {
        router.push("/dashboard");
        return;
      }
      
      setSuccess("Pacto selado! Verifique seu e-mail para confirmar a conta. Redirecionando...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: any) {
      setError(err.message || "A invocação do registro falhou.");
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
          {/* Cover image (Reaproveitando class_clerigo) */}
          <div 
            className="absolute inset-0 bg-cover bg-center select-none brightness-75 scale-102"
            style={{ backgroundImage: "url('/class_clerigo.png')" }}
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
              &quot;Pela fé sou o escudo divino que ergue os justos e bane o mal.&quot;
            </p>
            <p className="text-xs uppercase tracking-widest text-text-secondary font-bold font-heading">
              — Clérigo do Códice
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
                Crie sua conta
              </h1>
              <p className="text-xs md:text-sm text-text-secondary font-serif">
                Registre seu nome e inicie sua jornada nas lendas.
              </p>
            </div>

            {/* Success and Error Message */}
            {error && (
              <StatusMessage 
                variant="error" 
                message={error} 
                className="animate-in fade-in duration-200"
              />
            )}

            {success && (
              <StatusMessage 
                variant="success" 
                message={success} 
                className="animate-in fade-in duration-200"
              />
            )}

            {/* Form */}
            <GrimoireCard variant="elevated" className="p-6 md:p-8 space-y-6 border-border/80 shadow-lg">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Username field */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="reg-username" 
                    className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block"
                  >
                    Nome de Aventureiro
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="input-codex text-sm"
                    placeholder="Ex: Gandalf_123"
                    autoComplete="username"
                  />
                </div>

                {/* Email field */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="reg-email" 
                    className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block"
                  >
                    E-mail
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-codex text-sm"
                    placeholder="mago@arcano.com"
                    autoComplete="email"
                  />
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="reg-password" 
                    className="text-[10px] font-bold text-text-secondary uppercase tracking-widest block"
                  >
                    Palavra Mágica (Senha)
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="input-codex text-sm pr-10"
                      placeholder="••••••••"
                      autoComplete="new-password"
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
                  Criar conta
                </GrimoireButton>
              </form>
            </GrimoireCard>

            {/* Toggle Sign Up / Sign In Links */}
            <div className="text-center space-y-4 pt-2">
              <p className="text-xs text-text-secondary">
                Já possui uma conta?{" "}
                <button
                  onClick={() => router.push("/login")}
                  className="text-primary hover:underline font-bold transition-colors cursor-pointer"
                >
                  Entrar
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
