import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Box, Paper, Typography, IconButton, Button, Chip, Divider, Collapse,
  Avatar, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select,
  MenuItem, List, ListItem, ListItemAvatar, ListItemText,
  InputAdornment, Tooltip
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import DeleteIcon from "@mui/icons-material/Delete";
import PublicIcon from "@mui/icons-material/Public";
import ImageIcon from "@mui/icons-material/Image";
import SearchIcon from "@mui/icons-material/Search";
import CollectionsIcon from "@mui/icons-material/Collections";
import SendIcon from "@mui/icons-material/Send";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BoltIcon from "@mui/icons-material/Bolt";
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { db } from "../firebaseConfig";
import { collection, doc, getDoc, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import { CONQUISTAS, RARIDADES } from "./Conquistas";

const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";

const CORES_AURA = {
  "Titã": "#ff3b3b", "Alquimista": "#00e0ff", "Artesão": "#ffd700",
  "Fundador": "#00ff88", "Déspota": "#a855f7", "Ás": "#e5e5e5",
};

// 🟢 NOVOS TIPOS DE PERFIL
const TIPOS_PERFIL = [
  { valor: "pj", label: "🎮 Personagem do Jogador (PJ)", cor: "#4caf50" },
  { valor: "pm", label: "👑 Personagem do Mestre (PM)", cor: "#ff9800" },
  { valor: "npc_primario", label: "⭐ NPC Primário", cor: "#00e0ff" },
  { valor: "npc_secundario", label: "📘 NPC Secundário", cor: "#a855f7" },
  { valor: "npc_terciario", label: "📄 NPC Terciário", cor: "#64748b" },
];

const getTipoInfo = (tipo) => TIPOS_PERFIL.find(t => t.valor === tipo) || { label: tipo, cor: "#94a3b8" };

// ==================== LIGHTBOX ====================
function LightboxImage({ src, zoom, setZoom }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(null);

  useEffect(() => {
    setPosition({ x: 0, y: 0 });
    setDragging(false);
    dragRef.current = null;
  }, [src]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX - position.x, startY: e.clientY - position.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    setPosition({ x: e.clientX - dragRef.current.startX, y: e.clientY - dragRef.current.startY });
  };
  const handlePointerUp = (e) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };
  const alterarZoom = (delta) => setZoom(z => Math.min(Math.max(Number((z + delta).toFixed(2)), 0.5), 5));

  return (
    <img src={src} alt="Imagem ampliada" draggable="false"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}
      onWheel={(e) => { e.preventDefault(); e.stopPropagation(); alterarZoom(e.deltaY > 0 ? -0.15 : 0.15); }}
      style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`, transition: dragging ? "none" : "transform 0.16s ease", maxWidth: "90%", maxHeight: "88%", borderRadius: 10, cursor: dragging ? "grabbing" : "grab", userSelect: "none", touchAction: "none", boxShadow: "0 20px 70px #000" }} />
  );
}
// ==================== OCTÓGONO DE AVALIAÇÃO ====================
function OctogonoAvaliacao({ valores = {}, onChange, corAura = "#00e0ff", isMaster = false, fichaEmail = null }) {
  const [arrastando, setArrastando] = useState(null);
  const svgRef = useRef(null);
  
  const CATEGORIAS = [
    "Decisões Impactantes",
    "Consistência Interna",
    "Engajamento com o Mundo",
    "Resiliência à Narrativa",
    "Conhecimento do Sistema/Cenário",
    "Colaboração com o Grupo",
    "Interpretação e Voz",
    "Proatividade e Iniciativa",
  ];
  
  const tamanho = 220;
  const centro = tamanho / 2;
  const raio = 55;
  const raioMax = 5;
  
  const getPonto = (index, valor) => {
    const angulo = (Math.PI * 2 * index) / 8 - Math.PI / 2;
    const raioValor = (valor / raioMax) * raio;
    return {
      x: centro + Math.cos(angulo) * raioValor,
      y: centro + Math.sin(angulo) * raioValor,
    };
  };
  
  const getPontoExterno = (index) => {
    const angulo = (Math.PI * 2 * index) / 8 - Math.PI / 2;
    return {
      x: centro + Math.cos(angulo) * raio,
      y: centro + Math.sin(angulo) * raio,
    };
  };
  
  // Posição dos labels FORA do octógono
  const getLabelPosicao = (index) => {
    const angulo = (Math.PI * 2 * index) / 8 - Math.PI / 2;
    const distanciaLabel = raio + 35; // Distância do centro até o label
    return {
      x: centro + Math.cos(angulo) * distanciaLabel,
      y: centro + Math.sin(angulo) * distanciaLabel,
    };
  };
  
  const handleMouseDown = (index) => {
    if (!isMaster) return;
    setArrastando(index);
  };
  
  const handleMouseMove = (e) => {
    if (arrastando === null || !isMaster) return;
    
    const svg = svgRef.current;
    if (!svg) return;
    
    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const dx = mouseX - centro;
    const dy = mouseY - centro;
    const distancia = Math.sqrt(dx * dx + dy * dy);
    
    // Calcula o valor baseado na distância do centro
    let valor = Math.round((distancia / raio) * raioMax);
    valor = Math.max(0, Math.min(5, valor));
    
    onChange(arrastando, valor);
  };
  
  const handleMouseUp = () => {
    setArrastando(null);
  };
  
  useEffect(() => {
    if (arrastando !== null) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [arrastando, onChange]);
  
  // Gera o path do polígono
  const gerarPath = () => {
    return CATEGORIAS.map((_, index) => {
      const valor = valores[index] || 0;
      const ponto = getPonto(index, valor);
      return `${index === 0 ? 'M' : 'L'} ${ponto.x},${ponto.y}`;
    }).join(' ') + ' Z';
  };
  
  return (
    <Box sx={{ 
      width: tamanho, 
      height: tamanho,
      position: 'relative',
      display: 'inline-block',
      flexShrink: 0,
    }}>
      <svg
        ref={svgRef}
        width={tamanho}
        height={tamanho}
        style={{ display: 'block' }}
      >
        {/* Linhas de grade */}
        {[1, 2, 3, 4, 5].map((nivel) => {
          const pathGrid = CATEGORIAS.map((_, index) => {
            const ponto = getPonto(index, nivel);
            return `${index === 0 ? 'M' : 'L'} ${ponto.x},${ponto.y}`;
          }).join(' ') + ' Z';
          
          return (
            <path
              key={nivel}
              d={pathGrid}
              fill="none"
              stroke={`${corAura}22`}
              strokeWidth="1"
            />
          );
        })}
        
        {/* Linhas radiais */}
        {CATEGORIAS.map((_, index) => {
          const pontoExterno = getPontoExterno(index);
          return (
            <line
              key={index}
              x1={centro}
              y1={centro}
              x2={pontoExterno.x}
              y2={pontoExterno.y}
              stroke={`${corAura}33`}
              strokeWidth="1"
            />
          );
        })}
        
        {/* Polígono de valores */}
        <path
          d={gerarPath()}
          fill={`${corAura}44`}
          stroke={corAura}
          strokeWidth="2"
          style={{ transition: 'all 0.3s ease' }}
        />
        
        {/* Pontos arrastáveis */}
        {CATEGORIAS.map((_, index) => {
          const valor = valores[index] || 0;
          const ponto = getPonto(index, valor);
          
          return (
            <g key={index}>
              {/* Linha até o ponto */}
              <line
                x1={centro}
                y1={centro}
                x2={ponto.x}
                y2={ponto.y}
                stroke={`${corAura}66`}
                strokeWidth="1"
                strokeDasharray="3,3"
              />
              
              {/* Ponto arrastável */}
              <circle
                cx={ponto.x}
                cy={ponto.y}
                r={isMaster ? 7 : 4}
                fill={corAura}
                stroke="#fff"
                strokeWidth="2"
                style={{ 
                  cursor: isMaster ? 'grab' : 'default',
                  filter: `drop-shadow(0 0 4px ${corAura})`,
                }}
                onMouseDown={() => handleMouseDown(index)}
              />
            </g>
          );
        })}
      </svg>
      
      {/* Labels FORA do octógono */}
      {CATEGORIAS.map((categoria, index) => {
        const labelPos = getLabelPosicao(index);
        const valor = valores[index] || 0;
        const angulo = (Math.PI * 2 * index) / 8 - Math.PI / 2;
        
        // Ajusta alinhamento baseado na posição
        let textAlign = 'center';
        let transform = 'translate(-50%, -50%)';
        
        if (Math.abs(Math.cos(angulo)) > 0.7) {
          // Lado direito ou esquerdo
          textAlign = Math.cos(angulo) > 0 ? 'left' : 'right';
          transform = Math.cos(angulo) > 0 ? 'translate(5px, -50%)' : 'translate(calc(-100% - 5px), -50%)';
        } else if (Math.abs(Math.sin(angulo)) > 0.7) {
          // Topo ou base
          textAlign = 'center';
          transform = 'translate(-50%, -50%)';
        }
        
        return (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              left: labelPos.x,
              top: labelPos.y,
              transform: transform,
              pointerEvents: 'none',
              textAlign: textAlign,
              width: 90,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.55rem',
                color: valor > 0 ? corAura : '#64748b',
                fontWeight: valor > 0 ? 'bold' : 'normal',
                lineHeight: 1.2,
                textShadow: valor > 0 ? `0 0 4px ${corAura}` : 'none',
                userSelect: 'none',
                wordBreak: 'break-word',
              }}
            >
              {categoria}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
// ==================== JANELA DE PERFIL INDIVIDUAL ====================
function JanelaPerfil({ perfil, onClose, isMaster, todasFichas, xpMap, jogadorPorFicha, ranking, fichasMap }) {
  const [posicao, setPosicao] = useState({ x: 150 + Math.random() * 300, y: 100 + Math.random() * 200 });
  const [tamanho, setTamanho] = useState({ width: 800, height: 650 });
  const [minimizado, setMinimizado] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [redimensionando, setRedimensionando] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [lightboxImage, setLightboxImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [galeriaOpen, setGaleriaOpen] = useState(false);
  const [galeriaIndex, setGaleriaIndex] = useState(0);
  const [cartaEditando, setCartaEditando] = useState(null);
  const [cartaTitulo, setCartaTitulo] = useState("");
  const [cartaUrl, setCartaUrl] = useState("");
  const [salvandoCarta, setSalvandoCarta] = useState(false);
  const dragGaleriaRef = useRef(null);
  const [fichaVinculada, setFichaVinculada] = useState(null);
  const [editandoCampo, setEditandoCampo] = useState(null);
  const [editandoTexto, setEditandoTexto] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [dadosPerfil, setDadosPerfil] = useState(perfil);
  const [modalOpen, setModalOpen] = useState(false);
  const [novoPerfil, setNovoPerfil] = useState({ nome: "", alcunha: "", tipo: "npc_secundario", foto: "", galeria: [], fichaEmail: "", descricao: "", biografiaWiki: "", dataNascimento: "", dataFalecimento: "", status: "vivo", habilidades: [] });
  const textAreaRef = useRef(null);
    const [conquistasDesbloqueadas, setConquistasDesbloqueadas] = useState({});
  const [conquistasExpandidas, setConquistasExpandidas] = useState(false);
  const [avaliacoesMestre, setAvaliacoesMestre] = useState({});
  const avaliacoesMestreRef = useRef({});
  const timerSalvarAvaliacaoRef = useRef(null);
  const [empresasBolsa, setEmpresasBolsa] = useState([]);

  useEffect(() => {
    avaliacoesMestreRef.current = avaliacoesMestre || {};
  }, [avaliacoesMestre]);
  // 🟢 CARREGAR CONQUISTAS DO PERSONAGEM VINCULADO
  useEffect(() => {
    if (!perfil.fichaEmail) {
      setConquistasDesbloqueadas({});
      return;
    }
    const ref = doc(db, "conquistas", perfil.fichaEmail);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setConquistasDesbloqueadas(snap.data().desbloqueadas || {});
      } else {
        setConquistasDesbloqueadas({});
      }
    });
    return () => unsub();
  }, [perfil.fichaEmail]);
  useEffect(() => {
    const ref = doc(db, "bolsa_valores", "dados");
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists() && Array.isArray(snap.data().empresas)) {
        setEmpresasBolsa(snap.data().empresas);
      }
    });
    return () => unsub();
  }, []);
  // A avaliação fica dentro do próprio documento do perfil.
  // Isso evita a coleção separada "avaliacoes_mestre", que estava sendo
  // bloqueada pelas regras atuais do Firestore.
  useEffect(() => {
    const valores = perfil?.avaliacoesMestre && typeof perfil.avaliacoesMestre === "object"
      ? perfil.avaliacoesMestre
      : {};
    avaliacoesMestreRef.current = valores;
    setAvaliacoesMestre(valores);
  }, [perfil?.id, perfil?.avaliacoesMestre]);

  const salvarAvaliacao = (index, valor) => {
    if (!isMaster || !perfil?.id) return;

    const novosValores = { ...avaliacoesMestreRef.current, [index]: valor };
    avaliacoesMestreRef.current = novosValores;
    setAvaliacoesMestre(novosValores);

    if (timerSalvarAvaliacaoRef.current) clearTimeout(timerSalvarAvaliacaoRef.current);
    timerSalvarAvaliacaoRef.current = setTimeout(async () => {
      try {
        await setDoc(doc(db, "perfis", perfil.id), {
          avaliacoesMestre: novosValores,
          avaliacaoAtualizadaEm: new Date().toISOString(),
        }, { merge: true });
        setDadosPerfil(prev => ({ ...prev, avaliacoesMestre: novosValores }));
      } catch (err) {
        console.error("Erro ao salvar avaliação do Mestre no perfil:", err);
        alert("Não foi possível salvar a avaliação. Verifique as permissões de edição do documento em 'perfis' no Firestore.");
      } finally {
        timerSalvarAvaliacaoRef.current = null;
      }
    }, 500);
  };

  useEffect(() => () => {
    if (timerSalvarAvaliacaoRef.current) {
      clearTimeout(timerSalvarAvaliacaoRef.current);
      const valoresPendentes = avaliacoesMestreRef.current;
      setDoc(doc(db, "perfis", perfil.id), {
        avaliacoesMestre: valoresPendentes,
        avaliacaoAtualizadaEm: new Date().toISOString(),
      }, { merge: true }).catch(err => console.error("Erro ao finalizar salvamento da avaliação:", err));
    }
  }, [perfil.id]);

  const imagensPerfil = Array.isArray(dadosPerfil.galeria) ? dadosPerfil.galeria : [];
  const navegarGaleria = (direcao) => {
    if (!imagensPerfil.length) return;
    setGaleriaIndex((atual) => (atual + direcao + imagensPerfil.length) % imagensPerfil.length);
  };

  useEffect(() => {
    if (!galeriaOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); navegarGaleria(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); navegarGaleria(1); }
      if (e.key === "Escape") setGaleriaOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [galeriaOpen, imagensPerfil.length]);

  const abrirEditorCarta = (carta = null, index = null) => {
    setCartaEditando(carta ? { ...carta, index } : { index: null });
    setCartaTitulo(carta?.titulo || "");
    setCartaUrl(carta?.url || "");
  };

  const uploadImagemCarta = async (e) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type?.startsWith("image/")) { alert("Selecione um arquivo de imagem válido."); input.value = ""; return; }
    if (file.size > 32 * 1024 * 1024) { alert("A imagem ultrapassa o limite de 32 MB do serviço de hospedagem."); input.value = ""; return; }

    setSalvandoCarta(true);
    try {
      let resposta = null;
      let ultimoErro = null;
      // Uma segunda tentativa cobre falhas temporárias do serviço.
      for (let tentativa = 0; tentativa < 2; tentativa++) {
        try {
          const fd = new FormData();
          fd.append("image", file);
          const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
          const texto = await res.text();
          let data = {};
          try { data = texto ? JSON.parse(texto) : {}; } catch {}
          if (!res.ok) throw new Error(`ImgBB HTTP ${res.status}: ${data?.error?.message || texto.slice(0, 180)}`);
          if (!data?.success) throw new Error(data?.error?.message || "O ImgBB recusou o envio.");
          resposta = data;
          break;
        } catch (err) {
          ultimoErro = err;
          if (tentativa === 0) await new Promise(resolve => setTimeout(resolve, 700));
        }
      }
      const url = resposta?.data?.display_url || resposta?.data?.image?.url || resposta?.data?.url;
      if (!url) throw (ultimoErro || new Error("O serviço não retornou o endereço da imagem."));
      setCartaUrl(url);
    } catch (err) {
      console.error("Erro ao enviar imagem da carta:", err);
      alert(`Não foi possível hospedar a imagem. ${err?.message || "Tente novamente ou cole um link direto da imagem no campo abaixo."}`);
    } finally {
      setSalvandoCarta(false);
      input.value = "";
    }
  };

  const salvarCartaGaleria = async () => {
    if (!cartaUrl) return alert("Escolha uma imagem para a carta.");
    const lista = [...imagensPerfil];
    const carta = { id: cartaEditando?.id || String(Date.now()), url: cartaUrl, titulo: cartaTitulo.trim() };
    if (cartaEditando?.index === null || cartaEditando?.index === undefined) lista.push(carta);
    else lista[cartaEditando.index] = carta;
    try {
      setSalvandoCarta(true);
      await setDoc(doc(db, "perfis", dadosPerfil.id), { galeria: lista }, { merge: true });
      setDadosPerfil(prev => ({ ...prev, galeria: lista }));
      setGaleriaIndex(cartaEditando?.index ?? lista.length - 1);
      setCartaEditando(null);
    } catch (err) {
      console.error("Erro ao salvar carta:", err);
      alert("Não foi possível salvar a carta.");
    } finally { setSalvandoCarta(false); }
  };

  const excluirCartaGaleria = async (index) => {
    if (!isMaster || !window.confirm("Excluir esta imagem da galeria?")) return;
    const lista = imagensPerfil.filter((_, i) => i !== index);
    try {
      await setDoc(doc(db, "perfis", dadosPerfil.id), { galeria: lista }, { merge: true });
      setDadosPerfil(prev => ({ ...prev, galeria: lista }));
      setGaleriaIndex(Math.max(0, Math.min(galeriaIndex, lista.length - 1)));
    } catch (err) { console.error("Erro ao excluir carta:", err); alert("Não foi possível excluir a carta."); }
  };

  const enviarCartaAoChat = (carta) => {
    if (!carta?.url) return;
    let recebeuResposta = false;
    const evento = new CustomEvent("reqviem:enviar-imagem-chat", {
      detail: {
        url: carta.url,
        titulo: carta.titulo || "",
        onResult: (resultado) => {
          recebeuResposta = true;
          if (resultado?.ok) alert("Imagem enviada ao chat!");
          else alert(resultado?.message || "Não foi possível enviar a imagem ao chat.");
        },
      },
    });
    window.dispatchEvent(evento);
    window.setTimeout(() => {
      if (!recebeuResposta) alert("O chat não respondeu ao envio. Verifique se o componente Chat está aberto.");
    }, 10000);
  };

  const calcularIdade = (dataNasc, dataFalec) => {
    if (!dataNasc) return "—";
    const nasc = new Date(dataNasc);
    const fim = dataFalec ? new Date(dataFalec) : new Date();
    let idade = fim.getFullYear() - nasc.getFullYear();
    const mes = fim.getMonth() - nasc.getMonth();
    if (mes < 0 || (mes === 0 && fim.getDate() < nasc.getDate())) idade--;
    return idade;
  };

  useEffect(() => {
    if (perfil.fichaEmail && todasFichas) {
      const ficha = todasFichas[perfil.fichaEmail] || null;
      setFichaVinculada(ficha);
    }
  }, [perfil.fichaEmail, todasFichas]);

  useEffect(() => { setDadosPerfil(perfil); }, [perfil]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (arrastando) setPosicao({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
      if (redimensionando) {
        const newWidth = Math.max(500, resizeStartRef.current.width + (e.clientX - resizeStartRef.current.x));
        const newHeight = Math.max(400, resizeStartRef.current.height + (e.clientY - resizeStartRef.current.y));
        setTamanho({ width: newWidth, height: newHeight });
      }
    };
    const handleMouseUp = () => { setArrastando(false); setRedimensionando(false); };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => { window.removeEventListener("mousemove", handleMouseMove); window.removeEventListener("mouseup", handleMouseUp); };
  }, [arrastando, redimensionando]);

  const handleUploadImagem = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
      const data = await res.json();
      if (data?.success) {
        const url = data.data.url;
        const imagemMarkdown = `\n![Imagem](${url})\n`;
        if (textAreaRef.current) {
          const textarea = textAreaRef.current.querySelector('textarea');
          if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const antes = editandoTexto.substring(0, start);
            const depois = editandoTexto.substring(end);
            setEditandoTexto(antes + imagemMarkdown + depois);
            setTimeout(() => { textarea.focus(); textarea.selectionStart = textarea.selectionEnd = start + imagemMarkdown.length; }, 100);
          } else {
            setEditandoTexto(prev => prev + imagemMarkdown);
          }
        } else {
          setEditandoTexto(prev => prev + imagemMarkdown);
        }
      }
    } catch (err) { alert("Erro ao enviar imagem"); }
  };

  const salvarCampo = async () => {
    if (!editandoCampo) return;
    setSalvando(true);
    try {
      const update = { [editandoCampo]: editandoTexto };
      await setDoc(doc(db, "perfis", dadosPerfil.id), update, { merge: true });
      setDadosPerfil(prev => ({ ...prev, ...update }));
      setEditandoCampo(null);
      setEditandoTexto("");
    } catch (err) { console.error("Erro ao salvar:", err); }
    finally { setSalvando(false); }
  };

  const tipoInfo = getTipoInfo(dadosPerfil.tipo);
  const auraCor = fichaVinculada?.tipoAura ? CORES_AURA[fichaVinculada.tipoAura] : tipoInfo.cor;

  const totalCarteiras = useMemo(() => {
    const c = fichaVinculada?.carteiras;
    if (!c) return 0;
    if (Array.isArray(c)) return c.reduce((s, x) => s + (Number(x?.valor) || 0), 0);
    return Object.values(c).reduce((s, v) => s + (Number(v) || 0), 0);
  }, [fichaVinculada?.carteiras]);

  const totalImoveis = useMemo(() => {
    const arr = Array.isArray(fichaVinculada?.imoveis) ? fichaVinculada.imoveis : [];
    return arr.reduce((s, imv) => {
      const v = imv?.valorMercado || imv?.valorCompra || imv?.precoVenda || 0;
      return s + (Number(v) || 0);
    }, 0);
  }, [fichaVinculada?.imoveis]);

  const qtdImoveis = useMemo(
    () => (Array.isArray(fichaVinculada?.imoveis) ? fichaVinculada.imoveis.length : 0),
    [fichaVinculada?.imoveis]
  );

  const totalAcoes = useMemo(() => {
    const a = fichaVinculada?.acoes;
    if (!a || typeof a !== "object") return 0;
    return Object.entries(a).reduce((s, [id, acao]) => {
      const emp = empresasBolsa.find((e) => e.id === id);
      const preco = emp?.precoAtual ?? emp?.preco ?? acao?.precoAtual ?? acao?.precoMedio ?? 0;
      return s + (Number(acao?.quantidade) || 0) * (Number(preco) || 0);
    }, 0);
  }, [fichaVinculada?.acoes, empresasBolsa]);

  const qtdAcoes = useMemo(() => {
    const a = fichaVinculada?.acoes;
    if (!a || typeof a !== "object") return 0;
    return Object.values(a).reduce((s, x) => s + (Number(x?.quantidade) || 0), 0);
  }, [fichaVinculada?.acoes]);

  const totalPatrimonio = totalCarteiras + totalImoveis + totalAcoes;
  const isMorto = dadosPerfil.status === "morto";
  const idade = calcularIdade(dadosPerfil.dataNascimento, dadosPerfil.dataFalecimento);
    const emailFicha = dadosPerfil.fichaEmail;
  const nivelInfo = emailFicha && xpMap?.[emailFicha] ? { level: xpMap[emailFicha]?.level || 1, xp: xpMap[emailFicha]?.xp || 0 } : null;
  const posicaoRanking = emailFicha ? ranking?.find(r => r.email === emailFicha)?.posicao : null;
  const jogadorNome = emailFicha ? jogadorPorFicha?.[emailFicha] : null;

  return createPortal(
    <Paper
      elevation={10}
      sx={{
        position: "fixed", left: posicao.x, top: posicao.y,
        width: minimizado ? 350 : tamanho.width, height: minimizado ? 48 : tamanho.height,
        bgcolor: "#0f172a", color: "#fff", borderRadius: 2,
        border: `2px solid ${auraCor}44`, zIndex: 300,
        display: "flex", flexDirection: "column", overflow: "hidden",
        boxShadow: `0 8px 32px rgba(0,0,0,0.8), 0 0 20px ${auraCor}22`,
        transition: "none",
      }}
    >
      {/* BARRA DE TÍTULO */}
      <Box
        sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 1, bgcolor: `${auraCor}22`, cursor: "move", minHeight: 40, borderBottom: `1px solid ${auraCor}44` }}
        onMouseDown={(e) => {
          if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
          e.preventDefault();
          setArrastando(true);
          dragStartRef.current = { x: e.clientX - posicao.x, y: e.clientY - posicao.y };
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar src={dadosPerfil.foto} sx={{ width: 24, height: 24, border: `1px solid ${auraCor}` }}>
            {dadosPerfil.nome?.[0]?.toUpperCase()}
          </Avatar>
          <Typography variant="subtitle2" sx={{ fontWeight: "bold", color: auraCor }}>
            {minimizado ? dadosPerfil.nome : `📖 ${dadosPerfil.nome}`}
            {dadosPerfil.alcunha && <Typography component="span" sx={{ ml: 0.8, fontFamily: "Georgia, serif", fontStyle: "italic", color: "#f0c674", fontSize: "0.82rem", textShadow: "0 0 8px rgba(240,198,116,.45)" }}>「{dadosPerfil.alcunha}」</Typography>}
          </Typography>
          {isMorto && <Chip label="💀" size="small" sx={{ height: 18, bgcolor: "#5e1b1b", color: "#ef4444", fontSize: "0.6rem" }} />}
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <IconButton size="small" onClick={() => setMinimizado(!minimizado)} sx={{ color: "#fff", p: 0.5 }}>{minimizado ? "□" : "−"}</IconButton>
          <IconButton size="small" onClick={onClose} sx={{ color: "#ef4444", p: 0.5 }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
      </Box>

      {/* CONTEÚDO */}
      {!minimizado && (
        <Box sx={{ flex: 1, overflowY: "auto", p: 2, "&::-webkit-scrollbar": { width: "4px" }, "&::-webkit-scrollbar-thumb": { background: `${auraCor}44`, borderRadius: "10px" } }}>
          {/* TOPO: FOTO + INFOS */}
          <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
            <Box
              sx={{ width: 120, height: 120, minWidth: 120, borderRadius: 2, overflow: "hidden", border: `2px solid ${auraCor}`, cursor: dadosPerfil.foto ? "pointer" : "default", bgcolor: "#1a1a2e", display: "flex", alignItems: "center", justifyContent: "center" }}
              onClick={() => { if (dadosPerfil.foto) { setLightboxImage(dadosPerfil.foto); setZoom(1); } }}
            >
              {dadosPerfil.foto ? (
                <img src={dadosPerfil.foto} alt={dadosPerfil.nome} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Typography sx={{ fontSize: "3rem", opacity: 0.5 }}>👤</Typography>
              )}
            </Box>
            {(imagensPerfil.length > 0 || isMaster) && (
              <Tooltip title={imagensPerfil.length ? `Ver galeria (${imagensPerfil.length} imagens)` : "Adicionar imagens à galeria"}>
                <IconButton onClick={() => { setGaleriaIndex(0); setGaleriaOpen(true); }} sx={{ alignSelf: "flex-start", ml: -1.5, mt: 0.5, bgcolor: "#172554", color: "#7dd3fc", border: "1px solid #38bdf8", boxShadow: "0 0 12px #0ea5e955", "&:hover": { bgcolor: "#1e3a8a" } }}>
                  <CollectionsIcon />
                </IconButton>
              </Tooltip>
            )}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, flexWrap: "wrap" }}>
                  <Typography variant="h6" sx={{ fontWeight: "bold", color: auraCor }}>{dadosPerfil.nome}</Typography>
                  {(dadosPerfil.alcunha || dadosPerfil.titulo) && <Typography sx={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, letterSpacing: 0.5, color: "#f0c674", textShadow: "0 0 10px #f0c67455" }}>「{dadosPerfil.alcunha || dadosPerfil.titulo}」</Typography>}
                </Box>
                {isMaster && (
                  <IconButton size="small" onClick={() => {
                    setNovoPerfil({ ...dadosPerfil });
                    setModalOpen(true);
                  }} sx={{ color: "#ff9800", p: 0.5 }}>
                    <EditIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                )}
              </Box>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                {isMorto ? (
                  <Chip label="💀 Falecido" size="small" sx={{ bgcolor: "#5e1b1b", color: "#ef4444" }} />
                ) : (
                  <Chip label="❤️ Vivo" size="small" sx={{ bgcolor: "#1b5e20", color: "#4caf50" }} />
                )}
                <Chip label={tipoInfo.label} size="small" sx={{ bgcolor: `${tipoInfo.cor}33`, color: tipoInfo.cor }} />
                {fichaVinculada?.tipoAura && (
                  <Chip label={`✨ ${fichaVinculada.tipoAura}`} size="small" sx={{ bgcolor: `${auraCor}33`, color: auraCor, border: `1px solid ${auraCor}66` }} />
                )}
                                {posicaoRanking && (
                  <Chip 
                    label={`🏆 #${posicaoRanking}`} 
                    size="small" 
                    sx={{ 
                      bgcolor: posicaoRanking === 1 ? '#FFD700' : posicaoRanking === 2 ? '#C0C0C0' : posicaoRanking === 3 ? '#CD7F32' : '#1e3a5f',
                      color: posicaoRanking <= 3 ? '#000' : '#fff',
                      fontWeight: 'bold',
                      fontSize: '0.6rem'
                    }} 
                  />
                )}
                {nivelInfo && (
                  <Chip label={`⭐ LV ${nivelInfo.level}`} size="small" sx={{ bgcolor: '#1e3a5f', color: '#8ecaff', fontWeight: 'bold', fontSize: '0.6rem' }} />
                )}
                {jogadorNome && (
                  <Chip label={`👤 ${jogadorNome}`} size="small" sx={{ bgcolor: '#1e3a5f', color: '#94a3b8', fontSize: '0.6rem' }} />
                )}
              </Box>
              <Box sx={{ mt: 1, display: "flex", gap: 1, alignItems: "center", minWidth: 0 }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, minWidth: 0, flex: 0 }}>
                  {dadosPerfil.dataNascimento && (
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      🎂 {new Date(dadosPerfil.dataNascimento).toLocaleDateString('pt-BR')} • {idade} anos
                    </Typography>
                  )}
                  {dadosPerfil.dataFalecimento && (
                    <Typography variant="caption" sx={{ color: "#ef4444" }}>
                      🕊️ Falecimento: {new Date(dadosPerfil.dataFalecimento).toLocaleDateString('pt-BR')}
                    </Typography>
                  )}
                  {fichaVinculada?.origem && (
                    <Typography variant="caption" sx={{ color: "#4caf50" }}>🏙️ {fichaVinculada.origem}</Typography>
                  )}
                  {fichaVinculada?.genero && (
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>⚧️ {fichaVinculada.genero}</Typography>
                  )}
                  {fichaVinculada?.gentilico && (
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>🌍 {fichaVinculada.gentilico}</Typography>
                  )}
                  {fichaVinculada?.backgroundTipo && (
                    <Typography variant="caption" sx={{ color: "#ff9800" }}>⚜️ {fichaVinculada.backgroundTipo}</Typography>
                  )}
                </Box>
                {/* 🟢 OCTÓGONO DE AVALIAÇÃO DO MESTRE */}
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <OctogonoAvaliacao
                    valores={avaliacoesMestre}
                    onChange={salvarAvaliacao}
                    corAura={auraCor}
                    isMaster={isMaster}
                    fichaEmail={perfil.fichaEmail}
                  />
                </Box>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor: `${auraCor}22`, mb: 2 }} />

          {/* FICHA RESUMIDA - VISUAL DE FICHA */}
          {fichaVinculada && (
            <Paper elevation={0} sx={{ mb: 2.5, p: 2, borderRadius: 2.5, bgcolor: "#0b1424", border: `1px solid ${auraCor}66`, boxShadow: `inset 0 0 22px ${auraCor}0c` }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5, flexWrap: "wrap" }}>
                <Box>
                  <Typography sx={{ color: auraCor, fontWeight: 900, letterSpacing: 1.1, fontSize: "0.9rem" }}>▰ REGISTRO DE PERSONAGEM</Typography>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>Resumo dos atributos e recursos da ficha vinculada</Typography>
                </Box>
                {fichaVinculada.tipoAura && <Chip size="small" label={`✦ ${fichaVinculada.tipoAura}`} sx={{ color: auraCor, bgcolor: `${auraCor}18`, border: `1px solid ${auraCor}66`, fontWeight: 800 }} />}
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 1, mb: 1.5 }}>
                {[
                  { label: "PONTOS DE VIDA", valor: fichaVinculada.pontosVida ?? 0, icon: "♥", cor: "#fb7185" },
                  { label: "ENERGIA", valor: fichaVinculada.pontosEnergia ?? 0, icon: "ϟ", cor: "#38bdf8" },
                  { label: "ARMADURA", valor: fichaVinculada.armadura ?? 0, icon: "⬡", cor: "#cbd5e1" },
                ].map(item => (
                  <Box key={item.label} sx={{ p: 1.2, borderRadius: 1.5, bgcolor: "#111e32", border: `1px solid ${item.cor}55`, minWidth: 0 }}>
                    <Typography sx={{ color: item.cor, fontSize: "0.62rem", fontWeight: 900, letterSpacing: .7 }}>{item.icon} {item.label}</Typography>
                    <Typography sx={{ color: "#f8fafc", fontSize: "1.35rem", fontWeight: 900, lineHeight: 1.3, fontFamily: "monospace" }}>{item.valor}</Typography>
                  </Box>
                ))}
              </Box>
              {fichaVinculada.atributos && Object.keys(fichaVinculada.atributos).length > 0 && (
                <Box sx={{ mb: 1.5 }}>
                  <Typography sx={{ color: "#cbd5e1", fontSize: "0.7rem", fontWeight: 900, letterSpacing: 1, mb: .8 }}>ATRIBUTOS</Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))", gap: .7 }}>
                    {Object.entries(fichaVinculada.atributos).map(([nome, valor]) => (
                      <Box key={nome} sx={{ px: 1, py: .75, borderRadius: 1, bgcolor: "#17243a", borderLeft: `3px solid ${auraCor}` }}>
                        <Typography sx={{ color: "#94a3b8", fontSize: "0.62rem", textTransform: "uppercase" }}>{nome}</Typography>
                        <Typography sx={{ color: "#fff", fontWeight: 900, fontSize: "1rem" }}>{valor ?? 0}</Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
              {fichaVinculada.pericias && Object.keys(fichaVinculada.pericias).length > 0 && (
                <Box>
                  <Typography sx={{ color: "#cbd5e1", fontSize: "0.7rem", fontWeight: 900, letterSpacing: 1, mb: .8 }}>PERÍCIAS</Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: .7 }}>
                    {Object.entries(fichaVinculada.pericias).filter(([_, valor]) => Number(valor) > 0).map(([nome, valor]) => (
                      <Box key={nome} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 1, py: .7, borderRadius: 1, bgcolor: "#101c2e", border: "1px solid #334155" }}>
                        <Typography sx={{ color: "#cbd5e1", fontSize: "0.72rem" }}>{nome}</Typography>
                        <Chip size="small" label={valor} sx={{ height: 21, minWidth: 28, color: "#7dd3fc", bgcolor: "#0c4a6e55", fontWeight: 900 }} />
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Paper>
          )}

          {/* PATRIMÔNIO */}
          {fichaVinculada && (
            <Box sx={{ mb: 2, p: 1.5, bgcolor: "#1a1a2e", borderRadius: 1, border: `1px solid ${auraCor}44` }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1, flexWrap: "wrap", gap: 0.5 }}>
                <Typography variant="subtitle2" sx={{ color: "#fbbf24", fontWeight: "bold" }}>
                  💎 Patrimônio
                </Typography>
                <Chip
                  label={`💰 ${totalPatrimonio.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  size="small"
                  sx={{
                    bgcolor: "#fbbf2422",
                    color: "#fbbf24",
                    fontWeight: "bold",
                    fontSize: "0.7rem",
                    border: "1px solid #fbbf2466",
                  }}
                />
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Box sx={{ flex: 1, minWidth: 120, p: 1, bgcolor: "#0f172a", borderRadius: 1, border: "1px solid #fbbf2433" }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", fontSize: "0.65rem" }}>
                    💰 Carteiras
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#fbbf24", fontWeight: "bold", fontFamily: "'Courier New', monospace" }}>
                    {totalCarteiras.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#475569", fontSize: "0.6rem" }}>
                    {(() => {
                      const c = fichaVinculada?.carteiras;
                      if (!c) return "0 carteira(s)";
                      if (Array.isArray(c)) return `${c.length} carteira(s)`;
                      return `${Object.keys(c).length} carteira(s)`;
                    })()}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, minWidth: 120, p: 1, bgcolor: "#0f172a", borderRadius: 1, border: "1px solid #3b82f633" }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", fontSize: "0.65rem" }}>
                    🏠 Bens (Imóveis)
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#3b82f6", fontWeight: "bold", fontFamily: "'Courier New', monospace" }}>
                    {totalImoveis.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#475569", fontSize: "0.6rem" }}>
                    {qtdImoveis} imóvel(is)
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, minWidth: 120, p: 1, bgcolor: "#0f172a", borderRadius: 1, border: "1px solid #22c55e33" }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", fontSize: "0.65rem" }}>
                    📈 Títulos (Ações)
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#22c55e", fontWeight: "bold", fontFamily: "'Courier New', monospace" }}>
                    {totalAcoes.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#475569", fontSize: "0.6rem" }}>
                    {qtdAcoes} ação(ões)
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}

          {/* HABILIDADES DETALHADAS */}
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="subtitle2" sx={{ color: auraCor, fontWeight: 900, letterSpacing: 1, mb: 1 }}>⚡ HABILIDADES DO PERSONAGEM</Typography>
            {(() => {
              const listaHabilidades = (fichaVinculada?.habilidades?.length ? fichaVinculada.habilidades : dadosPerfil.habilidades) || [];
              if (!listaHabilidades.length) return <Typography variant="caption" sx={{ color: "#64748b" }}>Nenhuma habilidade registrada.</Typography>;
              return <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(245px, 1fr))", gap: 1 }}>
                {listaHabilidades.map((habilidade, i) => {
                  const h = typeof habilidade === "string" ? { nome: habilidade } : (habilidade || {});
                  const condicoes = Array.isArray(h.condicoes) ? h.condicoes : [];
                  return (
                    <Paper key={`${h.nome || "habilidade"}-${i}`} elevation={0} sx={{ display: "flex", gap: 1.2, p: 1.2, bgcolor: "#101b2d", border: `1px solid ${auraCor}55`, borderRadius: 2, minWidth: 0 }}>
                      <Avatar src={h.imagem || undefined} variant="rounded" sx={{ width: 62, height: 62, flexShrink: 0, bgcolor: `${auraCor}20`, color: auraCor, border: `1px solid ${auraCor}88` }}>
                        {!h.imagem && <BoltIcon sx={{ fontSize: 32 }} />}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ color: "#f8fafc", fontWeight: 900, lineHeight: 1.2, overflowWrap: "anywhere" }}>{h.nome || `Habilidade ${i + 1}`}</Typography>
                        <Box sx={{ display: "flex", gap: .5, flexWrap: "wrap", mt: .6 }}>
                          {h.dado != null && <Chip size="small" label={`${h.dado}d10`} sx={{ height: 20, bgcolor: `${auraCor}22`, color: auraCor, fontWeight: 800 }} />}
                          {h.tipoDano && <Chip size="small" label={h.tipoDano} sx={{ height: 20, bgcolor: "#7c2d1233", color: "#fdba74" }} />}
                          {h.custoPE != null && <Chip size="small" label={`${h.custoPE} PE`} sx={{ height: 20, bgcolor: "#0c4a6e66", color: "#7dd3fc" }} />}
                        </Box>
                        {h.descricao && <Typography sx={{ mt: .8, color: "#cbd5e1", fontSize: ".75rem", lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{h.descricao}</Typography>}
                        {condicoes.length > 0 && <Box sx={{ mt: .7 }}><Typography sx={{ color: "#fbbf24", fontSize: ".64rem", fontWeight: 900 }}>CONDIÇÕES</Typography>{condicoes.map((cond, ci) => <Typography key={ci} sx={{ color: "#94a3b8", fontSize: ".68rem" }}>• {typeof cond === "string" ? cond : (cond.nome || cond.descricao || `Condição ${ci + 1}`)}</Typography>)}</Box>}
                      </Box>
                    </Paper>
                  );
                })}
              </Box>;
            })()}
          </Box>

          {/* CONQUISTAS RECOLHÍVEIS */}
          {perfil.fichaEmail && (
            <Box sx={{ mb: 2 }}>
              <Button fullWidth onClick={() => setConquistasExpandidas(v => !v)} endIcon={<ExpandMoreIcon sx={{ transform: conquistasExpandidas ? "rotate(180deg)" : "none", transition: "transform .2s" }} />} startIcon={<MilitaryTechIcon />} sx={{ justifyContent: "space-between", color: "#ffd700", bgcolor: "#ffd70012", border: "1px solid #ffd70055", fontWeight: 900, py: 1 }}>
                CONQUISTAS ({Object.keys(conquistasDesbloqueadas).filter(id => conquistasDesbloqueadas[id]).length}/{CONQUISTAS?.length || 0})
              </Button>
              <Collapse in={conquistasExpandidas} timeout="auto" unmountOnExit>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, pt: 1.2 }}>
                  {CONQUISTAS?.length ? CONQUISTAS.map(conquista => {
                    const desbloqueada = !!conquistasDesbloqueadas[conquista.id];
                    const raridade = RARIDADES?.[conquista.raridade] || { cor: "#94a3b8" };
                    return (
                      <Tooltip key={conquista.id} title={`${conquista.nome}: ${conquista.desc}`} arrow>
                        <Paper sx={{ p: 1, bgcolor: desbloqueada ? "#1a1a2e" : "#0a0a0a", border: `1px solid ${desbloqueada ? raridade.cor : "#333"}`, borderRadius: 1.5, display: "flex", alignItems: "center", gap: .7, opacity: desbloqueada ? 1 : .45, minWidth: 125 }}>
                          <Typography sx={{ fontSize: "1.2rem", filter: desbloqueada ? "none" : "grayscale(100%)" }}>{desbloqueada ? conquista.icone : "🔒"}</Typography>
                          <Typography variant="caption" sx={{ color: desbloqueada ? "#fff" : "#777", fontSize: ".65rem", fontWeight: 800 }}>{conquista.nome}</Typography>
                        </Paper>
                      </Tooltip>
                    );
                  }) : <Typography variant="caption" sx={{ color: "#64748b" }}>Nenhuma conquista disponível.</Typography>}
                </Box>
              </Collapse>
            </Box>
          )}
          {/* DESCRIÇÃO */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ color: "#00e0ff", fontWeight: "bold" }}>📝 Descrição</Typography>
              {isMaster && !editandoCampo && (
                <IconButton size="small" onClick={() => { setEditandoCampo("descricao"); setEditandoTexto(dadosPerfil.descricao || dadosPerfil.biografiaWiki || ""); }}>
                  <EditIcon sx={{ fontSize: 14, color: "#00e0ff" }} />
                </IconButton>
              )}
            </Box>
            {editandoCampo ? (
              <Box>
                <Box sx={{ display: "flex", gap: 0.5, mb: 1 }}>
                  <Button size="small" component="label" sx={{ color: '#94a3b8', fontSize: '0.6rem', minWidth: 'auto' }}>
                    <ImageIcon sx={{ fontSize: 14 }} /> Inserir Imagem
                    <input type="file" accept="image/*" hidden onChange={handleUploadImagem} />
                  </Button>
                  <Button size="small" variant="contained" onClick={salvarCampo} disabled={salvando} startIcon={<SaveIcon sx={{ fontSize: 14 }} />} sx={{ bgcolor: "#4caf50", fontSize: "0.6rem" }}>Salvar</Button>
                  <Button size="small" onClick={() => setEditandoCampo(null)} sx={{ color: "#94a3b8", fontSize: "0.6rem" }}>Cancelar</Button>
                </Box>
                <TextField
                  ref={textAreaRef}
                  fullWidth multiline minRows={8} maxRows={20}
                  value={editandoTexto}
                  onChange={(e) => setEditandoTexto(e.target.value)}
                  placeholder="Escreva aqui... (Markdown suportado)"
                  sx={{ '& .MuiOutlinedInput-root': { color: '#fff', fontSize: '0.8rem', '& fieldset': { borderColor: '#00e0ff44' } } }}
                />
              </Box>
            ) : (
              <Box className="markdown-content" sx={{ color: "#e2e8f0", fontSize: "0.8rem", lineHeight: 1.6, maxHeight: 350, overflowY: "auto", "& img": { maxWidth: "100%", borderRadius: 2, cursor: "pointer" }, "&::-webkit-scrollbar": { width: "4px" }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,224,255,0.2)", borderRadius: "10px" } }}
                onClick={(e) => { if (e.target.tagName === "IMG") { setLightboxImage(e.target.src); setZoom(1); } }}>
                {dadosPerfil.descricao || dadosPerfil.biografiaWiki ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{dadosPerfil.descricao || dadosPerfil.biografiaWiki}</ReactMarkdown>
                ) : (
                  <Typography variant="body2" sx={{ color: "#64748b", fontStyle: "italic", fontSize: "0.75rem" }}>
                    {isMaster ? "Clique no lápis para editar..." : "Nenhuma informação"}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        </Box>
      )}

      {/* ALÇA DE REDIMENSIONAMENTO */}
      {!minimizado && (
        <Box sx={{ position: "absolute", bottom: 0, right: 0, width: 16, height: 16, cursor: "nwse-resize", zIndex: 10 }}
          onMouseDown={(e) => {
            e.preventDefault(); e.stopPropagation();
            setRedimensionando(true);
            resizeStartRef.current = { x: e.clientX, y: e.clientY, width: tamanho.width, height: tamanho.height };
          }} />
      )}

      {/* MODAL EDITAR PERFIL */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: "#0f172a", color: "#fff", border: "1px solid #1e293b", zIndex: 99999 } }}>
        <DialogTitle>Editar Informações</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField label="Nome" fullWidth value={novoPerfil.nome} onChange={e => setNovoPerfil(p => ({ ...p, nome: e.target.value }))}
              InputProps={{ style: { color: '#fff' } }} InputLabelProps={{ style: { color: '#94a3b8' } }} />
            <TextField label="Alcunha / Título (opcional)" placeholder="Ex.: O Lobo de Ferro" fullWidth value={novoPerfil.alcunha || ""} onChange={e => setNovoPerfil(p => ({ ...p, alcunha: e.target.value }))}
              InputProps={{ style: { color: '#f0c674', fontFamily: 'Georgia, serif', fontStyle: 'italic' } }} InputLabelProps={{ style: { color: '#f0c674' } }} />
            
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Tipo de Perfil</InputLabel>
              <Select value={novoPerfil.tipo} label="Tipo de Perfil" onChange={e => setNovoPerfil(p => ({ ...p, tipo: e.target.value }))}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                {TIPOS_PERFIL.map(t => (
                  <MenuItem key={t.valor} value={t.valor} sx={{ color: t.cor }}>{t.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* 🟢 LINKAR FICHA */}
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Vincular Ficha</InputLabel>
              <Select value={novoPerfil.fichaEmail || ""} label="Vincular Ficha"
                onChange={e => {
                  const email = e.target.value;
                  const ficha = todasFichas?.[email];
                  setNovoPerfil(p => ({ 
                    ...p, 
                    fichaEmail: email,
                    nome: p.nome || ficha?.nome || "",
                    foto: p.foto || ficha?.imagemPersonagem || "",
                    tipo: ficha?.tipoFicha === "PM" ? "pm" : "pj"
                  }));
                }}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                <MenuItem value="">Nenhuma</MenuItem>
                <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #4caf50' }}>
                  <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 'bold' }}>── PERSONAGENS DO JOGADOR ──</Typography>
                </MenuItem>
                {Object.entries(todasFichas || {}).filter(([_, f]) => (f.tipoFicha || "PJ") === "PJ").map(([email, f]) => (
                  <MenuItem key={email} value={email} sx={{ pl: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: CORES_AURA[f.tipoAura] || '#4caf50' }} />
                      <Typography sx={{ fontSize: '0.8rem' }}>{f.nome || email}</Typography>
                    </Box>
                  </MenuItem>
                ))}
                {Object.entries(todasFichas || {}).some(([_, f]) => f.tipoFicha === "PM") && (
                  <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #ff9800' }}>
                    <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 'bold' }}>── PERSONAGENS DO MESTRE ──</Typography>
                  </MenuItem>
                )}
                {Object.entries(todasFichas || {}).filter(([_, f]) => f.tipoFicha === "PM").map(([email, f]) => (
                  <MenuItem key={email} value={email} sx={{ pl: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: CORES_AURA[f.tipoAura] || '#ff9800' }} />
                      <Typography sx={{ fontSize: '0.8rem' }}>{f.nome || email}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Status</InputLabel>
              <Select value={novoPerfil.status || "vivo"} label="Status" onChange={e => setNovoPerfil(p => ({ ...p, status: e.target.value }))}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                <MenuItem value="vivo">❤️ Vivo</MenuItem>
                <MenuItem value="morto">💀 Morto</MenuItem>
              </Select>
            </FormControl>

            <TextField label="Data de Nascimento" type="date" fullWidth value={novoPerfil.dataNascimento || ""} 
              onChange={e => setNovoPerfil(p => ({ ...p, dataNascimento: e.target.value }))}
              InputProps={{ style: { color: '#fff' } }} InputLabelProps={{ style: { color: '#94a3b8', shrink: true } }} />

            {(novoPerfil.status === "morto") && (
              <TextField label="Data de Falecimento" type="date" fullWidth value={novoPerfil.dataFalecimento || ""} 
                onChange={e => setNovoPerfil(p => ({ ...p, dataFalecimento: e.target.value }))}
                InputProps={{ style: { color: '#ef4444' } }} InputLabelProps={{ style: { color: '#ef4444', shrink: true } }} />
            )}

            {/* Foto */}
            <Box>
              <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5 }}>Foto do Perfil (upload sobrepõe ficha)</Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {novoPerfil.foto ? (
                  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                    <img src={novoPerfil.foto} alt="" style={{ width: 80, height: 80, borderRadius: 8, objectFit: 'cover' }} />
                    <IconButton size="small" onClick={() => setNovoPerfil(p => ({ ...p, foto: "" }))}
                      sx={{ position: 'absolute', top: -8, right: -8, bgcolor: '#ef4444', width: 20, height: 20 }}>
                      <CloseIcon sx={{ fontSize: 12, color: '#fff' }} />
                    </IconButton>
                  </Box>
                ) : (
                  <Box sx={{ width: 80, height: 80, borderRadius: 2, bgcolor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: '2rem', opacity: 0.5 }}>👤</Typography>
                  </Box>
                )}
                <Button variant="outlined" component="label" size="small" startIcon={<ImageIcon />} sx={{ color: '#94a3b8', borderColor: '#555' }}>
                  Upload
                  <input type="file" accept="image/*" hidden onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("image", file);
                    try {
                      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
                      const data = await res.json();
                      if (data?.success) {
                        setNovoPerfil(p => ({ ...p, foto: data.data.url }));
                      }
                    } catch (err) { alert("Erro ao enviar imagem"); }
                  }} />
                </Button>
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
          <Button variant="contained" onClick={async () => {
            await setDoc(doc(db, "perfis", dadosPerfil.id), novoPerfil, { merge: true });
            setDadosPerfil(prev => ({ ...prev, ...novoPerfil }));
            setModalOpen(false);
          }} sx={{ bgcolor: '#4caf50' }}>Salvar</Button>
        </DialogActions>
      </Dialog>

      {/* GALERIA DE CARTAS DO PERSONAGEM */}
      <Dialog open={galeriaOpen} onClose={() => setGaleriaOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { bgcolor: "#07111f", color: "#fff", border: `1px solid ${auraCor}88`, backgroundImage: "radial-gradient(circle at 50% 15%, rgba(14,165,233,.15), transparent 55%)", overflow: "hidden" } }}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ffffff18" }}>
          <Box><Typography sx={{ fontWeight: 900, letterSpacing: 1 }}>GALERIA DE {dadosPerfil.nome?.toUpperCase()}</Typography><Typography variant="caption" sx={{ color: "#94a3b8" }}>{imagensPerfil.length} carta(s) • use as setas do teclado</Typography></Box>
          <IconButton onClick={() => setGaleriaOpen(false)} sx={{ color: "#fff" }}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ minHeight: 490, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 3 }}>
          {imagensPerfil.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 8 }}><CollectionsIcon sx={{ fontSize: 58, color: "#64748b" }} /><Typography sx={{ color: "#94a3b8", mt: 1 }}>Nenhuma imagem adicionada à galeria.</Typography></Box>
          ) : (
            <>
              <Box sx={{ position: "relative", width: "100%", height: 390, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "pan-y", userSelect: "none" }}
                onMouseDown={e => { dragGaleriaRef.current = e.clientX; }}
                onMouseUp={e => { if (dragGaleriaRef.current === null) return; const delta = e.clientX - dragGaleriaRef.current; if (Math.abs(delta) > 45) navegarGaleria(delta < 0 ? 1 : -1); dragGaleriaRef.current = null; }}
                onMouseLeave={() => { dragGaleriaRef.current = null; }}
                onTouchStart={e => { dragGaleriaRef.current = e.touches[0].clientX; }}
                onTouchEnd={e => { if (dragGaleriaRef.current === null) return; const delta = e.changedTouches[0].clientX - dragGaleriaRef.current; if (Math.abs(delta) > 35) navegarGaleria(delta < 0 ? 1 : -1); dragGaleriaRef.current = null; }}>
                {imagensPerfil.length > 1 && <IconButton onClick={() => navegarGaleria(-1)} sx={{ position: "absolute", left: { xs: 0, md: 24 }, zIndex: 5, bgcolor: "#0f172acc", color: "#fff", border: "1px solid #38bdf866", "&:hover": { bgcolor: "#164e63" } }}><ChevronLeftIcon /></IconButton>}
                {[-1, 0, 1].map((offset) => {
                  if (imagensPerfil.length < 2 && offset !== 0) return null;
                  if (imagensPerfil.length === 2 && offset === 1) return null;
                  const idx = (galeriaIndex + offset + imagensPerfil.length) % imagensPerfil.length;
                  const carta = imagensPerfil[idx];
                  const ativa = offset === 0;
                  return <Box key={`${carta.id || idx}-${offset}`} onClick={() => { if (ativa) { setLightboxImage(carta.url); setZoom(1); } else navegarGaleria(offset); }} sx={{ position: "absolute", width: { xs: "62%", sm: 250 }, height: 350, left: "50%", top: "50%", transform: `translate(calc(-50% + ${offset * (window.innerWidth < 600 ? 115 : 190)}px), -50%) scale(${ativa ? 1 : 0.82}) rotate(${offset * (ativa ? 0 : 5)}deg)`, zIndex: ativa ? 3 : 1, opacity: ativa ? 1 : 0.48, filter: ativa ? "none" : "brightness(.55) blur(1px)", transition: "all .35s ease", cursor: ativa ? "zoom-in" : "pointer", borderRadius: 3, overflow: "hidden", border: `1px solid ${ativa ? auraCor : "#64748b"}99`, boxShadow: ativa ? `0 0 28px ${auraCor}44, 0 18px 40px #000a` : "0 10px 25px #0009", bgcolor: "#111827" }}>
                    <img src={carta.url} alt={carta.titulo || dadosPerfil.nome} draggable="false" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    <Box sx={{ position: "absolute", inset: "auto 0 0", p: 1.5, pt: 4, background: "linear-gradient(transparent, rgba(0,0,0,.96))", textAlign: "center" }}>
                      <Typography sx={{ fontFamily: "Georgia, serif", fontWeight: 800, letterSpacing: 0.5, textShadow: "0 2px 8px #000", color: "#fff" }}>{carta.titulo || " "}</Typography>
                    </Box>
                    {ativa && <Box sx={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 0.5 }}>
                      <Tooltip title="Enviar imagem ao chat"><IconButton size="small" onClick={e => { e.stopPropagation(); enviarCartaAoChat(carta); }} sx={{ bgcolor: "#0369a1dd", color: "#fff", "&:hover": { bgcolor: "#0284c7" } }}><SendIcon fontSize="small" /></IconButton></Tooltip>
                      {isMaster && <><Tooltip title="Editar carta"><IconButton size="small" onClick={e => { e.stopPropagation(); abrirEditorCarta(carta, idx); }} sx={{ bgcolor: "#854d0edd", color: "#fff" }}><EditIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="Excluir carta"><IconButton size="small" onClick={e => { e.stopPropagation(); excluirCartaGaleria(idx); }} sx={{ bgcolor: "#991b1bdd", color: "#fff" }}><DeleteIcon fontSize="small" /></IconButton></Tooltip></>}
                    </Box>}
                  </Box>;
                })}
                {imagensPerfil.length > 1 && <IconButton onClick={() => navegarGaleria(1)} sx={{ position: "absolute", right: { xs: 0, md: 24 }, zIndex: 5, bgcolor: "#0f172acc", color: "#fff", border: "1px solid #38bdf866", "&:hover": { bgcolor: "#164e63" } }}><ChevronRightIcon /></IconButton>}
              </Box>
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 0.8, mt: 2, flexWrap: "wrap" }}>
                {imagensPerfil.map((_, idx) => <Box key={idx} onClick={() => setGaleriaIndex(idx)} sx={{ width: idx === galeriaIndex ? 11 : 8, height: idx === galeriaIndex ? 11 : 8, borderRadius: "50%", cursor: "pointer", bgcolor: idx === galeriaIndex ? auraCor : "#64748b", boxShadow: idx === galeriaIndex ? `0 0 10px ${auraCor}` : "none", transition: "all .2s" }} />)}
              </Box>
            </>
          )}
          {isMaster && <Button onClick={() => abrirEditorCarta()} startIcon={<AddIcon />} variant="outlined" sx={{ mt: 2, color: "#7dd3fc", borderColor: "#0ea5e9" }}>Adicionar imagem à galeria</Button>}
        </DialogContent>
      </Dialog>

      <Dialog open={!!cartaEditando} onClose={() => setCartaEditando(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { bgcolor: "#0f172a", color: "#fff", border: "1px solid #334155" } }}>
        <DialogTitle>{cartaEditando?.index == null ? "Adicionar carta" : "Editar carta"}</DialogTitle>
        <DialogContent><Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="Título da carta" value={cartaTitulo} onChange={e => setCartaTitulo(e.target.value)} fullWidth InputProps={{ sx: { color: "#fff" } }} InputLabelProps={{ sx: { color: "#94a3b8" } }} />
          {cartaUrl && <img src={cartaUrl} alt="Prévia" style={{ width: "100%", maxHeight: 220, objectFit: "contain", borderRadius: 8 }} />}
          <Button component="label" variant="outlined" startIcon={<ImageIcon />} disabled={salvandoCarta} sx={{ color: "#7dd3fc", borderColor: "#0ea5e9" }}>{salvandoCarta ? "Enviando..." : cartaUrl ? "Trocar imagem" : "Enviar imagem"}<input hidden type="file" accept="image/*" onChange={uploadImagemCarta} /></Button>
          <TextField label="Ou cole o link direto da imagem" value={cartaUrl} onChange={e => setCartaUrl(e.target.value.trim())} fullWidth size="small" placeholder="https://..." InputProps={{ sx: { color: "#fff" } }} InputLabelProps={{ sx: { color: "#94a3b8" } }} />
        </Box></DialogContent>
        <DialogActions><Button onClick={() => setCartaEditando(null)} sx={{ color: "#94a3b8" }}>Cancelar</Button><Button onClick={salvarCartaGaleria} disabled={salvandoCarta || !cartaUrl} variant="contained">Salvar carta</Button></DialogActions>
      </Dialog>

      {/* LIGHTBOX - PORTAL DIRETO NO BODY PARA FICAR ACIMA DO MODAL DA GALERIA */}
      {lightboxImage && createPortal(
        <Box
          onClick={() => setLightboxImage(null)}
          sx={{
            position: "fixed",
            inset: 0,
            width: "100vw",
            height: "100dvh",
            bgcolor: "rgba(0,0,0,0.97)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2147483647,
            overflow: "hidden",
            isolation: "isolate",
          }}
        >
          <Typography sx={{ position: "absolute", top: 18, left: 22, color: "#cbd5e1", fontSize: 12, letterSpacing: 0.5, zIndex: 2, pointerEvents: "none" }}>
            ROLE O SCROLL PARA ZOOM • ARRASTE PARA MOVER
          </Typography>
          <Box onClick={e => e.stopPropagation()} sx={{ position: "absolute", top: 12, right: 16, zIndex: 3, display: "flex", gap: 0.5, bgcolor: "#0f172acc", border: "1px solid #64748b66", borderRadius: 2, p: 0.5 }}>
            <IconButton size="small" onClick={() => setZoom(z => Math.min(5, Number((z + 0.25).toFixed(2))))} sx={{ color: "#fff" }}><AddIcon /></IconButton>
            <Typography sx={{ color: "#fff", alignSelf: "center", minWidth: 42, textAlign: "center", fontSize: 12 }}>{Math.round(zoom * 100)}%</Typography>
            <IconButton size="small" onClick={() => setZoom(z => Math.max(0.5, Number((z - 0.25).toFixed(2))))} sx={{ color: "#fff" }}><RemoveIcon /></IconButton>
            <IconButton size="small" onClick={() => setZoom(1)} sx={{ color: "#fff" }}><RestartAltIcon /></IconButton>
            <IconButton size="small" onClick={() => setLightboxImage(null)} sx={{ color: "#fff" }}><CloseIcon /></IconButton>
          </Box>
          <LightboxImage src={lightboxImage} zoom={zoom} setZoom={setZoom} />
        </Box>,
        document.body
      )}
    </Paper>,
    document.body
  );
}

