import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Box, Paper, Typography, IconButton, Button, Grid, Chip,
  Tooltip, LinearProgress, Dialog, DialogTitle, DialogContent, DialogActions
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import LockIcon from "@mui/icons-material/Lock";
import { db } from "../firebaseConfig";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";

// ==================== DEFINIÇÃO DAS CONQUISTAS ====================
export const CONQUISTAS = [
  // ===== INÍCIO =====
  { id: "primeira_vez", nome: "Primeiros Passos", desc: "Entre no mundo de Réquiem pela primeira vez", icone: "👣", raridade: "comum", categoria: "Início" },
  { id: "criador_personagem", nome: "Nova Identidade", desc: "Crie seu primeiro personagem", icone: "📝", raridade: "comum", categoria: "Início" },
  { id: "primeiro_nivel", nome: "Subindo na Vida", desc: "Alcance o nível 2", icone: "⬆️", raridade: "comum", categoria: "Progressão" },
  { id: "nivel_5", nome: "Aventureiro Experiente", desc: "Alcance o nível 5", icone: "⭐", raridade: "incomum", categoria: "Progressão" },
  { id: "nivel_10", nome: "Lenda Viva", desc: "Alcance o nível 10", icone: "🌟", raridade: "raro", categoria: "Progressão" },
  { id: "nivel_20", nome: "Deus entre Mortais", desc: "Alcance o nível 20", icone: "👑", raridade: "lendario", categoria: "Progressão" },
  
  // ===== COMBATE =====
  { id: "primeira_vitoria", nome: "Sangue no Campo", desc: "Vença seu primeiro combate", icone: "⚔️", raridade: "comum", categoria: "Combate" },
  { id: "cacador_monstros", nome: "Caçador de Monstros", desc: "Derrote 10 inimigos", icone: "🏹", raridade: "incomum", categoria: "Combate" },
  { id: "exterminador", nome: "Exterminador", desc: "Derrote 50 inimigos", icone: "💀", raridade: "raro", categoria: "Combate" },
  { id: "critico_perfeito", nome: "Golpe Perfeito", desc: "Acerta um crítico em combate", icone: "🎯", raridade: "incomum", categoria: "Combate" },
  { id: "sobrevivente", nome: "Sobrevivente", desc: "Sobreviva com 1 PV restante", icone: "🩸", raridade: "raro", categoria: "Combate" },
  { id: "dano_massivo", nome: "Dano Massivo", desc: "Cause mais de 50 de dano em um único golpe", icone: "💥", raridade: "raro", categoria: "Combate" },
  
  // ===== AURA E HABILIDADES =====
  { id: "despertar_aura", nome: "Despertar da Aura", desc: "Desperte sua Aura pela primeira vez", icone: "✨", raridade: "comum", categoria: "Aura" },
  { id: "dominio_aura", nome: "Domínio da Aura", desc: "Alcance nível 5 em Aura", icone: "🔮", raridade: "incomum", categoria: "Aura" },
  { id: "primeira_habilidade", nome: "Poder Manifestado", desc: "Crie sua primeira habilidade", icone: "⚡", raridade: "comum", categoria: "Aura" },
  { id: "mestre_habilidades", nome: "Mestre das Habilidades", desc: "Tenha 5 habilidades", icone: "🌟", raridade: "raro", categoria: "Aura" },
  { id: "habilidade_maxima", nome: "Poder Supremo", desc: "Eleve uma habilidade ao nível 10", icone: "🔥", raridade: "lendario", categoria: "Aura" },
  
  // ===== SOCIAL =====
  { id: "primeiro_amigo", nome: "Laços Formados", desc: "Converse com alguém no WhatsApp pela primeira vez", icone: "🤝", raridade: "comum", categoria: "Social" },
  { id: "popular", nome: "Alma da Festa", desc: "Converse com 5 pessoas diferentes no WhatsApp", icone: "🎉", raridade: "incomum", categoria: "Social" },
  { id: "mensagens", nome: "Comunicador", desc: "Envie 100 mensagens no chat", icone: "💬", raridade: "comum", categoria: "Social" },
  { id: "falador", nome: "Tagarela", desc: "Envie 1000 mensagens no chat", icone: "📢", raridade: "incomum", categoria: "Social" },
  
  // ===== ECONOMIA =====
  { id: "primeiro_dinheiro", nome: "Capitalista Iniciante", desc: "Acumule 1.000 moedas", icone: "💰", raridade: "comum", categoria: "Economia" },
  { id: "rico", nome: "Magnata", desc: "Acumule 100.000 moedas", icone: "🏦", raridade: "raro", categoria: "Economia" },
  { id: "milionario", nome: "Milionário", desc: "Acumule 1.000.000 moedas", icone: "💎", raridade: "lendario", categoria: "Economia" },
  { id: "primeiro_imovel", nome: "Lar Doce Lar", desc: "Compre seu primeiro imóvel", icone: "🏠", raridade: "incomum", categoria: "Economia" },
  { id: "investidor", nome: "Investidor", desc: "Compre sua primeira ação na bolsa", icone: "📈", raridade: "incomum", categoria: "Economia" },
  
  // ===== ORIGEM E BACKGROUND =====
  { id: "raizes", nome: "Raízes", desc: "Defina a cidade natal do seu personagem", icone: "🏙️", raridade: "comum", categoria: "Origem" },
  { id: "heranca", nome: "Herança", desc: "Defina o background do seu personagem", icone: "⚜️", raridade: "incomum", categoria: "Origem" },
  { id: "identidade_completa", nome: "Identidade Completa", desc: "Defina origem E background", icone: "📜", raridade: "raro", categoria: "Origem" },
    
  // ===== CRAFT =====
  { id: "aprendiz_craft", nome: "Aprendiz de Artesão", desc: "Desbloqueie seu primeiro talento de craft", icone: "🔨", raridade: "comum", categoria: "Craft" },
  { id: "primeiro_craft", nome: "Mãos Hábéis", desc: "Crafte seu primeiro item", icone: "⚒️", raridade: "comum", categoria: "Craft" },
  { id: "craft_10", nome: "Artesão Dedicado", desc: "Crafte 10 itens", icone: "🛠️", raridade: "incomum", categoria: "Craft" },
  { id: "craft_50", nome: "Mestre Artesão", desc: "Crafte 50 itens", icone: "🏭", raridade: "raro", categoria: "Craft" },
  { id: "todos_talentos_craft", nome: "Polímata", desc: "Desbloqueie todos os talentos de craft", icone: "📚", raridade: "lendario", categoria: "Craft" },
  { id: "receita_custom", nome: "Inovador", desc: "Crie uma receita de craft personalizada", icone: "📝", raridade: "raro", categoria: "Craft" },
  // ===== ESPECIAIS =====
  { id: "sobrevivente_morte", nome: "Escapou da Morte", desc: "Sobreviva a um dado de morte", icone: "💚", raridade: "raro", categoria: "Especial" },
  { id: "renascido", nome: "Renascido", desc: "Morra e volte à vida", icone: "🔄", raridade: "lendario", categoria: "Especial" },
  { id: "colecionador", nome: "Colecionador", desc: "Desbloqueie 20 conquistas", icone: "🏆", raridade: "raro", categoria: "Especial" },
  { id: "completista", nome: "Completista", desc: "Desbloqueie todas as conquistas", icone: "👑", raridade: "lendario", categoria: "Especial" },
];

