"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";

export default function GlobalAudioPlayer() {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Recupera a preferência anterior do usuário
    const savedPlayState = localStorage.getItem("codex_music_enabled") === "true";
    
    // Tenta reproduzir se estava ativo
    if (savedPlayState && audioRef.current) {
      audioRef.current.volume = 0.2;
      // Navegadores bloqueiam autoplay até interação, então ouvimos um clique na tela
      const startPlayOnInteraction = () => {
        if (audioRef.current && localStorage.getItem("codex_music_enabled") === "true") {
          audioRef.current.play()
            .then(() => {
              setIsPlaying(true);
              // Notifica outros componentes da página
              window.dispatchEvent(new CustomEvent("codex-music-status", { detail: { playing: true } }));
            })
            .catch((e) => console.log("Autoplay bloqueado pelo navegador, aguardando clique."));
        }
        window.removeEventListener("click", startPlayOnInteraction);
      };
      window.addEventListener("click", startPlayOnInteraction);
    }

    // Ouvinte para eventos de controle disparados de outros botões
    const handleToggle = () => {
      if (!audioRef.current) return;
      
      if (audioRef.current.paused) {
        audioRef.current.volume = 0.2;
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            localStorage.setItem("codex_music_enabled", "true");
            window.dispatchEvent(new CustomEvent("codex-music-status", { detail: { playing: true } }));
          })
          .catch((err) => console.error("Erro ao tocar áudio:", err));
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
        localStorage.setItem("codex_music_enabled", "false");
        window.dispatchEvent(new CustomEvent("codex-music-status", { detail: { playing: false } }));
      }
    };

    window.addEventListener("codex-music-toggle", handleToggle);

    // Evento para responder a requisições de status de outros componentes recém-montados
    const handleStatusRequest = () => {
      const currentStatus = audioRef.current ? !audioRef.current.paused : false;
      window.dispatchEvent(new CustomEvent("codex-music-status", { detail: { playing: currentStatus } }));
    };
    window.addEventListener("codex-music-request-status", handleStatusRequest);

    return () => {
      window.removeEventListener("codex-music-toggle", handleToggle);
      window.removeEventListener("codex-music-request-status", handleStatusRequest);
    };
  }, []);

  const handleFloatingButtonClick = () => {
    window.dispatchEvent(new Event("codex-music-toggle"));
  };

  if (!isMounted) return null;

  return (
    <>
      <audio ref={audioRef} src="/audio/bg-music.mp3" loop preload="auto" />
      
      {/* Botão Flutuante Premium de Música (posicionado acima do botão do Sábio Códice) */}
      {pathname !== "/dashboard" && pathname !== "/battlemap" && <button
        onClick={handleFloatingButtonClick}
        className={`fixed bottom-24 right-7 z-40 p-3 rounded-full border transition-all duration-300 hover:scale-110 active:scale-95 group shadow-2xl flex items-center justify-center cursor-pointer ${
          isPlaying
            ? "border-primary/50 bg-[#160b29]/95 text-primary shadow-[0_0_15px_rgba(201,168,76,0.3)] animate-pulse-glow"
            : "border-white/10 bg-[#07070b]/90 text-gray-500 hover:text-white"
        }`}
        title={isPlaying ? "Silenciar Música de Fundo" : "Ativar Música de Fundo"}
        style={{
          boxShadow: isPlaying ? "0 0 20px rgba(201,168,76,0.15), inset 0 0 10px rgba(201,168,76,0.1)" : "none"
        }}
      >
        {isPlaying ? (
          <Volume2 className="w-5 h-5 group-hover:animate-pulse" />
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>}
    </>
  );
}