// ==================== PAINEL PRINCIPAL ====================
function PerfilDetalhado({ isMaster = false, visible = false, onClose = () => {}, currentUserEmail = null, fichasMap = {} }) {
  const [perfis, setPerfis] = useState([]);
  const [fichasDisponiveis, setFichasDisponiveis] = useState([]);
  const [janelasAbertas, setJanelasAbertas] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editandoPerfil, setEditandoPerfil] = useState(null);
  const [novoPerfil, setNovoPerfil] = useState({ nome: "", alcunha: "", tipo: "npc_secundario", foto: "", galeria: [], fichaEmail: "", descricao: "", biografiaWiki: "", dataNascimento: "", dataFalecimento: "", status: "vivo", habilidades: [] });
  const [termoBusca, setTermoBusca] = useState("");
  const [minimizado, setMinimizado] = useState(false);
  const [posicao, setPosicao] = useState({ x: window.innerWidth - 500, y: 80 });
  const [tamanho, setTamanho] = useState({ width: 420, height: 600 });
    const dragStartRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [arrastando, setArrastando] = useState(false);
  const [redimensionando, setRedimensionando] = useState(false);

    const [xpMap, setXpMap] = useState({});
  const [jogadorPorFicha, setJogadorPorFicha] = useState({});

  // 🟢 CARREGAR XP MAP EM TEMPO REAL
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "game", "hud"), (snap) => {
      if (snap.exists()) {
        setXpMap(snap.data().xpMap || {});
      } else {
        setXpMap({});
      }
    });
    return () => unsub();
  }, []);

  // 🟢 CARREGAR MAPEAMENTO FICHA -> JOGADOR
  useEffect(() => {
    const carregar = async () => {
      try {
        const ref = doc(db, "app_info", "jogadorPorFicha");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setJogadorPorFicha(snap.data().map || {});
        }
      } catch {}
    };
    carregar();
  }, []);
    // 🟢 FUNÇÃO PARA CALCULAR RANKING
  const getRanking = () => {
    const ranking = [];
    Object.keys(xpMap).forEach(email => {
      const xpData = xpMap[email];
      const level = xpData?.level || 1;
      const xp = xpData?.xp || 0;
      
      // 🔴 EXCLUI APENAS O EMAIL DO MESTRE (a conta pessoal dele)
      if (email === "mestre@reqviemrpg.com") return; // Pula a conta do mestre
      
      ranking.push({ email, level, xp });
    });
    // Ordenar: primeiro por nível (desc), depois por XP (desc)
    ranking.sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      return b.xp - a.xp;
    });
    // Atribuir posição
    return ranking.map((r, index) => ({ ...r, posicao: index + 1 }));
  };

   const ranking = useMemo(() => getRanking(), [xpMap, fichasMap]);

  // 🟢 FUNÇÃO PARA PEGAR POSIÇÃO DE UM EMAIL
  const getPosicao = (email) => {
    const encontrado = ranking.find(r => r.email === email);
    return encontrado ? encontrado.posicao : null;
  };

  // 🟢 FUNÇÃO PARA PEGAR NÍVEL E XP DE UM EMAIL
  const getNivelInfo = (email) => {
    const data = xpMap[email];
    return { level: data?.level || 1, xp: data?.xp || 0 };
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "perfis"), (snap) => {
      const arr = [];
      snap.forEach((docSnap) => arr.push({ id: docSnap.id, ...docSnap.data() }));
      setPerfis(arr);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const arr = [];
    if (fichasMap) {
      Object.entries(fichasMap).forEach(([email, data]) => {
        arr.push({ email, nome: data.nome || email, imagemPersonagem: data.imagemPersonagem || "", tipoFicha: data.tipoFicha || "PJ", tipoAura: data.tipoAura, origem: data.origem, gentilico: data.gentilico, backgroundTipo: data.backgroundTipo, genero: data.genero, atributos: data.atributos, pericias: data.pericias, pontosVida: data.pontosVida, pontosEnergia: data.pontosEnergia, armadura: data.armadura, habilidades: data.habilidades });
      });
    }
    setFichasDisponiveis(arr);
  }, [fichasMap]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (arrastando) setPosicao({ x: e.clientX - dragStartRef.current.x, y: e.clientY - dragStartRef.current.y });
      if (redimensionando) {
        const newWidth = Math.max(350, resizeStartRef.current.width + (e.clientX - resizeStartRef.current.x));
        const newHeight = Math.max(400, resizeStartRef.current.height + (e.clientY - resizeStartRef.current.y));
        setTamanho({ width: newWidth, height: newHeight });
      }
    };
    const handleMouseUp = () => { setArrastando(false); setRedimensionando(false); };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => { window.removeEventListener("mousemove", handleMouseMove); window.removeEventListener("mouseup", handleMouseUp); };
  }, [arrastando, redimensionando]);

  const salvarPerfil = async () => {
    if (!novoPerfil.nome.trim()) return alert("Nome é obrigatório!");
    try {
      const payload = { ...novoPerfil };
      if (editandoPerfil?.id) {
        await setDoc(doc(db, "perfis", editandoPerfil.id), payload, { merge: true });
      } else {
        await setDoc(doc(db, "perfis", Date.now().toString()), payload);
      }
      setModalOpen(false);
      setEditandoPerfil(null);
      setNovoPerfil({ nome: "", alcunha: "", tipo: "npc_secundario", foto: "", galeria: [], fichaEmail: "", descricao: "", biografiaWiki: "", dataNascimento: "", dataFalecimento: "", status: "vivo", habilidades: [] });
    } catch (err) { alert("Erro ao salvar perfil."); }
  };

  const deletarPerfil = async (id) => {
    if (!window.confirm("Deletar este perfil?")) return;
    await deleteDoc(doc(db, "perfis", id));
    const novasJanelas = { ...janelasAbertas };
    delete novasJanelas[id];
    setJanelasAbertas(novasJanelas);
  };

  const abrirPerfil = (p) => {
    setJanelasAbertas(prev => ({ ...prev, [p.id]: p }));
  };

  const fecharPerfil = (id) => {
    const novasJanelas = { ...janelasAbertas };
    delete novasJanelas[id];
    setJanelasAbertas(novasJanelas);
  };

  const perfisFiltrados = termoBusca
    ? perfis.filter(p => p.nome?.toLowerCase().includes(termoBusca.toLowerCase()))
    : perfis;

  // Agrupar por tipo
  const grupos = TIPOS_PERFIL.map(t => ({
    ...t,
    perfis: perfisFiltrados.filter(p => p.tipo === t.valor)
  })).filter(g => g.perfis.length > 0);

  useEffect(() => {
    const handleAbrir = () => {
      window.dispatchEvent(new CustomEvent('togglePerfilDetalhado'));
    };
    window.addEventListener('abrirPerfilDetalhado', handleAbrir);
    return () => window.removeEventListener('abrirPerfilDetalhado', handleAbrir);
  }, []);

  if (!visible) return null;

  return (
    <>
      {Object.entries(janelasAbertas).map(([id, perfil]) => (
        <JanelaPerfil key={id} perfil={perfil} onClose={() => fecharPerfil(id)} isMaster={isMaster} todasFichas={fichasMap} xpMap={xpMap} jogadorPorFicha={jogadorPorFicha} ranking={ranking} fichasMap={fichasMap} />
      ))}

      <Paper
        elevation={10}
        sx={{
          position: "fixed", left: posicao.x, top: posicao.y,
          width: minimizado ? 350 : tamanho.width, height: minimizado ? 48 : tamanho.height,
          bgcolor: "#0f172a", color: "#fff", borderRadius: 2,
          border: "1px solid rgba(0,224,255,0.15)", zIndex: 200,
          display: "flex", flexDirection: "column", overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0,0,0,0.8)", transition: "none",
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: 1, bgcolor: "rgba(0,224,255,0.08)", cursor: "move", minHeight: 40, borderBottom: "1px solid rgba(0,224,255,0.1)" }}
          onMouseDown={(e) => {
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
            e.preventDefault();
            setArrastando(true);
            dragStartRef.current = { x: e.clientX - posicao.x, y: e.clientY - posicao.y };
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PublicIcon sx={{ color: "#00e0ff" }} />
            <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>{minimizado ? "📚 Wikipédia" : "📚 Wikipédia Reqviem"}</Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 0.5 }}>
            {isMaster && (
              <Button size="small" variant="contained" startIcon={<AddIcon />}
                onClick={() => { setEditandoPerfil(null); setNovoPerfil({ nome: "", alcunha: "", tipo: "npc_secundario", foto: "", galeria: [], fichaEmail: "", descricao: "", biografiaWiki: "", dataNascimento: "", dataFalecimento: "", status: "vivo", habilidades: [] }); setModalOpen(true); }}
                sx={{ bgcolor: "#4caf50", fontSize: "0.65rem", mr: 1 }}>Novo</Button>
            )}
            <IconButton size="small" onClick={() => setMinimizado(!minimizado)} sx={{ color: "#fff", p: 0.5 }}>{minimizado ? "□" : "−"}</IconButton>
            <IconButton size="small" onClick={onClose} sx={{ color: "#ef4444", p: 0.5 }}><CloseIcon fontSize="small" /></IconButton>
          </Box>
        </Box>

        {!minimizado && (
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <Box sx={{ p: 1 }}>
              <TextField
                size="small"
                placeholder="🔍 Buscar perfil..."
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
                fullWidth
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#94a3b8', fontSize: 18 }} /></InputAdornment>,
                  style: { color: '#fff', fontSize: '0.8rem' },
                }}
                sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#334155' }, '&:hover fieldset': { borderColor: '#475569' } } }}
              />
            </Box>

            <Box sx={{ flex: 1, overflowY: "auto", px: 1.5, pb: 1, "&::-webkit-scrollbar": { width: "4px" }, "&::-webkit-scrollbar-thumb": { background: "rgba(0,224,255,0.2)", borderRadius: "10px" } }}>
              {grupos.map(grupo => (
                <Box key={grupo.valor} sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ color: grupo.cor, fontWeight: "bold", mb: 1, borderBottom: `1px solid ${grupo.cor}22`, pb: 0.5 }}>
                    {grupo.label} ({grupo.perfis.length})
                  </Typography>
                  <List dense>
                    {grupo.perfis.map(p => {
                      const tipoInfo = getTipoInfo(p.tipo);
                      const ficha = p.fichaEmail ? fichasMap?.[p.fichaEmail] : null;
                      const auraCor = ficha?.tipoAura ? CORES_AURA[ficha.tipoAura] : tipoInfo.cor;
                      const emailFicha = p.fichaEmail;
                      const nivelInfo = emailFicha ? getNivelInfo(emailFicha) : { level: 1, xp: 0 };
                      const posicao = emailFicha ? getPosicao(emailFicha) : null;
                      const jogadorNome = emailFicha ? jogadorPorFicha[emailFicha] : null;
                      return (
                        <ListItem key={p.id} sx={{ borderRadius: 2, mb: 0.3, "&:hover": { bgcolor: `${auraCor}11` }, cursor: "pointer", borderLeft: `3px solid ${auraCor}` }} onClick={() => abrirPerfil(p)}>
                          <ListItemAvatar>
                            <Avatar src={p.foto} sx={{ width: 32, height: 32, border: `1px solid ${p.status === "morto" ? "#ef4444" : auraCor}` }}>{(p.nome || "?")[0]}</Avatar>
                          </ListItemAvatar>
                          <ListItemText 
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                                <Typography sx={{ color: "#fff", fontSize: "0.8rem", fontWeight: 'bold' }}>{p.nome}</Typography>
                                {(p.alcunha || p.titulo) && <Typography sx={{ color: "#f0c674", fontSize: "0.7rem", fontFamily: "Georgia, serif", fontStyle: "italic" }}>「{p.alcunha || p.titulo}」</Typography>}
                                {posicao && (
                                  <Chip 
                                    label={`#${posicao}`} 
                                    size="small" 
                                    sx={{ 
                                      bgcolor: posicao === 1 ? '#FFD700' : posicao === 2 ? '#C0C0C0' : posicao === 3 ? '#CD7F32' : '#1e3a5f',
                                      color: posicao <= 3 ? '#000' : '#fff',
                                      fontSize: '0.55rem', 
                                      height: 16,
                                      fontWeight: 'bold'
                                    }} 
                                  />
                                )}
                                {jogadorNome && (
                                  <Chip label={`👤 ${jogadorNome}`} size="small" sx={{ bgcolor: '#1e3a5f', color: '#94a3b8', fontSize: '0.55rem', height: 16 }} />
                                )}
                              </Box>
                            }
                            secondary={
                              <Typography sx={{ fontSize: '0.65rem', color: p.status === "morto" ? "#ef4444" : "#4caf50" }}>
                                {p.status === "morto" ? "💀 Falecido" : "❤️ Vivo"}
                                {emailFicha && ` • LV ${nivelInfo.level} • ${nivelInfo.xp}/100 XP`}
                              </Typography>
                            }
                            primaryTypographyProps={{ component: 'div' }}
                            secondaryTypographyProps={{ component: 'div' }}
                          />
                          {ficha?.tipoAura && (
                            <Chip label={`✨ ${ficha.tipoAura}`} size="small" sx={{ bgcolor: `${auraCor}22`, color: auraCor, fontSize: "0.55rem", height: 16 }} />
                          )}
                          {isMaster && (
                            <Box>
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); setEditandoPerfil(p); setNovoPerfil({ ...p }); setModalOpen(true); }}><EditIcon sx={{ fontSize: 14, color: "#ff9800" }} /></IconButton>
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); deletarPerfil(p.id); }}><DeleteIcon sx={{ fontSize: 14, color: "#ef4444" }} /></IconButton>
                            </Box>
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Box>
              ))}
              {perfisFiltrados.length === 0 && (
                <Typography sx={{ color: "#64748b", textAlign: "center", py: 4 }}>Nenhum perfil encontrado.</Typography>
              )}
            </Box>
          </Box>
        )}

        {!minimizado && (
          <Box sx={{ position: "absolute", bottom: 0, right: 0, width: 16, height: 16, cursor: "nwse-resize", zIndex: 10 }}
            onMouseDown={(e) => {
              e.preventDefault(); e.stopPropagation();
              setRedimensionando(true);
              resizeStartRef.current = { x: e.clientX, y: e.clientY, width: tamanho.width, height: tamanho.height };
            }} />
        )}
      </Paper>

      {/* MODAL CRIAR/EDITAR */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: "#0f172a", color: "#fff", border: "1px solid #1e293b" } }}>
        <DialogTitle>{editandoPerfil?.id ? "Editar Perfil" : "Novo Perfil"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField label="Nome" fullWidth value={novoPerfil.nome} onChange={e => setNovoPerfil(p => ({ ...p, nome: e.target.value }))}
              InputProps={{ style: { color: '#fff' } }} InputLabelProps={{ style: { color: '#94a3b8' } }} />
            <TextField label="Alcunha / Título (opcional)" placeholder="Ex.: O Lobo de Ferro" fullWidth value={novoPerfil.alcunha || ""} onChange={e => setNovoPerfil(p => ({ ...p, alcunha: e.target.value }))}
              InputProps={{ style: { color: '#f0c674', fontFamily: 'Georgia, serif', fontStyle: 'italic' } }} InputLabelProps={{ style: { color: '#f0c674' } }} />
            
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Tipo de Perfil</InputLabel>
              <Select value={novoPerfil.tipo} label="Tipo de Perfil" onChange={e => setNovoPerfil(p => ({ ...p, tipo: e.target.value }))}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                {TIPOS_PERFIL.map(t => (
                  <MenuItem key={t.valor} value={t.valor} sx={{ color: t.cor }}>{t.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Vincular Ficha</InputLabel>
              <Select value={novoPerfil.fichaEmail || ""} label="Vincular Ficha"
                onChange={e => {
                  const email = e.target.value;
                  const ficha = fichasMap?.[email];
                  setNovoPerfil(p => ({ 
                    ...p, 
                    fichaEmail: email,
                    nome: p.nome || ficha?.nome || "",
                    foto: p.foto || ficha?.imagemPersonagem || "",
                    tipo: ficha?.tipoFicha === "PM" ? "pm" : "pj"
                  }));
                }}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                <MenuItem value="">Nenhuma</MenuItem>
                <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #4caf50' }}>
                  <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 'bold' }}>── PERSONAGENS DO JOGADOR ──</Typography>
                </MenuItem>
                {Object.entries(fichasMap || {}).filter(([_, f]) => (f.tipoFicha || "PJ") === "PJ").map(([email, f]) => (
                  <MenuItem key={email} value={email} sx={{ pl: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: CORES_AURA[f.tipoAura] || '#4caf50' }} />
                      <Typography sx={{ fontSize: '0.8rem' }}>{f.nome || email}</Typography>
                    </Box>
                  </MenuItem>
                ))}
                {Object.entries(fichasMap || {}).some(([_, f]) => f.tipoFicha === "PM") && (
                  <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #ff9800' }}>
                    <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 'bold' }}>── PERSONAGENS DO MESTRE ──</Typography>
                  </MenuItem>
                )}
                {Object.entries(fichasMap || {}).filter(([_, f]) => f.tipoFicha === "PM").map(([email, f]) => (
                  <MenuItem key={email} value={email} sx={{ pl: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: CORES_AURA[f.tipoAura] || '#ff9800' }} />
                      <Typography sx={{ fontSize: '0.8rem' }}>{f.nome || email}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Status</InputLabel>
              <Select value={novoPerfil.status || "vivo"} label="Status" onChange={e => setNovoPerfil(p => ({ ...p, status: e.target.value }))}
                sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}>
                <MenuItem value="vivo">❤️ Vivo</MenuItem>
                <MenuItem value="morto">💀 Morto</MenuItem>
              </Select>
            </FormControl>

            <TextField label="Data de Nascimento" type="date" fullWidth value={novoPerfil.dataNascimento || ""} 
              onChange={e => setNovoPerfil(p => ({ ...p, dataNascimento: e.target.value }))}
              InputProps={{ style: { color: '#fff' } }} InputLabelProps={{ style: { color: '#94a3b8', shrink: true } }} />

            {(novoPerfil.status === "morto") && (
              <TextField label="Data de Falecimento" type="date" fullWidth value={novoPerfil.dataFalecimento || ""} 
                onChange={e => setNovoPerfil(p => ({ ...p, dataFalecimento: e.target.value }))}
                InputProps={{ style: { color: '#ef4444' } }} InputLabelProps={{ style: { color: '#ef4444', shrink: true } }} />
            )}

            <Box>
              <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5 }}>Foto do Perfil</Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {novoPerfil.foto ? (
                  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                    <img src={novoPerfil.foto} alt="" style={{ width: 80, height: 80, borderRadius: 8, objectFit: 'cover' }} />
                    <IconButton size="small" onClick={() => setNovoPerfil(p => ({ ...p, foto: "" }))}
                      sx={{ position: 'absolute', top: -8, right: -8, bgcolor: '#ef4444', width: 20, height: 20 }}>
                      <CloseIcon sx={{ fontSize: 12, color: '#fff' }} />
                    </IconButton>
                  </Box>
                ) : (
                  <Box sx={{ width: 80, height: 80, borderRadius: 2, bgcolor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: '2rem', opacity: 0.5 }}>👤</Typography>
                  </Box>
                )}
                <Button variant="outlined" component="label" size="small" startIcon={<ImageIcon />} sx={{ color: '#94a3b8', borderColor: '#555' }}>
                  Upload
                  <input type="file" accept="image/*" hidden onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("image", file);
                    try {
                      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
                      const data = await res.json();
                      if (data?.success) {
                        setNovoPerfil(p => ({ ...p, foto: data.data.url }));
                      }
                    } catch (err) { alert("Erro ao enviar imagem"); }
                  }} />
                </Button>
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
          <Button variant="contained" onClick={salvarPerfil} sx={{ bgcolor: '#4caf50' }}>Salvar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default React.memo(PerfilDetalhado);