export const RARIDADES = {
  comum: { cor: "#94a3b8", label: "Comum" },
  incomum: { cor: "#4caf50", label: "Incomum" },
  raro: { cor: "#3b82f6", label: "Raro" },
  lendario: { cor: "#ffd700", label: "Lendário" },
};

// ==================== COMPONENTE PRINCIPAL ====================
function Conquistas({ userEmail, userNick, isMaster, onClose }) {
  const [posicao, setPosicao] = useState({ x: 200, y: 80 });
  const [tamanho, setTamanho] = useState({ width: 650, height: 550 });
  const [minimizado, setMinimizado] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [redimensionando, setRedimensionando] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [conquistasDesbloqueadas, setConquistasDesbloqueadas] = useState({});
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [notificacoes, setNotificacoes] = useState([]);
  const [conquistasCarregadas, setConquistasCarregadas] = useState(false);

const notificacaoTimersRef = useRef(new Map());
const notificacaoIdRef = useRef(0);
  const [fichaData, setFichaData] = useState(null);
  const [xpMap, setXpMap] = useState({});
// CARREGAR CONQUISTAS DO JOGADOR
useEffect(() => {
  if (!userEmail) return;

  const ref = doc(db, "conquistas", userEmail);

  const unsub = onSnapshot(ref, async (snap) => {
    if (snap.exists()) {
      setConquistasDesbloqueadas(snap.data().desbloqueadas || {});
    } else {
      setConquistasDesbloqueadas({});

      try {
        await setDoc(ref, { desbloqueadas: {} });
      } catch (error) {
        console.error("Erro ao criar documento de conquistas:", error);
      }
    }

    setConquistasCarregadas(true);
  }, (error) => {
    console.error("Erro ao carregar conquistas:", error);
  });

  return () => unsub();
}, [userEmail]);

  // 🟢 CARREGAR FICHA DO JOGADOR
  useEffect(() => {
    if (!userEmail) return;
    const ref = doc(db, "fichas", userEmail);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setFichaData(snap.data());
      }
    });
    return () => unsub();
  }, [userEmail]);

  // 🟢 CARREGAR XP MAP
  useEffect(() => {
    const ref = doc(db, "game", "hud");
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setXpMap(snap.data().xpMap || {});
      }
    });
    return () => unsub();
  }, []);

  // 🟢 VERIFICAR E DESBLOQUEAR CONQUISTAS
  useEffect(() => {
    if (!userEmail || !fichaData || !conquistasCarregadas) return;
    
    const verificar = async () => {
      const novas = { ...conquistasDesbloqueadas };
      let mudou = false;
      
      // Nível
      const nivel = xpMap[userEmail]?.level || 1;
      if (nivel >= 2 && !novas["primeiro_nivel"]) { novas["primeiro_nivel"] = { data: Date.now() }; mudou = true; }
      if (nivel >= 5 && !novas["nivel_5"]) { novas["nivel_5"] = { data: Date.now() }; mudou = true; }
      if (nivel >= 10 && !novas["nivel_10"]) { novas["nivel_10"] = { data: Date.now() }; mudou = true; }
      if (nivel >= 20 && !novas["nivel_20"]) { novas["nivel_20"] = { data: Date.now() }; mudou = true; }
      
      // Personagem criado
      if (fichaData.nome && fichaData.nome.trim() !== "" && !novas["criador_personagem"]) { novas["criador_personagem"] = { data: Date.now() }; mudou = true; }
      
      // Aura
      if (fichaData.tipoAura && !novas["despertar_aura"]) { novas["despertar_aura"] = { data: Date.now() }; mudou = true; }
      if (fichaData.pericias?.aura >= 5 && !novas["dominio_aura"]) { novas["dominio_aura"] = { data: Date.now() }; mudou = true; }
      
      // Habilidades
      if (fichaData.habilidades && fichaData.habilidades.length >= 1 && !novas["primeira_habilidade"]) { novas["primeira_habilidade"] = { data: Date.now() }; mudou = true; }
      if (fichaData.habilidades && fichaData.habilidades.length >= 5 && !novas["mestre_habilidades"]) { novas["mestre_habilidades"] = { data: Date.now() }; mudou = true; }
      if (fichaData.habilidades?.some(h => h.dado >= 10) && !novas["habilidade_maxima"]) { novas["habilidade_maxima"] = { data: Date.now() }; mudou = true; }
      
      // Dinheiro
      const totalDinheiro = (fichaData.carteiras || []).reduce((s, c) => s + (c.valor || 0), 0);
      if (totalDinheiro >= 1000 && !novas["primeiro_dinheiro"]) { novas["primeiro_dinheiro"] = { data: Date.now() }; mudou = true; }
      if (totalDinheiro >= 100000 && !novas["rico"]) { novas["rico"] = { data: Date.now() }; mudou = true; }
      if (totalDinheiro >= 1000000 && !novas["milionario"]) { novas["milionario"] = { data: Date.now() }; mudou = true; }
      
      // Imóveis
      if (fichaData.imoveis && fichaData.imoveis.length > 0 && !novas["primeiro_imovel"]) { novas["primeiro_imovel"] = { data: Date.now() }; mudou = true; }
      
      // Ações
      if (fichaData.acoes && Object.keys(fichaData.acoes).length > 0 && !novas["investidor"]) { novas["investidor"] = { data: Date.now() }; mudou = true; }
            
      // Craft - Talentos
      const talentosCraft = [
        "Craft de Cibernética",
        "Craft de Equipamentos de Combate",
        "Craft das Gambiarras",
        "Craft de Vestes e Armaduras",
        "Craft de Medicamentos",
        "Craft de Alimentos Consumíveis",
      ];
      const caracteristicas = fichaData.caracteristicas || "";
      const temTalentosCraft = talentosCraft.filter(t => caracteristicas.includes(t));
      if (temTalentosCraft.length >= 1 && !novas["aprendiz_craft"]) { novas["aprendiz_craft"] = { data: Date.now() }; mudou = true; }
      if (temTalentosCraft.length >= 6 && !novas["todos_talentos_craft"]) { novas["todos_talentos_craft"] = { data: Date.now() }; mudou = true; }
      
      // Craft - Contagem de itens craftados
      const itensCraftados = [
        ...(fichaData.equipamentos || []),
        ...(fichaData.vestes || []),
        ...(fichaData.diversos || []),
      ].filter(item => item.origem === "craft");
      if (itensCraftados.length >= 1 && !novas["primeiro_craft"]) { novas["primeiro_craft"] = { data: Date.now() }; mudou = true; }
      if (itensCraftados.length >= 10 && !novas["craft_10"]) { novas["craft_10"] = { data: Date.now() }; mudou = true; }
      if (itensCraftados.length >= 50 && !novas["craft_50"]) { novas["craft_50"] = { data: Date.now() }; mudou = true; }
      // Conquista de colecionador
// CONQUISTA DE COLECIONADOR
let totalDesbloqueadas = Object.keys(novas).length;

if (totalDesbloqueadas >= 20 && !novas["colecionador"]) {
  novas["colecionador"] = { data: Date.now() };
  mudou = true;
}

totalDesbloqueadas = Object.keys(novas).length;

// COMPLETISTA: todas as outras conquistas precisam estar desbloqueadas
if (
  totalDesbloqueadas >= CONQUISTAS.length - 1 &&
  !novas["completista"]
) {
  novas["completista"] = { data: Date.now() };
  mudou = true;
}
      
      if (mudou) {
        setConquistasDesbloqueadas(novas);
        await setDoc(doc(db, "conquistas", userEmail), { desbloqueadas: novas }, { merge: true });
        
        // 🟢 NOTIFICAR NOVAS CONQUISTAS
        for (const id in novas) {
          if (!conquistasDesbloqueadas[id]) {
            const conquista = CONQUISTAS.find(c => c.id === id);
            if (conquista) {
              mostrarNotificacao(conquista);
            }
          }
        }
      }
    };
    
    verificar();
  }, [fichaData, xpMap, userEmail]);

    useEffect(() => {
    const handleCraftConquista = (e) => {
      const { conquistaId } = e.detail;
      const conquista = CONQUISTAS.find(c => c.id === conquistaId);
      if (conquista && !conquistasDesbloqueadas[conquistaId]) {
        const novas = { ...conquistasDesbloqueadas, [conquistaId]: { data: Date.now() } };
        setConquistasDesbloqueadas(novas);
        setDoc(doc(db, "conquistas", userEmail), { desbloqueadas: novas }, { merge: true });
        mostrarNotificacao(conquista);
      }
    };
    window.addEventListener('desbloquearCraft', handleCraftConquista);
    return () => window.removeEventListener('desbloquearCraft', handleCraftConquista);
  }, [conquistasDesbloqueadas, userEmail]);
// NOTIFICAÇÃO CENTRALIZADA COM SOM ORIGINAL
const mostrarNotificacao = (conquista) => {
  const id = ++notificacaoIdRef.current;

  setNotificacoes(prev => [
    ...prev,
    { ...conquista, id, saindo: false }
  ]);

  // Som original de conquista: sequência crescente de notas
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass) {
      const audioCtx = new AudioContextClass();

      const tocarNota = (frequencia, inicio, duracao) => {
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(
          frequencia,
          audioCtx.currentTime + inicio
        );

        gain.gain.setValueAtTime(0, audioCtx.currentTime + inicio);
        gain.gain.linearRampToValueAtTime(
          0.16,
          audioCtx.currentTime + inicio + 0.025
        );
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          audioCtx.currentTime + inicio + duracao
        );

        oscillator.connect(gain);
        gain.connect(audioCtx.destination);

        oscillator.start(audioCtx.currentTime + inicio);
        oscillator.stop(audioCtx.currentTime + inicio + duracao);
      };

      tocarNota(660, 0, 0.22);
      tocarNota(880, 0.13, 0.25);
      tocarNota(1100, 0.29, 0.45);

      setTimeout(() => {
        audioCtx.close().catch(() => {});
      }, 1200);
    }
  } catch (error) {
    console.warn("Não foi possível reproduzir o som da conquista:", error);
  }

  // Começa a saída após aproximadamente 2,6 segundos
  const timerSaida = setTimeout(() => {
    setNotificacoes(prev =>
      prev.map(n => n.id === id ? { ...n, saindo: true } : n)
    );
  }, 2600);

  // Remove após aproximadamente 3 segundos
  const timerRemocao = setTimeout(() => {
    setNotificacoes(prev => prev.filter(n => n.id !== id));
    notificacaoTimersRef.current.delete(id);
  }, 3000);

  notificacaoTimersRef.current.set(id, [timerSaida, timerRemocao]);
};

// LIMPAR TEMPORIZADORES AO FECHAR O COMPONENTE
useEffect(() => {
  return () => {
    notificacaoTimersRef.current.forEach(timers => {
      timers.forEach(timer => clearTimeout(timer));
    });

    notificacaoTimersRef.current.clear();
  };
}, []);
  // 🟢 OUVIR EVENTOS EXTERNOS DE CONQUISTA
  useEffect(() => {
    const handleConquista = (e) => {
      const { conquistaId } = e.detail;
      const conquista = CONQUISTAS.find(c => c.id === conquistaId);
      if (conquista && !conquistasDesbloqueadas[conquistaId]) {
        const novas = { ...conquistasDesbloqueadas, [conquistaId]: { data: Date.now() } };
        setConquistasDesbloqueadas(novas);
        setDoc(doc(db, "conquistas", userEmail), { desbloqueadas: novas }, { merge: true });
        mostrarNotificacao(conquista);
      }
    };
    window.addEventListener('desbloquearConquista', handleConquista);
    return () => window.removeEventListener('desbloquearConquista', handleConquista);
  }, [conquistasDesbloqueadas, userEmail]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (arrastando) setPosicao({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
      if (redimensionando) setTamanho({ width: Math.max(500, resizeStartRef.current.width + (e.clientX - resizeStartRef.current.x)), height: Math.max(450, resizeStartRef.current.height + (e.clientY - resizeStartRef.current.y)) });
    };
    const handleMouseUp = () => { setArrastando(false); setRedimensionando(false); };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => { window.removeEventListener("mousemove", handleMouseMove); window.removeEventListener("mouseup", handleMouseUp); };
  }, [arrastando, redimensionando]);

  const categorias = ["todas", ...new Set(CONQUISTAS.map(c => c.categoria))];
  const totalDesbloqueadas = Object.keys(conquistasDesbloqueadas).length;
  const percentual = (totalDesbloqueadas / CONQUISTAS.length) * 100;

  const conquistasFiltradas = CONQUISTAS.filter(c => 
    filtroCategoria === "todas" || c.categoria === filtroCategoria
  );

  return createPortal(
    <>
{/* NOTIFICAÇÕES CENTRALIZADAS */}
{notificacoes.map((n, index) => {
  const raridade = RARIDADES[n.raridade] || RARIDADES.comum;

  return (
    <Paper
      key={n.id}
      elevation={20}
      sx={{
        position: "fixed",
        top: `calc(50% + ${(index - (notificacoes.length - 1) / 2) * 110}px)`,
        left: "50%",
        width: "min(440px, calc(100vw - 32px))",
        zIndex: 999999,
        transform: "translate(-50%, -50%)",
        bgcolor: "#101827",
        color: "#fff",
        border: `2px solid ${raridade.cor}`,
        borderRadius: 3,
        p: 2,
        display: "flex",
        alignItems: "center",
        gap: 2,
        overflow: "hidden",
        boxShadow: `
          0 0 15px ${raridade.cor}66,
          0 0 40px ${raridade.cor}33,
          0 15px 50px rgba(0,0,0,0.8)
        `,
        animation: n.saindo
          ? "conquistaSaida 0.4s ease-in forwards"
          : "conquistaEntrada 0.45s cubic-bezier(.2,.8,.2,1) forwards",

        "@keyframes conquistaEntrada": {
          "0%": {
            opacity: 0,
            transform: "translate(-50%, -50%) scale(0.65)",
            filter: "blur(8px)"
          },
          "70%": {
            opacity: 1,
            transform: "translate(-50%, -50%) scale(1.04)",
            filter: "blur(0)"
          },
          "100%": {
            opacity: 1,
            transform: "translate(-50%, -50%) scale(1)"
          }
        },

        "@keyframes conquistaSaida": {
          "0%": {
            opacity: 1,
            transform: "translate(-50%, -50%) scale(1)"
          },
          "100%": {
            opacity: 0,
            transform: "translate(-50%, -50%) scale(0.8)",
            filter: "blur(5px)"
          }
        },

        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 3,
          background: `linear-gradient(90deg, transparent, ${raridade.cor}, transparent)`
        }
      }}
    >
      <Box
        sx={{
          fontSize: "3rem",
          minWidth: 65,
          textAlign: "center",
          filter: `drop-shadow(0 0 12px ${raridade.cor}88)`
        }}
      >
        {n.icone}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            color: raridade.cor,
            fontWeight: 900,
            fontSize: "0.75rem",
            letterSpacing: 1.5,
            textTransform: "uppercase",
            mb: 0.5
          }}
        >
          🏆 Conquista desbloqueada!
        </Typography>

        <Typography
          sx={{
            color: "#fff",
            fontWeight: 900,
            fontSize: "1.1rem",
            lineHeight: 1.2,
            textShadow: `0 0 12px ${raridade.cor}66`
          }}
        >
          {n.nome}
        </Typography>

        <Typography
          sx={{
            color: "#aab7ca",
            fontSize: "0.8rem",
            mt: 0.5
          }}
        >
          {n.desc}
        </Typography>

        <Chip
          label={raridade.label}
          size="small"
          sx={{
            mt: 1,
            bgcolor: `${raridade.cor}22`,
            color: raridade.cor,
            border: `1px solid ${raridade.cor}66`,
            fontWeight: "bold",
            height: 21
          }}
        />
      </Box>
    </Paper>
  );
})}
      {/* JANELA PRINCIPAL */}
      <Paper elevation={10} sx={{ position: "fixed", left: posicao.x, top: posicao.y, width: minimizado ? 300 : tamanho.width, height: minimizado ? 48 : tamanho.height, bgcolor: "#0f172a", color: "#fff", borderRadius: 2, border: "2px solid #ffd700", zIndex: 9998, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 0 30px rgba(255,215,0,0.2), 0 8px 32px rgba(0,0,0,0.8)" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 1, bgcolor: "#2a1a00", cursor: "move", minHeight: 40, borderBottom: "1px solid #ffd70044" }}
          onMouseDown={(e) => { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return; e.preventDefault(); setArrastando(true); dragStartRef.current = { x: e.clientX - posicao.x, y: e.clientY - posicao.y }; }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <EmojiEventsIcon sx={{ color: "#ffd700" }} />
            <Typography variant="subtitle2" sx={{ color: "#ffd700", fontWeight: "bold" }}>
              {minimizado ? "🏆 Conquistas" : "🏆 Conquistas de Réquiem"}
            </Typography>
            <Chip label={`${totalDesbloqueadas}/${CONQUISTAS.length}`} size="small" sx={{ bgcolor: "#3a2a00", color: "#ffd700", fontWeight: 'bold', height: 20 }} />
          </Box>
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <IconButton size="small" onClick={() => setMinimizado(!minimizado)} sx={{ color: "#ffd700", p: 0.5 }}>{minimizado ? "□" : "−"}</IconButton>
            <IconButton size="small" onClick={onClose} sx={{ color: "#ffd700", p: 0.5 }}><CloseIcon fontSize="small" /></IconButton>
          </Box>
        </Box>
        {!minimizado && (
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", p: 1.5, gap: 1, overflowY: "auto", "&::-webkit-scrollbar": { width: "3px" }, "&::-webkit-scrollbar-thumb": { background: "#ffd70044", borderRadius: "10px" } }}>
            
            {/* BARRA DE PROGRESSO */}
            <Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>Progresso Total</Typography>
                <Typography variant="caption" sx={{ color: "#ffd700", fontWeight: 'bold' }}>{Math.round(percentual)}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={percentual} sx={{ height: 10, borderRadius: 5, bgcolor: '#1a1a2e', '& .MuiLinearProgress-bar': { bgcolor: '#ffd700' } }} />
            </Box>

            {/* FILTROS */}
            <Box sx={{ display: "flex", gap: 0.5, flexWrap: 'wrap' }}>
              {categorias.map(cat => (
                <Chip key={cat} label={cat === "todas" ? "Todas" : cat} onClick={() => setFiltroCategoria(cat)} size="small"
                  sx={{ bgcolor: filtroCategoria === cat ? '#ffd700' : '#1a1a2e', color: filtroCategoria === cat ? '#000' : '#94a3b8', fontWeight: 'bold', cursor: 'pointer' }} />
              ))}
            </Box>

            {/* GRID DE CONQUISTAS */}
            <Grid container spacing={1}>
              {conquistasFiltradas.map(conquista => {
                const desbloqueada = !!conquistasDesbloqueadas[conquista.id];
                const raridade = RARIDADES[conquista.raridade];
                return (
                  <Grid item xs={12} sm={6} key={conquista.id}>
                    <Paper sx={{ p: 1.5, bgcolor: desbloqueada ? '#1a1a2e' : '#0a0a0a', border: `1px solid ${desbloqueada ? raridade.cor : '#333'}`, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.5, opacity: desbloqueada ? 1 : 0.6, transition: 'all 0.3s' }}>
                      <Box sx={{ fontSize: "2rem", minWidth: 40, textAlign: 'center', filter: desbloqueada ? 'none' : 'grayscale(100%)' }}>
                        {desbloqueada ? conquista.icone : <LockIcon sx={{ color: '#64748b', fontSize: 28 }} />}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ color: desbloqueada ? '#fff' : '#64748b', fontWeight: 'bold', fontSize: '0.8rem' }}>
                          {conquista.nome}
                        </Typography>
                        <Typography sx={{ color: desbloqueada ? '#94a3b8' : '#555', fontSize: '0.65rem' }}>
                          {conquista.desc}
                        </Typography>
                        <Chip label={raridade.label} size="small" sx={{ bgcolor: `${raridade.cor}22`, color: raridade.cor, fontSize: '0.5rem', height: 16, mt: 0.5 }} />
                      </Box>
                      {desbloqueada && conquistasDesbloqueadas[conquista.id]?.data && (
                        <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.55rem' }}>
                          {new Date(conquistasDesbloqueadas[conquista.id].data).toLocaleDateString('pt-BR')}
                        </Typography>
                      )}
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        )}
        {!minimizado && <Box sx={{ position: "absolute", bottom: 0, right: 0, width: 16, height: 16, cursor: "nwse-resize", zIndex: 10 }}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setRedimensionando(true); resizeStartRef.current = { x: e.clientX, y: e.clientY, width: tamanho.width, height: tamanho.height }; }} />}
      </Paper>
    </>,
    document.body
  );
}

export default React.memo(Conquistas);