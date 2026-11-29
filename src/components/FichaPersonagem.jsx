  // src/components/FichaPersonagem.jsx
  import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
  import { useGame } from "../context/GameProvider";
  import {
  Box, Button, Grid, Paper, TextField, Typography, Slider, LinearProgress,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, InputAdornment,
  FormControl, InputLabel, Select, MenuItem, Chip, Tabs, Tab,
  Accordion, AccordionSummary, AccordionDetails
} from "@mui/material";
import { Divider } from "@mui/material";
import {
  Checkbox,
  FormControlLabel,
  Tooltip,
  Collapse,
  Switch
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"; // 🟢 IMPORT ADICIONADO AQUI
  import EditIcon from "@mui/icons-material/Edit";
  import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
  import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
  import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
  import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
  import { db } from "../firebaseConfig";
  import { doc, getDoc, setDoc, onSnapshot, updateDoc, collection, getDocs, query, where } from "firebase/firestore";
  import { CircularProgress } from "@mui/material";
  import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// 🟢 CARD DE ITEM EXPANSÍVEL (usado no inventário principal e nos secundários)
function ItemCard({
  item,
  categoria,
  index,
  isMestre,
  expandido,
  onToggle,
  onAtualizarItem,
  onRemoverItem,
  onAbrirImagem,
  onAbrirEditar,
  onMoverItem,
  onMoverCategoria,
  mostrarAcoes = true,
  TIPOS_DANO = [],
  TIPOS_CONSUMIVEL = [],
  TIPOS_INSUMIVEL = [],
  onConsumirItem, // 🟢 NOVO PARÂMETRO
  onUploadImagemItem,
  onAplicarInsumivel,
}) {
  const durabilidadePercent = Math.max(0, Math.min(100, item.durabilidade ?? 100)) / 100;
  const barColor = durabilidadePercent > 0.66 ? '#4caf50' : durabilidadePercent > 0.33 ? '#ff9800' : '#f44336';
  const tipoDanoInfo = TIPOS_DANO.find(t => t.valor === (item.tipoDano || "Nenhum"));
  const consumivelInfo = TIPOS_CONSUMIVEL.find(t => t.valor === (item.consumivel || "Nenhum"));
  const insumivelInfo = TIPOS_INSUMIVEL.find(t => t.valor === (item.insumivel || "Nenhum"));

  const nomeExibido = item.nomeOriginal && item.nomeOriginal !== item.nome
    ? `${item.nome} (${item.nomeOriginal})`
    : (item.nome || "Sem nome");

  const temTipoDano = tipoDanoInfo && item.tipoDano && item.tipoDano !== "Nenhum";
  const temConsumivel = consumivelInfo && item.consumivel && item.consumivel !== "Nenhum";
  const temInsumivel = insumivelInfo && item.insumivel && item.insumivel !== "Nenhum";

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 1,
        bgcolor: '#1a1a2e',
        border: expandido ? '1px solid #00e0ff88' : '1px solid #334155',
        borderRadius: 2,
        overflow: 'hidden',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        boxShadow: expandido ? '0 0 18px rgba(0,224,255,0.15)' : 'none',
        '&:hover .arrows-reorder': { opacity: 1 },
      }}
    >
      {/* ===== HEADER (sempre visível, mesmo tamanho nos dois estados) ===== */}
      <Box
        onClick={onToggle}
        sx={{
          p: 1,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 1.2,
          bgcolor: expandido ? 'rgba(0,224,255,0.05)' : 'transparent',
          transition: 'background-color 0.25s ease',
          '&:hover': { bgcolor: 'rgba(0,224,255,0.08)' },
        }}
      >
        {/* Imagem 48x48 */}
        <Box
          onClick={(e) => {
            if (item.imagem) { e.stopPropagation(); onAbrirImagem(item.imagem); }
          }}
          sx={{
            width: 48, height: 48, minWidth: 48,
            borderRadius: 1.5, overflow: 'hidden',
            bgcolor: '#0f172a', border: '1px solid #334155',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: item.imagem ? 'pointer' : 'default',
            transition: 'transform 0.2s ease, border-color 0.2s ease',
            '&:hover': item.imagem ? { transform: 'scale(1.05)', borderColor: '#00e0ff' } : {},
            position: 'relative' /* 🟢 AQUI ESTAVA O BUG: Faltava isso para segurar o botão */
          }}
        >
          {item.imagem ? (
            <img src={item.imagem} alt={item.nome} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Typography sx={{ fontSize: '1.4rem', opacity: 0.5 }}>📦</Typography>
          )}
          
          {/* 🟢 BOTÃO DE UPLOAD CORRIGIDO (Cantinho da imagem) */}
          <IconButton
            component="label"
            size="small"
            onClick={(e) => e.stopPropagation()}
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              bgcolor: 'rgba(0,0,0,0.7)',
              borderRadius: '4px 0 0 0',
              p: 0.2,
              color: '#fff',
              '&:hover': { bgcolor: 'rgba(0,224,255,0.9)', color: '#000' }
            }}
          >
            <span style={{ fontSize: '0.8rem' }}>📷</span>
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadImagemItem(categoria, index, file);
              }}
            />
          </IconButton>
        </Box>

        {/* Nome + chips */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {nomeExibido}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.4, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip
              label={`📦 x${item.quantidade || 1}`}
              size="small"
              sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#0f172a', color: '#cbd5e1', border: '1px solid #334155', fontWeight: 600 }}
            />
            <Chip
              label={`🎲 ${item.dado || 1}`}
              size="small"
              sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#0f172a', color: '#00e0ff', border: '1px solid #334155', fontWeight: 700 }}
            />
            <Chip
              label={`🔧 ${item.durabilidade ?? 100}%`}
              size="small"
              sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#0f172a', color: barColor, border: '1px solid #334155', fontWeight: 700 }}
            />
            {temTipoDano && (
              <Chip
                label={`🗡️ ${tipoDanoInfo.label}`}
                size="small"
                sx={{ height: 20, fontSize: '0.62rem', bgcolor: `${tipoDanoInfo.cor}18`, color: tipoDanoInfo.cor, border: `1px solid ${tipoDanoInfo.cor}55`, fontWeight: 700 }}
              />
            )}
            {temConsumivel && (
              <Chip
                label={`🧪 ${consumivelInfo.label}`}
                size="small"
                sx={{ height: 20, fontSize: '0.62rem', bgcolor: `${consumivelInfo.cor}18`, color: consumivelInfo.cor, border: `1px solid ${consumivelInfo.cor}55`, fontWeight: 600 }}
              />
            )}
            {temInsumivel && (
              <Chip
                label={`🛢️ ${insumivelInfo.label}`}
                size="small"
                sx={{ height: 20, fontSize: '0.62rem', bgcolor: `${insumivelInfo.cor}18`, color: insumivelInfo.cor, border: `1px solid ${insumivelInfo.cor}55`, fontWeight: 600 }}
              />
            )}
            {item.isComida && (
              <Chip
                label={`🍽️ Comida (+${item.recuperacaoFome || 0}% Fome)`}
                size="small"
                sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#ff980022', color: '#ff9800', border: '1px solid #ff980055', fontWeight: 700 }}
              />
            )}
            {item.isBebida && (
              <Chip
                label={`🥤 Bebida (+${item.recuperacaoSede || 0}% Sede)`}
                size="small"
                sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#3b82f622', color: '#3b82f6', border: '1px solid #3b82f655', fontWeight: 700 }}
              />
            )}
            {item.consumivel && item.consumivel !== "Nenhum" && (
              <Tooltip title={`Restaura ${item.consumivelPercentual || 100}% do máximo de ${item.consumivel}.`} arrow>
                <Chip
                  label={`🧪 Consumível (${item.consumivel}) ${item.consumivelPercentual || 100}%`}
                  size="small"
                  sx={{ height: 20, fontSize: '0.62rem', bgcolor: item.consumivel === "PV" ? '#ef444422' : '#facc1522', color: item.consumivel === "PV" ? '#ef4444' : '#facc15', border: `1px solid ${item.consumivel === "PV" ? '#ef444455' : '#facc1555'}`, fontWeight: 700 }}
                />
              </Tooltip>
            )}
            {item.insumivel && item.insumivel !== "Nenhum" && (
              <Tooltip title="Restaura a durabilidade de outro item (Proporção 2:1)." arrow>
                <Chip
                  label={`🛢️ Reparador: ${item.insumivel}`}
                  size="small"
                  sx={{ height: 20, fontSize: '0.62rem', bgcolor: '#00e0ff22', color: '#00e0ff', border: '1px solid #00e0ff55', fontWeight: 700 }}
                />
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Setas de reordenar (só no hover, só quando recolhido) */}
        {onMoverItem && !expandido && (
          <Box
            className="arrows-reorder"
            onClick={(e) => e.stopPropagation()}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              opacity: 0,
              transition: 'opacity 0.2s ease',
              pointerEvents: 'auto',
              mr: 0.5,
            }}
          >
            <IconButton
              size="small"
              onClick={() => onMoverItem(categoria, index, -1)}
              sx={{
                p: 0.1,
                color: '#00e0ff',
                '&:hover': { bgcolor: 'rgba(0,224,255,0.18)' },
              }}
              title="Mover para cima"
            >
              <KeyboardArrowUpIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => onMoverItem(categoria, index, 1)}
              sx={{
                p: 0.1,
                color: '#00e0ff',
                '&:hover': { bgcolor: 'rgba(0,224,255,0.18)' },
              }}
              title="Mover para baixo"
            >
              <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}

        {/* 🟢 BOTÕES DE AÇÃO RÁPIDA (VISÍVEL NO ITEM RECOLHIDO) */}
        <Box sx={{ display: 'flex', gap: 0.5, mr: 0.5 }} onClick={(e) => e.stopPropagation()}>
          {(item.isComida || item.isBebida) && (
            <Tooltip title="Consumir Comida/Bebida">
              <IconButton
                size="small"
                onClick={() => onConsumirItem(categoria, index, item)}
                sx={{
                  color: '#4caf50', bgcolor: 'rgba(76, 175, 80, 0.1)', border: '1px solid rgba(76, 175, 80, 0.3)',
                  '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.25)', boxShadow: '0 0 12px rgba(76, 175, 80, 0.5)' }
                }}
              >
                🍽️
              </IconButton>
            </Tooltip>
          )}
          {(item.consumivel && item.consumivel !== "Nenhum") && (
            <Tooltip title={`Usar Consumível (${item.consumivel})`}>
              <IconButton
                size="small"
                onClick={() => onConsumirItem(categoria, index, item)}
                sx={{
                  color: item.consumivel === "PV" ? '#ef4444' : '#facc15', 
                  bgcolor: item.consumivel === "PV" ? 'rgba(239, 68, 68, 0.1)' : 'rgba(250, 204, 21, 0.1)', 
                  border: `1px solid ${item.consumivel === "PV" ? 'rgba(239, 68, 68, 0.3)' : 'rgba(250, 204, 21, 0.3)'}`,
                  '&:hover': { 
                    bgcolor: item.consumivel === "PV" ? 'rgba(239, 68, 68, 0.25)' : 'rgba(250, 204, 21, 0.25)', 
                    boxShadow: `0 0 12px ${item.consumivel === "PV" ? 'rgba(239, 68, 68, 0.5)' : 'rgba(250, 204, 21, 0.5)'}` 
                  }
                }}
              >
                🧪
              </IconButton>
            </Tooltip>
          )}
          {(item.insumivel && item.insumivel !== "Nenhum") && (
            <Tooltip title="Aplicar Insumível em outro item">
              <IconButton
                size="small"
                onClick={() => onAplicarInsumivel(categoria, index, item)}
                sx={{
                  color: '#00e0ff', bgcolor: 'rgba(0, 224, 255, 0.1)', border: '1px solid rgba(0, 224, 255, 0.3)',
                  '&:hover': { bgcolor: 'rgba(0, 224, 255, 0.25)', boxShadow: '0 0 12px rgba(0, 224, 255, 0.5)' }
                }}
              >
                🛢️
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Setas de Categoria */}
        {onMoverCategoria && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 1 }} onClick={(e) => e.stopPropagation()}>
            <Tooltip title="Mover para Categoria Anterior">
              <IconButton size="small" onClick={() => onMoverCategoria(categoria, index, -1)} sx={{ p: 0.5, color: '#94a3b8', '&:hover': { color: '#00e0ff', bgcolor: 'rgba(0,224,255,0.1)' } }}>
                <ChevronLeftIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Mover para Próxima Categoria">
              <IconButton size="small" onClick={() => onMoverCategoria(categoria, index, 1)} sx={{ p: 0.5, color: '#94a3b8', '&:hover': { color: '#00e0ff', bgcolor: 'rgba(0,224,255,0.1)' } }}>
                <ChevronRightIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {/* Seta animada */}
        <Typography
          sx={{
            color: expandido ? '#00e0ff' : '#94a3b8',
            fontSize: '1rem',
            transform: expandido ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s ease, color 0.25s ease',
            userSelect: 'none',
          }}
        >
          ▶
        </Typography>
      </Box>

      {/* ===== CORPO (animado com Collapse) ===== */}
      <Collapse in={expandido} timeout={220}>
        <Box sx={{ p: 2, borderTop: '1px solid #334155', bgcolor: 'rgba(15,23,42,0.4)' }}>
          {/* Descrição */}
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
              📝 DESCRIÇÃO
            </Typography>
            <Box
              sx={{
                maxHeight: 100,
                overflowY: 'auto',
                bgcolor: '#0f172a',
                borderRadius: 1,
                p: 1,
                border: '1px solid #1e293b',
                minHeight: 40,
                '&::-webkit-scrollbar': { width: '4px' },
                '&::-webkit-scrollbar-thumb': { background: 'rgba(0,224,255,0.3)', borderRadius: '10px' },
              }}
            >
              <Typography sx={{ color: '#cbd5e1', fontSize: '0.82rem', whiteSpace: 'pre-wrap' }}>
                {item.descricao || (isMestre ? "Sem descrição. Edite para adicionar." : "—")}
              </Typography>
            </Box>
          </Box>

          {/* Durabilidade como barra visual */}
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
              🔧 DURABILIDADE
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ position: 'relative', flex: 1, height: 26, bgcolor: '#0f172a', borderRadius: 2, overflow: 'hidden', border: '1px solid #334155' }}>
                <Box
                  sx={{
                    width: `${durabilidadePercent * 100}%`,
                    height: '100%',
                    bgcolor: barColor,
                    transition: 'width 0.35s ease, background-color 0.35s ease',
                    boxShadow: `0 0 10px ${barColor}66`,
                  }}
                />
                <Typography
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#fff',
                    textShadow: '0 1px 3px rgba(0,0,0,0.9)',
                    pointerEvents: 'none',
                    letterSpacing: 0.5,
                  }}
                >
                  {item.durabilidade ?? 100}%
                </Typography>
              </Box>
              {isMestre && (
                <TextField
                  size="small"
                  type="number"
                  value={item.durabilidade ?? 100}
                  onChange={(e) => onAtualizarItem(categoria, index, "durabilidade", Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                  InputProps={{ inputProps: { min: 0, max: 100 }, sx: { color: barColor, fontSize: '0.8rem', fontWeight: 700 } }}
                  sx={{
                    width: 80,
                    bgcolor: '#0f172a',
                    '& input': { textAlign: 'center' },
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Qtd + Dado compactos */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
                📦 QUANTIDADE
              </Typography>
              <TextField
                fullWidth size="small" type="number"
                value={item.quantidade || 1}
                disabled={!isMestre}
                onChange={(e) => isMestre && onAtualizarItem(categoria, index, "quantidade", Math.max(1, Number(e.target.value) || 1))}
                InputProps={{ inputProps: { min: 1 }, sx: { color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 600 } }}
                sx={{ bgcolor: '#0f172a', '& input': { textAlign: 'center' } }}
              />
            </Grid>
            <Grid item xs={6}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
                🎲 DADO
              </Typography>
              <TextField
                fullWidth size="small" type="number"
                value={item.dado || 1}
                disabled={!isMestre}
                onChange={(e) => isMestre && onAtualizarItem(categoria, index, "dado", Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
                InputProps={{ inputProps: { min: 1, max: 10 }, sx: { color: '#00e0ff', fontSize: '0.85rem', fontWeight: 700 } }}
                sx={{ bgcolor: '#0f172a', '& input': { textAlign: 'center' } }}
              />
            </Grid>
          </Grid>

          {/* 🟢 USOS TOTAIS E SUMIR (MESTRE) */}
          {isMestre && (
            <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2, border: '1px dashed #334155', mb: 2 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={6}>
                  <TextField
                    label="Usos Totais (0 = Infinito)" type="number" fullWidth size="small"
                    value={item.usosTotais || 0}
                    onChange={(e) => onAtualizarItem(categoria, index, "usosTotais", Math.max(0, Number(e.target.value) || 0))}
                    InputProps={{ inputProps: { min: 0 }, sx: { color: '#fff', fontSize: '0.85rem' } }}
                    InputLabelProps={{ sx: { color: '#94a3b8' } }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={item.sumirAoConsumir ?? true}
                        onChange={(e) => onAtualizarItem(categoria, index, "sumirAoConsumir", e.target.checked)}
                        size="small" sx={{ color: '#ef4444', '&.Mui-checked': { color: '#ef4444' } }}
                      />
                    }
                    label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.75rem', fontWeight: 'bold' }}>🗑️ Sumir ao Consumir</Typography>}
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* 🟢 SISTEMA DE COMIDA/BEBIDA (APENAS MESTRE) */}
          {isMestre && (
          <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2, border: '1px dashed #334155', mb: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={item.isComida || false}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onAtualizarItem(categoria, index, "isComida", true);
                        onAtualizarItem(categoria, index, "isBebida", false);
                        onAtualizarItem(categoria, index, "tipoDano", "Nenhum");
                        onAtualizarItem(categoria, index, "consumivel", "Nenhum");
                        onAtualizarItem(categoria, index, "insumivel", "Nenhum");
                      } else {
                        onAtualizarItem(categoria, index, "isComida", false);
                      }
                    }}
                    size="small"
                    sx={{ color: '#4caf50', '&.Mui-checked': { color: '#4caf50' } }}
                  />
                }
                label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.75rem', fontWeight: 'bold' }}>🍽️ É Comida?</Typography>}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={item.isBebida || false}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onAtualizarItem(categoria, index, "isBebida", true);
                        onAtualizarItem(categoria, index, "isComida", false);
                        onAtualizarItem(categoria, index, "tipoDano", "Nenhum");
                        onAtualizarItem(categoria, index, "consumivel", "Nenhum");
                        onAtualizarItem(categoria, index, "insumivel", "Nenhum");
                      } else {
                        onAtualizarItem(categoria, index, "isBebida", false);
                      }
                    }}
                    size="small"
                    sx={{ color: '#3b82f6', '&.Mui-checked': { color: '#3b82f6' } }}
                  />
                }
                label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.75rem', fontWeight: 'bold' }}>🥤 É Bebida?</Typography>}
              />
            </Box>
            {(item.isComida || item.isBebida) && (
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>
                    {item.isComida ? '🍽️ Recupera Fome (%)' : '🥤 Recupera Sede (%)'}
                  </Typography>
                  <TextField
                    fullWidth size="small" type="number"
                    value={item.isComida ? (item.recuperacaoFome || 0) : (item.recuperacaoSede || 0)}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      onAtualizarItem(categoria, index, item.isComida ? "recuperacaoFome" : "recuperacaoSede", val);
                    }}
                    InputProps={{ inputProps: { min: 0, max: 100 }, sx: { color: item.isComida ? '#4caf50' : '#3b82f6', fontSize: '0.85rem', fontWeight: 700 } }}
                    sx={{ bgcolor: '#0f172a', '& input': { textAlign: 'center' } }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>
                    ⏳ Validade (Dias)
                  </Typography>
                  <TextField
                    fullWidth size="small" type="number"
                    value={item.validadeDias || 15}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 15);
                      onAtualizarItem(categoria, index, "validadeDias", val);
                    }}
                    InputProps={{ inputProps: { min: 1 }, sx: { color: '#fff', fontSize: '0.85rem' } }}
                    sx={{ bgcolor: '#0f172a', '& input': { textAlign: 'center' } }}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
          )}

          {/* Tipo Dano / Consumível / Insumível */}
          <Grid container spacing={1.5} sx={{ mb: 1 }}>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
                🗡️ TIPO DE DANO
              </Typography>
              {isMestre ? (
                <FormControl fullWidth size="small" disabled={item.isComida || item.isBebida}>
                  <Select
                    value={item.tipoDano || "Nenhum"}
                    onChange={(e) => onAtualizarItem(categoria, index, "tipoDano", e.target.value)}
                    sx={{ color: tipoDanoInfo?.cor || '#888', bgcolor: '#0f172a', fontSize: '0.75rem' }}
                    MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff', maxHeight: 300 } } }}
                  >
                    {TIPOS_DANO.map(td => (
                      <MenuItem key={td.valor} value={td.valor}>
                        <Box>
                          <Typography sx={{ color: td.cor, fontWeight: 'bold', fontSize: '0.8rem' }}>{td.label}</Typography>
                          <Typography sx={{ color: '#94a3b8', fontSize: '0.6rem' }}>{td.descricao}</Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <Chip
                  label={`${tipoDanoInfo?.valor !== "Nenhum" ? "🗡️ " : ""}${tipoDanoInfo?.label || "Nenhum"}`}
                  sx={{ bgcolor: `${tipoDanoInfo?.cor || "#888"}22`, color: tipoDanoInfo?.cor || '#888', fontWeight: 'bold', fontSize: '0.75rem', height: 28, border: `1px solid ${tipoDanoInfo?.cor || "#888"}55` }}
                />
              )}
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
                🧪 CONSUMÍVEL
              </Typography>
              {isMestre ? (
                <FormControl fullWidth size="small" disabled={item.isComida || item.isBebida}>
                  <Select
                    value={item.consumivel || "Nenhum"}
                    onChange={(e) => onAtualizarItem(categoria, index, "consumivel", e.target.value)}
                    sx={{ color: consumivelInfo?.cor || '#888', bgcolor: '#0f172a', fontSize: '0.75rem' }}
                    MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff', maxHeight: 200 } } }}
                  >
                    {TIPOS_CONSUMIVEL.map(tc => (
                      <MenuItem key={tc.valor} value={tc.valor}>
                        <Typography sx={{ color: tc.cor, fontWeight: 'bold', fontSize: '0.8rem' }}>{tc.label}</Typography>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <Chip
                  label={consumivelInfo?.label || "Nenhum"}
                  sx={{ bgcolor: `${consumivelInfo?.cor || "#888"}22`, color: consumivelInfo?.cor || '#888', fontWeight: 'bold', fontSize: '0.75rem', height: 28, border: `1px solid ${consumivelInfo?.cor || "#888"}55` }}
                />
              )}
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5, letterSpacing: 0.5 }}>
                🛢️ INSUMÍVEL
              </Typography>
              {isMestre ? (
                <FormControl fullWidth size="small" disabled={item.isComida || item.isBebida}>
                  <Select
                    value={item.insumivel || "Nenhum"}
                    onChange={(e) => onAtualizarItem(categoria, index, "insumivel", e.target.value)}
                    sx={{ color: insumivelInfo?.cor || '#888', bgcolor: '#0f172a', fontSize: '0.75rem' }}
                    MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff', maxHeight: 250 } } }}
                  >
                    {TIPOS_INSUMIVEL.map(ti => (
                      <MenuItem key={ti.valor} value={ti.valor}>
                        <Typography sx={{ color: ti.cor, fontWeight: 'bold', fontSize: '0.8rem' }}>{ti.label}</Typography>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <Chip
                  label={insumivelInfo?.label || "Nenhum"}
                  sx={{ bgcolor: `${insumivelInfo?.cor || "#888"}22`, color: insumivelInfo?.cor || '#888', fontWeight: 'bold', fontSize: '0.75rem', height: 28, border: `1px solid ${insumivelInfo?.cor || "#888"}55` }}
                />
              )}
            </Grid>
          </Grid>

          {/* Ações */}
          {mostrarAcoes && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.5 }}>
              {/* Botões de Aplicação */}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                {(item.isComida || item.isBebida) && (
                  <Tooltip title="Recupera Fome ou Sede ao ser consumido." arrow>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      onClick={(e) => { e.stopPropagation(); onConsumirItem(categoria, index, item); }}
                    >
                      🍽️ Consumir
                    </Button>
                  </Tooltip>
                )}
                {(item.consumivel && item.consumivel !== "Nenhum") && (
                  <Tooltip title={`Recupera ${item.consumivelPercentual}% do máximo de ${item.consumivel} ao ser usado.`} arrow>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={(e) => { e.stopPropagation(); onConsumirItem(categoria, index, item); }}
                      sx={{ bgcolor: item.consumivel === "PV" ? '#ef4444' : '#facc15', color: '#000', '&:hover': { bgcolor: item.consumivel === "PV" ? '#dc2626' : '#eab308' } }}
                    >
                      🧪 Usar ({item.consumivel})
                    </Button>
                  </Tooltip>
                )}
                {(item.insumivel && item.insumivel !== "Nenhum") && (
                  <Tooltip title="Abre o menu para escolher um item e restaurar sua durabilidade." arrow>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        if (onAplicarInsumivel) {
                          onAplicarInsumivel(categoria, index, item);
                        }
                      }}
                      sx={{ bgcolor: '#00e0ff', color: '#000', '&:hover': { bgcolor: '#00bcd4' } }}
                    >
                      🛢️ Aplicar Insumível
                    </Button>
                  </Tooltip>
                )}
              </Box>

              {/* Botões de Edição */}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button size="small" variant="outlined" startIcon={<EditIcon />} onClick={() => onAbrirEditar(categoria, index, item)} sx={{ color: '#ff9800', borderColor: '#ff9800' }}>
                  {isMestre ? 'Editar Item' : '✏️ Nome / Descrição'}
                </Button>
                {isMestre && (
                  <Button size="small" variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => { if (window.confirm(`Remover "${item.nome || "item"}"?`)) onRemoverItem(categoria, index); }}>
                    Remover
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Box>
      </Collapse>
    </Paper>
  );
}

// 🟢 CARD DE VEÍCULO / IMÓVEL EXPANSÍVEL
function ItemEspecialCard({
  item,
  tipo,
  isMestre,
  onAtualizar,
  onRemover,
  onUploadImagem,
  onAbrirImagem
}) {
  const [expandido, setExpandido] = useState(false);
  const [novaParteNome, setNovaParteNome] = useState("");
const abrirImagem = (url) => {
  if (!url) return;
  onAbrirImagem?.(url);
};
  const durabilidadePercent = Math.max(0, Math.min(100, item.durabilidade ?? 100)) / 100;
  const barColor = durabilidadePercent > 0.66 ? '#4caf50' : durabilidadePercent > 0.33 ? '#ff9800' : '#f44336';
const economia = item.economia || {
  custo: 0,
  rendimento: 0,
  periodicidade: "mensal",
  descricaoCusto: "",
  descricaoRendimento: "",
  ativo: false
};

const atualizarEconomia = (campo, valor) => {
  onAtualizar("economia", {
    ...economia,
    [campo]: valor
  });
};

const handleUploadImagem = async (e, indexParte = null) => {
  const file = e.target.files?.[0];

  if (!file) return;

  try {
    const url = await onUploadImagem(file);

    if (!url) return;

    if (indexParte !== null) {
      const novasPartes = [...(item.partes || [])];

      novasPartes[indexParte] = {
        ...novasPartes[indexParte],
        imagem: url
      };

      onAtualizar("partes", novasPartes);

    } else {
      onAtualizar("imagemPrincipal", url);
    }

  } catch (erro) {
    console.error("Erro ao atualizar imagem:", erro);
    alert("Erro ao atualizar imagem.");
  } finally {
    e.target.value = "";
  }
};


  const adicionarParte = () => {
    if (!novaParteNome) return;
    const novasPartes = [...(item.partes || []), { nome: novaParteNome, imagem: "" }];
    onAtualizar("partes", novasPartes);
    setNovaParteNome("");
  };

  const removerParte = (index) => {
    const novasPartes = item.partes.filter((_, i) => i !== index);
    onAtualizar("partes", novasPartes);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 1, bgcolor: '#1a1a2e',
        border: expandido ? '1px solid #00e0ff88' : '1px solid #334155',
        borderRadius: 2, overflow: 'hidden',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        boxShadow: expandido ? '0 0 18px rgba(0,224,255,0.15)' : 'none',
      }}
    >
      <Box onClick={() => setExpandido(!expandido)} sx={{ p: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.2, bgcolor: expandido ? 'rgba(0,224,255,0.05)' : 'transparent' }}>
        <Box sx={{ width: 60, height: 60, minWidth: 60, borderRadius: 1.5, overflow: 'hidden', bgcolor: '#0f172a', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
{item.imagemPrincipal ? (
  <img
    src={item.imagemPrincipal}
    alt={item.nome}
    onClick={(e) => {
      e.stopPropagation();
      abrirImagem(item.imagemPrincipal);
    }}
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      cursor: 'zoom-in'
    }}
  />
) : (
            <Typography sx={{ fontSize: '2rem', opacity: 0.5 }}>{tipo === 'veiculo' ? '🚗' : '🏠'}</Typography>
          )}
          <IconButton component="label" size="small" onClick={(e) => e.stopPropagation()} sx={{ position: 'absolute', bottom: 0, right: 0, bgcolor: 'rgba(0,0,0,0.7)', borderRadius: '4px 0 0 0', p: 0.2, color: '#fff', '&:hover': { bgcolor: 'rgba(0,224,255,0.9)', color: '#000' } }}>
            <span style={{ fontSize: '0.8rem' }}>📷</span>
            <input type="file" accept="image/*" hidden onChange={(e) => handleUploadImagem(e)} />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>
            {item.nome || (tipo === 'veiculo' ? "Novo Veículo" : "Novo Imóvel")}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
            <Chip label={`💰 ${item.valor || 0}`} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: '#0f172a', color: '#facc15', border: '1px solid #334155' }} />
            <Chip label={`🔧 ${item.durabilidade ?? 100}%`} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: '#0f172a', color: barColor, border: '1px solid #334155' }} />
            {tipo === 'veiculo' && <Chip label={`⛽ ${item.combustivel ?? 100}%`} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: '#0f172a', color: '#00e0ff', border: '1px solid #334155' }} />}
            {tipo === 'veiculo' && <Chip label={item.categoriaVeiculo || "Futurista"} size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: '#a855f722', color: '#a855f7', border: '1px solid #a855f755' }} />}
          </Box>
        </Box>
        <Typography sx={{ color: expandido ? '#00e0ff' : '#94a3b8', fontSize: '1rem', transform: expandido ? 'rotate(90deg)' : 'rotate(0deg)', transition: '0.25s' }}>▶</Typography>
      </Box>

<Collapse in={expandido} timeout={220}>
  <Box
    sx={{
      p: { xs: 1.5, sm: 2 },
      borderTop: '1px solid #334155',
      background: 'linear-gradient(145deg, #080d1b 0%, #111827 55%, #10152b 100%)'
    }}
  >

    {/* PAINEL VISUAL PRINCIPAL */}
    <Box
      sx={{
        p: 1,
        mb: 2,
        borderRadius: 3,
        background: 'linear-gradient(135deg, #00e0ff55, #a855f755, #00e0ff22)',
        boxShadow: '0 0 22px #00e0ff22, 0 0 30px #a855f722'
      }}
    >
      <Box
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          background: '#080d1b',
          border: '1px solid #00e0ff66'
        }}
      >
        {item.imagemPrincipal ? (
          <Box
            onClick={() => abrirImagem(item.imagemPrincipal)}
            sx={{
              width: '100%',
              height: { xs: 190, sm: 300 },
              cursor: 'zoom-in',
              position: 'relative',
              overflow: 'hidden',
              '&:hover img': {
                transform: 'scale(1.035)'
              },
              '&:hover .zoom-hint': {
                opacity: 1
              }
            }}
          >
            <img
              src={item.imagemPrincipal}
              alt={item.nome || 'Imagem principal'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.4s ease'
              }}
            />

            <Box
              className="zoom-hint"
              sx={{
                position: 'absolute',
                right: 12,
                bottom: 12,
                px: 1.5,
                py: 0.7,
                borderRadius: 2,
                color: '#fff',
                background: '#020617dd',
                border: '1px solid #00e0ff88',
                opacity: { xs: 1, sm: 0.7 },
                transition: 'opacity 0.2s'
              }}
            >
              <Typography sx={{ fontSize: '0.75rem' }}>
                <escape>🔍</escape> Ampliar imagem
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              height: { xs: 150, sm: 220 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b'
            }}
          >
            <Typography>
              {tipo === 'veiculo'
                ? '🚗 Nenhuma imagem principal'
                : '🏠 Nenhuma imagem principal'}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            px: 1.5,
            py: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            background: 'linear-gradient(90deg, #0f172a, #172554)'
          }}
        >
          <Typography
            sx={{
              color: '#00e0ff',
              fontSize: '0.72rem',
              fontWeight: 900,
              letterSpacing: 1
            }}
          >
            {tipo === 'veiculo' ? 'VISÃO DO VEÍCULO' : 'VISÃO DO IMÓVEL'}
          </Typography>

          <Chip
            size="small"
            label={item.situacao || 'proprio'}
            sx={{
              color: '#c4b5fd',
              background: '#a855f722',
              border: '1px solid #a855f766'
            }}
          />
        </Box>
      </Box>
    </Box>

    {/* BARRAS DE ESTADO */}
    <Grid container spacing={1.5} sx={{ mb: 2 }}>

      {/* DURABILIDADE */}
      <Grid size={{ xs: 12, sm: tipo === 'veiculo' ? 6 : 12 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            background: '#0b1224',
            border: '1px solid #a855f755',
            boxShadow: 'inset 0 0 14px #a855f711'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography sx={{ color: '#c4b5fd', fontSize: '0.72rem', fontWeight: 900 }}>
              🔧 DURABILIDADE
            </Typography>

            <Typography sx={{ color: barColor, fontWeight: 900 }}>
              {Math.round(durabilidadePercent * 100)}%
            </Typography>
          </Box>

          <Box
            sx={{
              height: 13,
              borderRadius: 10,
              overflow: 'hidden',
              background: '#020617',
              border: '1px solid #475569'
            }}
          >
            <Box
              sx={{
                width: `${durabilidadePercent * 100}%`,
                height: '100%',
                borderRadius: 10,
                background: `linear-gradient(90deg, ${barColor}99, ${barColor})`,
                boxShadow: `0 0 12px ${barColor}`,
                transition: 'width 0.4s ease'
              }}
            />
          </Box>
        </Box>
      </Grid>

      {/* COMBUSTÍVEL */}
      {tipo === 'veiculo' && (
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              background: '#0b1224',
              border: '1px solid #00e0ff66',
              boxShadow: 'inset 0 0 14px #00e0ff11'
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography sx={{ color: '#00e0ff', fontSize: '0.72rem', fontWeight: 900 }}>
                ⛽ COMBUSTÍVEL
              </Typography>

              <Typography sx={{ color: '#00e0ff', fontWeight: 900 }}>
                {Math.max(0, Math.min(100, Number(item.combustivel ?? 100)))}%
              </Typography>
            </Box>

            <Box
              sx={{
                height: 13,
                borderRadius: 10,
                overflow: 'hidden',
                background: '#020617',
                border: '1px solid #475569'
              }}
            >
              <Box
                sx={{
                  width: `${Math.max(0, Math.min(100, Number(item.combustivel ?? 100)))}%`,
                  height: '100%',
                  borderRadius: 10,
                  background: 'linear-gradient(90deg, #0891b2, #22d3ee)',
                  boxShadow: '0 0 12px #00e0ff',
                  transition: 'width 0.4s ease'
                }}
              />
            </Box>
          </Box>
        </Grid>
      )}
    </Grid>

    <Grid container spacing={2}>
  <Grid size={{ xs: 12, sm: 8 }}>
    <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>NOME</Typography>
    <TextField fullWidth size="small" value={item.nome || ""} onChange={(e) => onAtualizar("nome", e.target.value)} sx={{ bgcolor: '#0f172a', mb: 1.5, input: { color: '#fff' } }} />

    <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>DESCRIÇÃO</Typography>
    <TextField fullWidth multiline rows={3} size="small" value={item.descricao || ""} onChange={(e) => onAtualizar("descricao", e.target.value)} sx={{ bgcolor: '#0f172a', mb: 1.5, textarea: { color: '#cbd5e1' } }} />
  </Grid>

  <Grid size={{ xs: 12, sm: 4 }}>
              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>VALOR (💰)</Typography>
              <TextField fullWidth type="number" size="small" value={item.valor || 0} onChange={(e) => onAtualizar("valor", Number(e.target.value))} sx={{ bgcolor: '#0f172a', mb: 1.5, input: { color: '#facc15' } }} />


              <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>DURABILIDADE (%)</Typography>
              <TextField fullWidth type="number" size="small" value={item.durabilidade ?? 100} onChange={(e) => onAtualizar("durabilidade", Math.min(100, Math.max(0, Number(e.target.value))))} sx={{ bgcolor: '#0f172a', mb: 1.5, input: { color: barColor } }} />
              {tipo === 'veiculo' && (
                <>
                  <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>COMBUSTÍVEL (%)</Typography>
                  <TextField fullWidth type="number" size="small" value={item.combustivel ?? 100} onChange={(e) => onAtualizar("combustivel", Math.min(100, Math.max(0, Number(e.target.value))))} sx={{ bgcolor: '#0f172a', mb: 1.5, input: { color: '#00e0ff' } }} />
                  <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 700, mb: 0.5 }}>CATEGORIA</Typography>
                  <FormControl fullWidth size="small" sx={{ bgcolor: '#0f172a' }}>
                    <Select value={item.categoriaVeiculo || "Futurista"} onChange={(e) => onAtualizar("categoriaVeiculo", e.target.value)} sx={{ color: '#a855f7' }}>
                      <MenuItem value="Futurista">Futurista</MenuItem>
                      <MenuItem value="Mad Max">Mad Max</MenuItem>
                      <MenuItem value="Retrô">Retrô</MenuItem>
                      <MenuItem value="Steampunk">Steampunk</MenuItem>
                    </Select>
                  </FormControl>
                </>
              )}
            </Grid>
</Grid>

<Divider sx={{ my: 2, borderColor: '#334155' }} />

<Box sx={{
  p: 2,
  mb: 2,
  bgcolor: 'rgba(250,204,21,0.05)',
  border: '1px solid rgba(250,204,21,0.3)',
  borderRadius: 2
}}>
  <Typography sx={{ color: '#facc15', fontWeight: 800, mb: 1.5 }}>
    💰 ECONOMIA E POSSE
  </Typography>

  <Grid container spacing={2}>
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 0.5 }}>
        SITUAÇÃO
      </Typography>
      <Select
        fullWidth
        size="small"
        value={item.situacao || "proprio"}
        disabled={!isMestre}
        onChange={(e) => onAtualizar("situacao", e.target.value)}
        sx={{ color: '#fff', bgcolor: '#0f172a' }}
      >
        <MenuItem value="proprio">Próprio</MenuItem>
        <MenuItem value="alugado">Alugado</MenuItem>
        <MenuItem value="emprestado">Emprestado</MenuItem>
      </Select>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 0.5 }}>
        ECONOMIA ATIVA?
      </Typography>
      <Select
        fullWidth
        size="small"
        value={economia.ativo ? "sim" : "nao"}
        disabled={!isMestre}
        onChange={(e) => atualizarEconomia("ativo", e.target.value === "sim")}
        sx={{ color: '#fff', bgcolor: '#0f172a' }}
      >
        <MenuItem value="sim">Sim</MenuItem>
        <MenuItem value="nao">Não</MenuItem>
      </Select>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#ef4444', fontSize: '0.7rem', mb: 0.5 }}>
        CUSTO POR PERÍODO
      </Typography>
      <TextField
        fullWidth
        type="number"
        size="small"
        disabled={!isMestre}
        value={economia.custo ?? 0}
        onChange={(e) => atualizarEconomia("custo", Number(e.target.value))}
        sx={{ bgcolor: '#0f172a', input: { color: '#ef4444' } }}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#4ade80', fontSize: '0.7rem', mb: 0.5 }}>
        RENDIMENTO POR PERÍODO
      </Typography>
      <TextField
        fullWidth
        type="number"
        size="small"
        disabled={!isMestre}
        value={economia.rendimento ?? 0}
        onChange={(e) => atualizarEconomia("rendimento", Number(e.target.value))}
        sx={{ bgcolor: '#0f172a', input: { color: '#4ade80' } }}
      />
    </Grid>

    <Grid size={{ xs: 12 }}>
      <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 0.5 }}>
        PERIODICIDADE
      </Typography>
      <Select
        fullWidth
        size="small"
        value={economia.periodicidade || "mensal"}
        disabled={!isMestre}
        onChange={(e) => atualizarEconomia("periodicidade", e.target.value)}
        sx={{ color: '#fff', bgcolor: '#0f172a' }}
      >
        <MenuItem value="diaria">Diária</MenuItem>
        <MenuItem value="semanal">Semanal</MenuItem>
        <MenuItem value="mensal">Mensal</MenuItem>
        <MenuItem value="anual">Anual</MenuItem>
      </Select>
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 0.5 }}>
        DESCRIÇÃO DO CUSTO
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={2}
        size="small"
        disabled={!isMestre}
        value={economia.descricaoCusto || ""}
        onChange={(e) => atualizarEconomia("descricaoCusto", e.target.value)}
        placeholder="Ex.: manutenção, impostos, contas..."
        sx={{ bgcolor: '#0f172a', textarea: { color: '#fff' } }}
      />
    </Grid>

    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 0.5 }}>
        DESCRIÇÃO DO RENDIMENTO
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={2}
        size="small"
        disabled={!isMestre}
        value={economia.descricaoRendimento || ""}
        onChange={(e) => atualizarEconomia("descricaoRendimento", e.target.value)}
        placeholder="Ex.: aluguel, trabalho, produção..."
        sx={{ bgcolor: '#0f172a', textarea: { color: '#fff' } }}
      />
    </Grid>
  </Grid>

  <Typography sx={{ color: '#64748b', fontSize: '0.7rem', mt: 1 }}>
    Os valores são lançados na carteira Bolso do personagem dono desta ficha.
  </Typography>
</Box>
          
          <Typography sx={{ color: '#00e0ff', fontSize: '0.8rem', fontWeight: 700, mb: 1 }}>
            {tipo === 'veiculo' ? "🔧 PARTES DO VEÍCULO" : "🛋️ CÔMODOS DO IMÓVEL"}
          </Typography>
<Box
  sx={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))',
    gap: 1.5,
    mb: 2
  }}
>
  {(item.partes || []).map((parte, idx) => (
    <Box
      key={idx}
      sx={{
        position: 'relative',
        minWidth: 0,
        p: '2px',
        borderRadius: 2,
        background: 'linear-gradient(135deg, #00e0ff, #a855f7, #00e0ff)',
        boxShadow: '0 0 12px #00e0ff22',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 0 18px #00e0ff66, 0 0 18px #a855f744'
        }
      }}
    >
      <Box
        sx={{
          height: '100%',
          borderRadius: 1.8,
          overflow: 'hidden',
          background: '#080d1b'
        }}
      >
        <Box
          onClick={() => abrirImagem(parte.imagem)}
          sx={{
            height: 105,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#020617',
            cursor: parte.imagem ? 'zoom-in' : 'default',
            overflow: 'hidden'
          }}
        >
          {parte.imagem ? (
            <img
              src={parte.imagem}
              alt={parte.nome || 'Parte'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.3s ease'
              }}
            />
          ) : (
            <Typography sx={{ color: '#64748b', fontSize: '1.8rem' }}>
              🖼️
            </Typography>
          )}
        </Box>

        <Typography
          sx={{
            color: '#cbd5e1',
            fontSize: '0.72rem',
            textAlign: 'center',
            p: 1,
            minHeight: 38,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            borderTop: '1px solid #00e0ff44'
          }}
        >
          {parte.nome}
        </Typography>

        <IconButton
          component="label"
          size="small"
          onClick={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 7,
            right: 7,
            bgcolor: '#020617dd',
            border: '1px solid #00e0ff88',
            color: '#00e0ff',
            p: 0.5,
            '&:hover': {
              bgcolor: '#00e0ff',
              color: '#020617'
            }
          }}
        >
          <span style={{ fontSize: '0.75rem' }}>📷</span>
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleUploadImagem(e, idx)}
          />
        </IconButton>

        <IconButton
          size="small"
          onClick={() => removerParte(idx)}
          sx={{
            position: 'absolute',
            top: 7,
            left: 7,
            bgcolor: '#450a0acc',
            border: '1px solid #ef4444',
            p: 0.4,
            color: '#fff',
            '&:hover': { bgcolor: '#ef4444' }
          }}
        >
          <CloseIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </Box>
    </Box>
  ))}
</Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField size="small" placeholder="Nome da parte/cômodo..." value={novaParteNome} onChange={(e) => setNovaParteNome(e.target.value)} sx={{ flex: 1, bgcolor: '#0f172a', input: { color: '#fff' } }} />
            <Button variant="outlined" onClick={adicionarParte} sx={{ color: '#00e0ff', borderColor: '#00e0ff' }}>Adicionar</Button>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
            <Button size="small" variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => { if (window.confirm(`Remover "${item.nome || 'item'}"?`)) onRemover(); }}>
              Remover {tipo === 'veiculo' ? "Veículo" : "Imóvel"}
            </Button>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
}

export default function FichaPersonagem({ user, fichaId, isMestre }) {
    // 🟢 ESTILOS CSS PARA ANIMAÇÕES
useEffect(() => {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    
    @keyframes glow {
      0%, 100% { box-shadow: 0 0 5px var(--glow-color), 0 0 10px var(--glow-color); }
      50% { box-shadow: 0 0 20px var(--glow-color), 0 0 40px var(--glow-color); }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }

    /* 🟢 NOVO: Animações premium para TODOS os modais */
    @keyframes modalSlideUp {
      from { opacity: 0; transform: translateY(24px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes modalBackdropIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes chipPop {
      0%   { transform: scale(0.85); opacity: 0; }
      60%  { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes fadeInContent {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Suaviza o scroll interno dos modais */
    .MuiDialogContent-root {
      scroll-behavior: smooth;
      animation: fadeInContent 0.4s ease-out;
    }

    /* 🟢 Aplica em TODOS os Dialogs do app */
    .MuiDialog-paper {
      animation: modalSlideUp 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
      will-change: transform, opacity;
    }
    .MuiBackdrop-root {
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      background-color: rgba(0, 0, 0, 0.72) !important;
      animation: modalBackdropIn 0.22s ease-out !important;
    }

    /* 🟢 Scrollbar premium nos Dialogs */
    .MuiDialog-paper ::-webkit-scrollbar { width: 8px; height: 8px; }
    .MuiDialog-paper ::-webkit-scrollbar-track { background: rgba(15,23,42,0.6); border-radius: 4px; }
    .MuiDialog-paper ::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #a855f7 0%, #00e0ff 100%);
      border-radius: 4px;
      border: 1px solid rgba(0,0,0,0.3);
    }
    .MuiDialog-paper ::-webkit-scrollbar-thumb:hover {
      background: linear-gradient(180deg, #c084fc 0%, #22d3ee 100%);
    }

    /* 🟢 Botões com hover suave DENTRO de Dialogs */
    .MuiDialog-paper .MuiButton-root {
      transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease !important;
    }
    .MuiDialog-paper .MuiButton-root:hover {
      transform: translateY(-1px);
    }
    .MuiDialog-paper .MuiButton-contained:hover {
      box-shadow: 0 6px 20px rgba(0,0,0,0.35) !important;
    }

    /* 🟢 Chips com leve hover */
    .MuiDialog-paper .MuiChip-root {
      transition: transform 0.15s ease, box-shadow 0.15s ease !important;
    }
    .MuiDialog-paper .MuiChip-root:hover {
      transform: translateY(-1px);
    }

    /* 🟢 ANIMAÇÕES PARA O BACKGROUND */
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(15px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in-up {
      animation: fadeInUp 0.4s ease-out forwards;
    }
    .animate-slide-in-right {
      animation: slideInRight 0.4s ease-out forwards;
    }
    
    /* 🟢 CARD DE CAPÍTULO */
    .chapter-card {
      transition: all 0.25s ease;
      cursor: pointer;
    }
    .chapter-card:hover {
      transform: translateX(4px);
      border-left-color: #00e0ff !important;
      background-color: rgba(0, 224, 255, 0.05) !important;
    }
    .chapter-card.active {
      border-left-color: #a855f7 !important;
      background-color: rgba(168, 85, 247, 0.1) !important;
      box-shadow: 0 0 15px rgba(168, 85, 247, 0.2);
    }
  `;
  document.head.appendChild(styleSheet);
  
  return () => {
    document.head.removeChild(styleSheet);
  };
}, []);
  const { hud } = useGame();
  const [ficha, setFicha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mostrarBackground, setMostrarBackground] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [modalAtributoNivel6Open, setModalAtributoNivel6Open] = useState(false);
const [atributoParaNivel6, setAtributoParaNivel6] = useState(null);
// 🟢 XP DE ATRIBUTOS E PERÍCIAS
const [atributosXP, setAtributosXP] = useState({});
const [periciasXP, setPericiasXP] = useState({});
// 🟢 XP DE HABILIDADES AURANAS
const [habilidadesXP, setHabilidadesXP] = useState({});
  // Pega o email do dono da ficha (se já carregada) ou do usuário logado
  const donoEmail = ficha?.dono || user?.email;
  // Usa o fichaId como email do jogador (que é como o FloatingHUD faz)
const nivel = hud?.xpMap?.[fichaId]?.level ?? 1;

    const modelo = {
      tipoFicha: "PJ",   // novo campo
      nome: "",
      genero: "",
      idade: "",
      altura: "",
      peso: "",
      movimentacao: "",
      defeitos: "",
      tracos: "",
      pontosVida: 0,
  pontosEnergia: 0,
  armadura: 0,
  fome: 100,
  sede: 100,
      caracteristicas: "",
      imagemPersonagem: "",
      imagens: [],
      imagemPrincipalIndex: 0,
      galeriaConfig: [],
      background: "",
      tipoAura: "",
      tipoAuraConfirmada: false,
      tipoAuraModo: "",


      atributos: {
        forca: 1,
        destreza: 1,
        agilidade: 1,
        constituicao: 1,
        inteligencia: 1,
        vontade: 1,
      },

      pericias: {
        atletismo: 0,
        luta: 0,
        armaBranca: 0,
        armaDistancia: 0,
        furtividade: 0,
        sobrevivencia: 0,
        conhecimento: 0,
        medicina: 0,
        natureza: 0,
        percepcao: 0,
        investigacao: 0,
        labia: 0,
        performance: 0,
        intimidacao: 0,
        aura: 0,
      },

      habilidades: [],
      moedas: 0,
      equipamentos: [],
      vestes: [],
      diversos: [],
      veiculos: [],
      imoveis: [],
            inventariosSecundarios: [],  // 🟢 NOVO
      anotacoes: "",
      dono: user?.email || "",
      carteiras: [{ nome: "Bolso", valor: 0 }], // 🟢 CARTEIRA FIXA OBRIGATÓRIA

      ignorarLimitePeso: false,
      ignorarLimiteHabilidades: false,
      permitirRedistribuirPontos: false,
    };

    const LABELS = {
      titulo: "● FICHA RPG RÉQUIEM ●",
      atributosTitulo: "● ATRIBUTOS ●",
      periciasTitulo: "● PERÍCIAS ●",
      habilidadesTitulo: "● HABILIDADES AURANAS ●",
      itensTitulo: "● ITENS ●",
      anotacoesTitulo: "● ANOTAÇÕES ●",
      backgroundTitulo: "● BACKGROUND ●",
    };

    const TIPOS_AURA = [
    "Titã",
    "Alquimista",
    "Artesão",
    "Fundador",
    "Déspota",
    "Ás",
  ];


const SEASONS = ["Primavera", "Verão", "Outono", "Inverno"];

  const CORES_AURA = {
    "Titã": "#ff3b3b",
    "Alquimista": "#00e0ff",
    "Artesão": "#ffd700",
    "Fundador": "#00ff88",
    "Déspota": "#a855f7",
    "Ás": "#e5e5e5",
  };
    // 🟢 TIPOS DE DANO DISPONÍVEIS
  const TIPOS_DANO = [
    { valor: "Nenhum", label: "Nenhum (sem efeito)", cor: "#888888", descricao: "Sem efeito de dano." },
    { valor: "Ácido", label: "Ácido", cor: "#7fff00", descricao: "Corrói materiais e tecidos. 100% Eficaz contra tudo." },
    { valor: "Contundente", label: "Contundente", cor: "#a0522d", descricao: "Impactos e quedas. 50% Chance de soltar itens empunhados." },
    { valor: "Cortante", label: "Cortante", cor: "#c0c0c0", descricao: "Lâminas e garras. 50% Eficaz contra tecidos." },
    { valor: "Elétrico", label: "Elétrico", cor: "#ffff00", descricao: "Queimaduras e paralisia. 50% Chance de paralisar o local." },
    { valor: "Digital", label: "Digital", cor: "#00ff41", descricao: "Código/vírus digital. 50% Chance de corromper armas e equipamentos do alvo." },
    { valor: "Aurano", label: "Aurano", cor: "#00e0ff", descricao: "Dano puro de Aura. Eficaz contra quase todas as defesas." },
    { valor: "Gélido", label: "Gélido", cor: "#87ceeb", descricao: "Congelamento e lentidão. 20% Chance de causar necrose." },
    { valor: "Térmico", label: "Térmico", cor: "#ff4500", descricao: "Queima e incendeia. 50% Menos cura/regeneração." },
    { valor: "Perfurante", label: "Perfurante", cor: "#daa520", descricao: "Penetra armaduras. 50% Eficaz contra armaduras." },
    { valor: "Psíquico", label: "Psíquico", cor: "#ff69b4", descricao: "Afeta a mente. 50% Chance de perder a Aura no próximo turno." },
    { valor: "Trovejante", label: "Trovejante", cor: "#4169e1", descricao: "Dano sonoro. 50% Chance de desorientar por 1 turno." },
    { valor: "Tóxico", label: "Tóxico", cor: "#8b008b", descricao: "Toxinas e venenos. Perde 5 PV a cada turno." },
  ];
    // 🟢 TIPOS DE CONSUMÍVEL
  const TIPOS_CONSUMIVEL = [
    { valor: "Nenhum", label: "Nenhum", cor: "#888888" },
    { valor: "PV", label: "PV (Vida)", cor: "#ff4d4f" },
    { valor: "PE", label: "PE (Energia)", cor: "#facc15" },
    { valor: "RE", label: "R.E (Remover Efeito)", cor: "#00e0ff" },
  ];
      // 🟢 TIPOS DE INSUMÍVEL (reparam outros itens)
  const TIPOS_INSUMIVEL = [
    { valor: "Nenhum", label: "Nenhum", cor: "#888888" },
    { valor: "Cortante/Perfurante", label: "🪨 Pedra de Amolar (Cortante/Perfurante)", cor: "#c0c0c0", tiposDanoReparados: ["Cortante", "Perfurante"] },
    { valor: "Elétrico", label: "🔋 Bateria (Elétrico)", cor: "#ffff00", tiposDanoReparados: ["Elétrico"] },
    { valor: "Térmico", label: "⛽ Combustível (Térmico)", cor: "#ff4500", tiposDanoReparados: ["Térmico"] },
    { valor: "Vestimenta_Leve", label: "🧵 Remendo (Vestimenta até dado 15)", cor: "#8B4513", categoriaAlvo: "vestes", dadoMaximo: 15 },
    { valor: "Vestimenta_Pesada", label: "🔨 Kit de Forja (Vestimenta dado 16-50)", cor: "#A0522D", categoriaAlvo: "vestes", dadoMinimo: 16, dadoMaximo: 50 },
    { valor: "Todos", label: "🔄 Regenerar Tudo", cor: "#00ff88", regenerarTudo: true },
  ];
  // 🟢 RECEITAS DE CRAFT
const RECEITAS_CRAFT = {
  forca: {
    nome: "Força",
    talento: "Craft de Cibernética",
    cor: "#ef4444",
    icone: "💪",
    receitas: [
      {
        resultado: { nome: "ICM (Interface Cérebro-Máquina)", categoria: "equipamentos", dado: 2, tipoDano: "Nenhum", durabilidade: 100, descricao: "Interface cérebro-máquina para acesso a sistemas." },
        ingredientes: ["Placa de Circuito Simples", "Fio de Cobre", "Sucata de Latão"],
      },
      {
        resultado: { nome: "Rádio de Campanha", categoria: "equipamentos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, descricao: "Rádio de comunicação de curto alcance." },
        ingredientes: ["Cristal de Quartzo", "Fio de Cobre", "Placa de Madeira Leve"],
      },
      {
        resultado: { nome: "Olho de Lente de Aumento", categoria: "equipamentos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, descricao: "Lente de aumento acoplável ao olho." },
        ingredientes: ["Cristal de Quartzo Lapidado", "Sucata de Latão", "Parafuso e Porca"],
      },
      {
        resultado: { nome: "Mão de Ferramentas Integradas", categoria: "equipamentos", dado: 2, tipoDano: "Contundente", durabilidade: 100, descricao: "Prótese com ferramentas multifuncionais." },
        ingredientes: ["Sucata de Latão", "Motor de Corda", "Tubo de Aço Oco"],
      },
      {
        resultado: { nome: "Lâminas Retráteis de Antebraço", categoria: "equipamentos", dado: 3, tipoDano: "Cortante", durabilidade: 100, descricao: "Lâminas retráteis embutidas no antebraço." },
        ingredientes: ["Aço Damasco", "Mola de Aço Temperada", "Tira de Couro Cru"],
      },
      {
        resultado: { nome: "Cão de Guarda de Latão", categoria: "equipamentos", dado: 3, tipoDano: "Contundente", durabilidade: 100, descricao: "Autômato canino de guarda." },
        ingredientes: ["Sucata de Latão", "Motor de Corda", "Núcleo de Pyridium"],
      },
    ],
  },

  destreza: {
    nome: "Destreza",
    talento: "Craft de Equipamentos de Combate",
    cor: "#22c55e",
    icone: "⚔️",
    receitas: [
      {
        resultado: { nome: "Espada Curta de Aço Damasco", categoria: "equipamentos", dado: 3, tipoDano: "Cortante", durabilidade: 100, descricao: "Espada curta de aço damasco." },
        ingredientes: ["Lingote de Ferro", "Carvão", "Tira de Couro Cru"],
      },
      {
        resultado: { nome: "Machado de Batalha", categoria: "equipamentos", dado: 4, tipoDano: "Cortante", durabilidade: 100, descricao: "Machado pesado de combate." },
        ingredientes: ["Lingote de Ferro", "Madeira de Lei", "Rebites de Ferro"],
      },
      {
        resultado: { nome: "Revolver de Esquadria", categoria: "equipamentos", dado: 3, tipoDano: "Perfurante", durabilidade: 100, descricao: "Revólver de esquadria." },
        ingredientes: ["Lingote de Ferro", "Pólvora Fina", "Mola de Aço Temperada"],
      },
      {
        resultado: { nome: "Lança-Arpéu Pneumática", categoria: "equipamentos", dado: 3, tipoDano: "Perfurante", durabilidade: 100, descricao: "Lança-arpéu de pressão." },
        ingredientes: ["Tubo de Aço Oco", "Mola de Aço Temperada", "Ponta de Metal Perfurante"],
      },
      {
        resultado: { nome: "Bastão de Choque", categoria: "equipamentos", dado: 2, tipoDano: "Elétrico", durabilidade: 100, descricao: "Bastão de choque elétrico." },
        ingredientes: ["Tubo de Aço Oco", "Fio de Cobre", "Placa de Circuito Simples"],
      },
      {
        resultado: { nome: "Rifle de Ferrolho de Precisão", categoria: "equipamentos", dado: 4, tipoDano: "Perfurante", durabilidade: 100, descricao: "Rifle de precisão de longo alcance." },
        ingredientes: ["Aço Damasco", "Madeira de Lei", "Mola de Aço Temperada"],
      },
    ],
  },

  agilidade: {
    nome: "Agilidade",
    talento: "Craft das Gambiarras",
    cor: "#3b82f6",
    icone: "🏹",
    receitas: [
      {
        resultado: { nome: "Vara Simples", categoria: "equipamentos", dado: 1, tipoDano: "Contundente", durabilidade: 100, descricao: "Vara de madeira resistente." },
        ingredientes: ["Galho Flexível", "Fibra de Sisal"],
      },
      {
        resultado: { nome: "Faca de Sobrevivência", categoria: "equipamentos", dado: 2, tipoDano: "Cortante", durabilidade: 100, descricao: "Faca de sobrevivência." },
        ingredientes: ["Pedra Lascada", "Galho Flexível", "Fibra de Sisal"],
      },
      {
        resultado: { nome: "Arco Simples", categoria: "equipamentos", dado: 2, tipoDano: "Perfurante", durabilidade: 100, descricao: "Arco simples de madeira." },
        ingredientes: ["Galho Flexível", "Corda"],
      },
      {
        resultado: { nome: "Flecha", categoria: "equipamentos", dado: 1, tipoDano: "Perfurante", durabilidade: 100, descricao: "Flecha de madeira com ponta de pedra." },
        ingredientes: ["Galho Flexível", "Pedra Lascada"],
      },
      {
        resultado: { nome: "Corda", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, descricao: "Corda de fibra de sisal." },
        ingredientes: ["Fibra de Sisal", "Resina Vegetal"],
      },
      {
        resultado: { nome: "Cantil", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, descricao: "Cantil de couro impermeável." },
        ingredientes: ["Couro Curtido", "Pano Impermeável"],
      },
    ],
  },

  constituicao: {
    nome: "Constituição",
    talento: "Craft de Vestes e Armaduras",
    cor: "#f97316",
    icone: "🛡️",
    receitas: [
      {
        resultado: { nome: "Gibão de Couro Reforçado", categoria: "vestes", dado: 10, tipoDano: "Nenhum", durabilidade: 100, descricao: "Gibão de couro reforçado." },
        ingredientes: ["Couro Curtido", "Linho Bruto", "Tiras de Alça"],
      },
      {
        resultado: { nome: "Colete de Seda Balística", categoria: "vestes", dado: 15, tipoDano: "Nenhum", durabilidade: 100, descricao: "Colete de seda balística." },
        ingredientes: ["Seda", "Algodão", "Linho Bruto"],
      },
      {
        resultado: { nome: "Cota de Malha Rebitada", categoria: "vestes", dado: 20, tipoDano: "Nenhum", durabilidade: 100, descricao: "Cota de malha rebitada." },
        ingredientes: ["Cota de Malha", "Rebites de Ferro"],
      },
      {
        resultado: { nome: "Couraça Peitoral de Aço", categoria: "vestes", dado: 25, tipoDano: "Nenhum", durabilidade: 100, descricao: "Couraça peitoral de aço." },
        ingredientes: ["Placa de Aço Forjada", "Tiras de Couro Cru", "Rebites de Ferro"],
      },
      {
        resultado: { nome: "Armadura de Escamas de Latão", categoria: "vestes", dado: 30, tipoDano: "Nenhum", durabilidade: 100, descricao: "Armadura de escamas de latão." },
        ingredientes: ["Escamas de Latão", "Couro Curtido", "Rebites de Ferro"],
      },
      {
        resultado: { nome: "Armadura de Placas Completa", categoria: "vestes", dado: 40, tipoDano: "Nenhum", durabilidade: 100, descricao: "Armadura de placas completa." },
        ingredientes: ["Placas de Aço Forjadas", "Cota de Malha", "Fio de Mitril"],
      },
    ],
  },

  inteligencia: {
    nome: "Inteligência",
    talento: "Craft de Medicamentos",
    cor: "#e5e5e5",
    icone: "🧪",
    receitas: [
      {
        resultado: { nome: "Kit Médico", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 20, descricao: "Kit de primeiros socorros." },
        ingredientes: ["Algodão", "Álcool Vegetal", "Agulha Hipodérmica"],
      },
      {
        resultado: { nome: "Vicodin", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 30, descricao: "Analgésico forte." },
        ingredientes: ["Erva Analgésica", "Morfina Bruta", "Álcool Vegetal"],
      },
      {
        resultado: { nome: "Emplastro", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 15, descricao: "Emplastro coagulante." },
        ingredientes: ["Erva Coagulante", "Algodão", "Resina Vegetal"],
      },
      {
        resultado: { nome: "Injeção de Pyridium", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 50, descricao: "Injeção de Pyridium." },
        ingredientes: ["Agulha Hipodérmica", "Pyridium"],
      },
      {
        resultado: { nome: "Injeção da Morte", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "RE", consumivelValor: 1, descricao: "Injeção letal." },
        ingredientes: ["Agulha Hipodérmica", "Erva Negra"],
      },
      {
        resultado: { nome: "Injeção da Vida", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 50, descricao: "Injeção de vida." },
        ingredientes: ["Agulha Hipodérmica", "Erva Branca"],
      },
    ],
  },

  vontade: {
    nome: "Vontade",
    talento: "Craft de Alimentos Consumíveis",
    cor: "#facc15",
    icone: "🍲",
    receitas: [
      {
        resultado: { nome: "Ração Humana", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 20, descricao: "Ração nutritiva." },
        ingredientes: ["Carne Seca", "Saco de Farinha", "Caldo de Ossos"],
      },
      {
        resultado: { nome: "Galetinho Primo-Canto", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 25, descricao: "Pão doce com ovos e manteiga." },
        ingredientes: ["Saco de Farinha", "Ovos", "Manteiga"],
      },
      {
        resultado: { nome: "Baguette", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 15, descricao: "Pão francês crocante." },
        ingredientes: ["Saco de Farinha", "Fermento Biológico", "Manteiga"],
      },
      {
        resultado: { nome: "Queijos", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 10, descricao: "Queijo curado." },
        ingredientes: ["Leite", "Coalho", "Sal"],
      },
      {
        resultado: { nome: "Clarete", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 10, descricao: "Vinho suave." },
        ingredientes: ["Uva", "Açúcar Mascavo"],
      },
      {
        resultado: { nome: "Crème Brûlée", categoria: "diversos", dado: 1, tipoDano: "Nenhum", durabilidade: 100, consumivel: "PV", consumivelValor: 30, descricao: "Sobremesa doce." },
        ingredientes: ["Ovos", "Açúcar Mascavo", "Mel"],
      },
    ],
  },
};
    // Mapeamento textual com acentos e espaços bonitos
    const LABEL_MAP = {
      // Campos principais
      nome: "Nome",
      genero: "Gênero",
      idade: "Idade",
      altura: "Altura",
      peso: "Peso",
      movimentacao: "Movimentação",
      defeitos: "Defeitos",
      tracos: "Traços",
      pontosVida: "Pontos de Vida",
      pontosEnergia: "Pontos de Energia",
      armadura: "Armadura",
      caracteristicas: "Talentos",
      imagemPersonagem: "Imagem do Personagem",
      background: "História do Personagem",
      anotacoes: "Anotações",

      // Atributos
      forca: "Força",
      destreza: "Destreza",
      agilidade: "Agilidade",
      constituicao: "Constituição",
      inteligencia: "Inteligência",
      vontade: "Vontade",

      // Perícias
      atletismo: "Atletismo",
      luta: "Luta",
      armaBranca: "Arma Branca",
      armaDistancia: "Arma à Distância",
      furtividade: "Furtividade",
      sobrevivencia: "Sobrevivência",
      conhecimento: "Conhecimento",
      medicina: "Medicina",
      natureza: "Natureza",
      percepcao: "Percepção",
      investigacao: "Investigação",
      labia: "Lábia",
      performance: "Performance",
      intimidacao: "Intimidação",
      aura: "Aura",

      // Itens e outros
      equipamentos: "Equipamentos",
      vestes: "Vestuário",
      diversos: "Diversos",
      moedas: "Moedas",
      cobre: "Cobre",
      prata: "Prata",
      ouro: "Ouro",
    };

    // Lista de defeitos disponíveis
const DEFEITOS_DISPONIVEIS = [
  // Nível 1
  { 
    nome: "Fobia", nivel: 1, pontos: 1, bloqueia: null, 
    variacoes: ["Acrofobia (Altura)", "Claustrofobia (Espaços Fechados)", "Aracnofobia (Aranhas)", "Ofidiofobia (Cobras)", "Hemofobia (Sangue)", "Nictofobia (Escuridão)", "Agorafobia (Multidões)", "Batofobia (Profundezas)", "Hidrofobia (Água)", "Pirofobia (Fogo)", "Tanatofobia (Morte)", "Socialfobia (Julgamento)", "Cinofobia (Cães)", "Astrafobia (Raios)", "Tafofobia (Enterrado Vivo)", "Xenofobia (Desconhecido)", "Belonofobia (Agulhas)", "Nosofobia (Doenças)", "Hipnofobia (Dormir)", "Zoofobia (Animais)"]
  },
  { 
    nome: "Compulsão", nivel: 1, pontos: 1, bloqueia: null,
    variacoes: ["Ritual de Limpeza", "Ritual de Verificação", "Simetria", "Contagem", "Acumulação", "Cleptomania", "Mitomania", "Oniomania (Compras)", "Ludomania (Jogos)", "Piromania (Fogo)", "Tricotilomania (Cabelos)", "Onicofagia (Unhas)", "Dermatilomania (Pele)", "Ecolalia", "Evitamento de Linhas", "Escrupulosidade", "Toque Ritualístico", "Confissão Compulsiva", "Autopunição", "Correção Alheia"]
  },
  { nome: "Cabeça Quente", nivel: 1, pontos: 1, bloqueia: null, variacoes: [] },
  { nome: "Infâmia", nivel: 1, pontos: 1, bloqueia: null, variacoes: [] },
  { nome: "Covardia", nivel: 1, pontos: 1, bloqueia: null, variacoes: [] },
  { nome: "Paranoia", nivel: 1, pontos: 1, bloqueia: null, variacoes: [] },
  
  // Nível 2
  { nome: "Insônia", nivel: 2, pontos: 2, bloqueia: null, variacoes: [] },
  { nome: "Sono Pesado", nivel: 2, pontos: 2, bloqueia: null, variacoes: [] },
  { nome: "Sonambulismo", nivel: 2, pontos: 2, bloqueia: null, variacoes: [] },
  { 
    nome: "Alergia", nivel: 2, pontos: 2, bloqueia: null,
    variacoes: ["Poeira e Ácaros", "Pólen", "Pelos de Animais", "Picadas de Insetos", "Amendoim", "Frutos do Mar", "Leite e Derivados", "Trigo e Glúten", "Ovos", "Medicamentos", "Metais", "Látex e Borracha", "Mofo e Fungos", "Luz do Sol", "Frio Extremo", "Calor Extremo", "Água", "Plantas Silvestres", "Fumaça e Químicos", "Poeira de Minérios"]
  },
  { 
    nome: "Vício", nivel: 2, pontos: 2, bloqueia: null,
    variacoes: ["Álcool", "Tabaco", "Entorpecentes", "Estimulantes", "Açúcar", "Jogos de Azar", "Sexo", "Adrenalina", "Ouro", "Magia", "Sangue", "Vaidade", "Trabalho", "Engenhocas", "Fofoca", "Combate", "Colecionismo", "Aprovação", "Mentir", "Perfumes"]
  },
  { nome: "Sadismo", nivel: 2, pontos: 2, bloqueia: null, variacoes: [] },
  
  // Nível 3
  { nome: "Honesto", nivel: 3, pontos: 3, bloqueia: "labia", variacoes: [] },
  { nome: "Amnésia", nivel: 3, pontos: 3, bloqueia: "conhecimento", variacoes: [] },
  { 
    nome: "7 Pecados Capitais", nivel: 3, pontos: 3, bloqueia: "natureza",
    variacoes: ["Soberba", "Avareza", "Luxúria", "Inveja", "Gula", "Ira", "Preguiça"]
  },
  { 
    nome: "5 Sentidos", nivel: 3, pontos: 3, bloqueia: "investigacao",
    variacoes: ["Cegueira", "Surdez", "Paladar", "Olfato", "Tato Adormecido"]
  },
  { 
    nome: "Enfermo", nivel: 3, pontos: 3, bloqueia: "atletismo",
    variacoes: ["Peste Negra", "Tuberculose", "Malária", "Cólera", "Raiva", "Tétano", "Hanseníase", "Varíola", "Febre Tifoide", "Anemia Falciforme", "Asma", "Epilepsia", "Licantropia", "Porfiria", "Petrificação Lenta", "Podridão da Alma", "Febre do Mana", "Mente Fúngica", "Doença do Sono", "Necrose Aurana"]
  },
  { 
    nome: "Deficiência", nivel: 3, pontos: 3, bloqueia: "intimidacao",
    variacoes: ["Amputação de Braço", "Amputação de Perna", "Paraplegia", "Tetraplegia", "Hemiplegia", "Amputação de Dedos", "Nanismo Severo", "Gigantismo", "Escoliose Severa", "Claudicação Severa", "Fraqueza Muscular", "Apraxia", "Epilepsia", "Tremor Essencial", "Vertigem Crônica", "Gagueira Severa", "Afasia", "Dislexia Severa", "Déficit de Atenção", "Deficiência Intelectual"]
  },
  { 
    nome: "Alucinação", nivel: 3, pontos: 3, bloqueia: "percepcao",
    variacoes: ["Vozes Sussurrando", "Visões de Entidades", "Ilusões Visuais", "Sensação de ser Tocado", "Delírios Persecutórios"]
  },
  { nome: "TDI", nivel: 3, pontos: 3, bloqueia: "performance", variacoes: ["1 Personalidade", "2 Personalidades", "3 Personalidades", "4 Personalidades"] },
];

// 🟢 DICIONÁRIO DE ÍCONES ATUALIZADO (Suporta busca por palavra-chave)
const DEFEITOS_ICONS = {
  "Fobia": { icon: "😨", color: "#ef4444", desc: "Medo irracional e paralisante." },
  "Fobia de Altura": { icon: "🌉", color: "#ef4444", desc: "Acrofobia: Pânico de lugares altos." },
  "Fobia de Sangue": { icon: "🩸", color: "#ef4444", desc: "Hemofobia: Desmaia ao ver sangue." },
  "Fobia de Aranhas": { icon: "🕷️", color: "#ef4444", desc: "Aracnofobia: Terror de aracnídeos." },
  "Fobia de Escuridão": { icon: "🌑", color: "#ef4444", desc: "Nictofobia: Pânico no escuro." },
  
  "Compulsão": { icon: "🔁", color: "#ff9800", desc: "Mania ou ritual obsessivo." },
  "Compulsão de Limpeza": { icon: "🧼", color: "#ff9800", desc: "Lava as mãos obsessivamente." },
  "Compulsão de Simetria": { icon: "📐", color: "#ff9800", desc: "Tudo precisa estar perfeitamente alinhado." },
  "Cleptomania": { icon: "🤏", color: "#ff9800", desc: "Rouba sem precisar." },
  
  "Cabeça Quente": { icon: "🤬", color: "#ef4444", desc: "Pavio curto e reação explosiva." },
  "Infâmia": { icon: "👎", color: "#94a3b8", desc: "Reputação manchada." },
  "Covardia": { icon: "🏃", color: "#facc15", desc: "Foge do perigo a todo custo." },
  "Paranoia": { icon: "👁️", color: "#a855f7", desc: "Desconfia de tudo e todos." },
  
  "Insônia": { icon: "🦉", color: "#a855f7", desc: "Incapaz de dormir." },
  "Sono Pesado": { icon: "🛌", color: "#3b82f6", desc: "Dorme como uma pedra." },
  "Sonambulismo": { icon: "🚶", color: "#94a3b8", desc: "Anda dormindo." },
  
  "Alergia": { icon: "🤧", color: "#22c55e", desc: "Reação alérgica severa." },
  "Alergia a Poeira": { icon: "🌪️", color: "#22c55e", desc: "Espirros incontroláveis em ambientes sujos." },
  "Alergia a Metais": { icon: "⚙️", color: "#22c55e", desc: "Queimaduras ao tocar ferro ou prata." },
  "Alergia a Luz do Sol": { icon: "☀️", color: "#22c55e", desc: "Fotossensibilidade severa." },
  
  "Vício": { icon: "🚬", color: "#facc15", desc: "Dependência física ou psicológica." },
  "Vício em Álcool": { icon: "🍺", color: "#facc15", desc: "Precisa beber todos os dias." },
  "Vício em Tabaco": { icon: "🚬", color: "#facc15", desc: "Fuma descontroladamente." },
  "Vício em Jogos": { icon: "🎲", color: "#facc15", desc: "Apostador compulsivo." },
  "Vício em Magia": { icon: "✨", color: "#facc15", desc: "Viciado em canalizar mana." },
  
  "Sadismo": { icon: "🩸", color: "#ef4444", desc: "Prazer mórbido no sofrimento alheio." },
  "Amnésia": { icon: "❓", color: "#94a3b8", desc: "Esqueceu parte ou todo o passado." },
  
  "Honesto": { icon: "🫡", color: "#00e0ff", desc: "Incapaz de mentir." },
  "7 Pecados Capitais": { icon: "😈", color: "#ef4444", desc: "Personificação de um pecado." },
  "Pecado da Ira": { icon: "🔥", color: "#ef4444", desc: "Fúria cega e incontrolável." },
  "Pecado da Gula": { icon: "🍖", color: "#ef4444", desc: "Consumo desenfreado." },
  
  "5 Sentidos": { icon: "👁️", color: "#00e0ff", desc: "Perda de um dos sentidos." },
  "Cegueira": { icon: "🦯", color: "#00e0ff", desc: "Perda total da visão." },
  "Surdez": { icon: "🤟", color: "#00e0ff", desc: "Perda total da audição." },
  
  "Enfermo": { icon: "🤒", color: "#22c55e", desc: "Doença crônica ou debilitante." },
  "Peste Negra": { icon: "☠️", color: "#22c55e", desc: "Doença letal e necrosante." },
  "Tuberculose": { icon: "🫁", color: "#22c55e", desc: "Tosse com sangue e fadiga extrema." },
  "Raiva": { icon: "🐕", color: "#22c55e", desc: "Doença neurológica transmitida por mordidas." },
  
  "Deficiência": { icon: "🦽", color: "#facc15", desc: "Limitação física severa." },
  "Amputação de Braço": { icon: "🦾", color: "#facc15", desc: "Perda de um membro superior." },
  "Amputação de Perna": { icon: "🦿", color: "#facc15", desc: "Perda de um membro inferior." },
  "Paraplegia": { icon: "🦽", color: "#facc15", desc: "Paralisia da cintura para baixo." },
  "Cegueira Parcial": { icon: "👓", color: "#facc15", desc: "Visão extremamente limitada." },
  
  "Alucinação": { icon: "🌀", color: "#a855f7", desc: "Vê coisas que não existem." },
  "Vozes Sussurrando": { icon: "👂", color: "#a855f7", desc: "Ouve vozes constantes." },
  "Visões de Entidades": { icon: "👻", color: "#a855f7", desc: "Vê monstros e fantasmas." },
  
  "TDI": { icon: "🎭", color: "#e5e5e5", desc: "Transtorno Dissociativo de Identidade." },
};

// Estado para o modal de defeitos
const [modalDefeitosOpen, setModalDefeitosOpen] = useState(false);
// 🟢 TRAVA DO BOTÃO RESTAURAR (só Mestre libera)
const [restauracaoLiberada, setRestauracaoLiberada] = useState(false);
const [defeitosSelecionados, setDefeitosSelecionados] = useState([]);

// Calcular pontos extras de perícia dos defeitos (AGRUPADO POR VARIAÇÕES)
const pontosPericiaExtras = useMemo(() => {
  const grupos = {};
  
  defeitosSelecionados.forEach(d => {
    const baseDefeito = DEFEITOS_DISPONIVEIS.find(def => 
      d === def.nome || d.startsWith(def.nome + " de ") || d.startsWith(def.nome + " em ") || d.startsWith(def.nome + " a ")
    );
    
    if (baseDefeito) {
      if (!grupos[baseDefeito.nome]) {
        grupos[baseDefeito.nome] = {
          basePontos: baseDefeito.pontos,
          count: 0
        };
      }
      grupos[baseDefeito.nome].count += 1;
    }
  });

  let total = 0;
  Object.values(grupos).forEach(g => {
    if (g.count > 0) {
      // Base vale o valor cheio. Cada variação adicional (além da 1ª) vale +0.5
      total += g.basePontos + (0.5 * (g.count - 1));
    }
  });
  
  // Arredonda para baixo para só mostrar pontos cheios (ex: 1.5 vira 1)
  return Math.floor(total);
}, [defeitosSelecionados]);
// 🟢 DICIONÁRIOS DE ÍCONES (Copiados do FloatingHUD + Defeitos)
const TALENTOS_ICONS = {
  "Regeneração": { icon: "💚", color: "#4caf50", desc: "Regenera 5 PV por ação." },
  "Sobrecarga": { icon: "⚡", color: "#facc15", desc: "Regenera 2 PE por ação." },
  "Pós-Choque": { icon: "💥", color: "#ff9800", desc: "Rola dados novamente em caso de crítico." },
  "Demolidor": { icon: "💪", color: "#ef4444", desc: "Ignora 50% da armadura em ataques desarmados." },
  "The Flash": { icon: "🏃‍♂️", color: "#3b82f6", desc: "Movimentação dobrada." },
  "Pé Direito": { icon: "🦶", color: "#22c55e", desc: "Primeira esquiva é perfeita." },
  "Craft de Cibernética": { icon: "⚙️", color: "#ef4444", desc: "Cria tecnologias." },
  "Craft de Equipamentos de Combate": { icon: "🗡️", color: "#22c55e", desc: "Cria armas e explosivos." },
  "Craft das Gambiarras": { icon: "🔧", color: "#3b82f6", desc: "Cria itens diversos." },
  "Craft de Vestes e Armaduras": { icon: "🛡️", color: "#f97316", desc: "Cria vestes e armaduras." },
  "Craft de Medicamentos": { icon: "🧪", color: "#e5e5e5", desc: "Cria remédios." },
  "Mendigo": { icon: "🪙", color: "#facc15", desc: "50% de desconto em lojas." },
  "Mentalista": { icon: "🧠", color: "#a855f7", desc: "Vê detalhes ocultos." },
  "Craft de Alimentos Consumíveis": { icon: "🍲", color: "#facc15", desc: "Cria comidas e bebidas." }
};

const TRACOS_ICONS = {
  "Atleta": { icon: "🏃‍♂️", color: "#22c55e", desc: "Segunda-Chance: Pode rolar novamente a morte." },
  "Lutador": { icon: "🥊", color: "#ef4444", desc: "Brigão: Dois golpes de mãos vazias por turno." },
  "Espadachim": { icon: "⚔️", color: "#c0c0c0", desc: "Espadachim: Dois golpes de lâminas por turno." },
  "Esgrimista": { icon: "⚔️", color: "#c0c0c0", desc: "Espadachim: Dois golpes de lâminas por turno." },
  "Atirador": { icon: "🏹", color: "#22c55e", desc: "Franco-Atirador: Dois golpes à distância por turno." },
  "Sombra": { icon: "🌫️", color: "#3b82f6", desc: "Treva: Não faz som ao se mover." },
  "Sobrevivente": { icon: "🛡️", color: "#7fff00", desc: "Imunidade: Imune a dano Tóxico." },
  "Erudito": { icon: "📚", color: "#e5e5e5", desc: "Sabe-Muito: Capaz de inventar novas tecnologias." },
  "Médico": { icon: "💊", color: "#e5e5e5", desc: "Doutorado: Cirurgias e diagnósticos complexos." },
  "Naturalista": { icon: "🌿", color: "#22c55e", desc: "Heremitra: A natureza está ao seu favor." },
  "Observador": { icon: "👁️", color: "#00e0ff", desc: "Terceiro Olho: Imune a golpes de oportunidade." },
  "Detetive": { icon: "🔍", color: "#e5e5e5", desc: "Detetive: Sempre encontra ao menos uma pista." },
  "Persuasivo": { icon: "🗣️", color: "#e5e5e5", desc: "Larapio: Pessoas sentem necessidade de te agradar." },
  "Artista": { icon: "🎭", color: "#e5e5e5", desc: "Astro: Famoso e reconhecido por seu talento." },
  "Intimidador": { icon: "😠", color: "#facc15", desc: "Presença: Intimida os mais fracos e incomoda os fortes." },
  "Auris": { icon: "✨", color: "#facc15", desc: "Aurano: Soma Aura com outra perícia em uma ação." }
};


// Lista de Talentos disponíveis por atributo
const TALENTOS_POR_ATRIBUTO = {
  forca: [
    { nome: "Craft de Cibernética", custo: 1, descricao: "Pode criar tecnologias para uso comum ou especiais." },
    { nome: "Demolidor", custo: 1, descricao: "Seus golpes de Mãos Vazias (Dano sem utilizar item nem habilidade) ignoram 50% de Armadura." },
  ],
  destreza: [
    { nome: "Craft de Equipamentos de Combate", custo: 1, descricao: "Lâminas, Itens explosivos entre outros." },
    { nome: "Pós-Choque", custo: 1, descricao: "Ao acertar um dado crítico de Dano pode-se rolar mais uma vez os mesmos dados e soma-se ao dano final." },
  ],
  agilidade: [
    { nome: "Craft das Gambiarras", custo: 1, descricao: "Pode craftar itens diversos e comuns do dia a dia." },
    { nome: "The Flash", custo: 1, descricao: "A sua m/t (Movimentação por turno) irá dobrar." },
    { nome: "Pé Direito", custo: 1, descricao: "Sua primeira Esquiva ao entrar em um combate é sempre perfeita." },
  ],
  constituicao: [
    { nome: "Craft de Vestes e Armaduras", custo: 1, descricao: "Pode criar equipamentos corporais de tecido e/ou metal em forja." },
    { nome: "Regeneração", custo: 1, descricao: "Regenera 5/PV por turno de Ação (a menos que esteja abaixo de 5 de PV)." },
  ],
  inteligencia: [
    { nome: "Craft de Medicamentos", custo: 1, descricao: "Pode criar remédios e equipamentos médicos." },
    { nome: "Mendigo", custo: 1, descricao: "Tem automaticamente 50% de desconto em todos os itens de todas as lojas." },
    { nome: "Mentalista", custo: 1, descricao: "Você pode ver detalhes que ninguém percebe, o bater do coração, o olhar, o suor." },
  ],
  vontade: [
    { nome: "Craft de Alimentos Consumíveis", custo: 1, descricao: "Pode criar comidas e itens para recuperar PV e PE." },
    { nome: "Sobrecarga", custo: 1, descricao: "Regenera 2/PE por turno de Ação (a menos que esteja abaixo de 5 de PE)." },
  ],
};

// Estado para o modal de talentos
const [modalTalentosOpen, setModalTalentosOpen] = useState(false);
const [talentosSelecionados, setTalentosSelecionados] = useState([]);
const [calendarioOpen, setCalendarioOpen] = useState(false);
const [nascimentoDia, setNascimentoDia] = useState(1);
const [nascimentoEstacao, setNascimentoEstacao] = useState(1);
const [nascimentoAno, setNascimentoAno] = useState(879);
// 🟢 NOVOS ESTADOS PARA O MODAL DE HABILIDADES
const [modalHabilidadesOpen, setModalHabilidadesOpen] = useState(false);
const [habilidadeExpandida, setHabilidadeExpandida] = useState(null);
const [avaliacaoIA, setAvaliacaoIA] = useState(null);
const [carregandoIA, setCarregandoIA] = useState(false);
const [gerandoHabilidade, setGerandoHabilidade] = useState(false);
const [modalDinheiroOpen, setModalDinheiroOpen] = useState(false);
const [carteiras, setCarteiras] = useState([{ nome: "Bolso", valor: 0, icone: "👛" }]);
const [novaCarteiraNome, setNovaCarteiraNome] = useState("");
const [novoCarteiraIcone, setNovoCarteiraIcone] = useState("👛");
const [modalNovaCarteiraOpen, setModalNovaCarteiraOpen] = useState(false);
const [editandoCarteira, setEditandoCarteira] = useState(null);
const EMOJIS_CARTEIRA = ["👛", "💰", "💳", "💎", "🏦", "🎒", "📦", "🗝️", "💵", "🪙", "🧾", "🛍️"];
const [modalGaleriaOpen, setModalGaleriaOpen] = useState(false);

// 🟣 SISTEMA DE ESCOLHA E SORTEIO DE AURA
const [auraSorteioAtivo, setAuraSorteioAtivo] = useState(false);
const [auraSorteioFinalizado, setAuraSorteioFinalizado] = useState(false);
const [auraPreview, setAuraPreview] = useState("");
const [auraSalvando, setAuraSalvando] = useState(false);

// 🟣 AURAS DEFINIDAS MANUALMENTE PELO MESTRE
const [aurasDefinidasPeloMestre, setAurasDefinidasPeloMestre] = useState([]);

// Atualiza em tempo real as categorias reservadas pelo Mestre.
useEffect(() => {
  const cancelar = onSnapshot(
    collection(db, "fichas"),
    (snapshot) => {
      const reservadas = snapshot.docs
        .filter((documento) => documento.id !== fichaId)
        .map((documento) => documento.data())
        .filter(
          (dados) =>
            dados.tipoAura &&
            dados.tipoAuraConfirmada === true &&
            dados.tipoAuraModo === "mestre"
        )
        .map((dados) => dados.tipoAura);

      setAurasDefinidasPeloMestre([...new Set(reservadas)]);
    },
    (erro) => {
      console.error("Erro ao consultar Auras reservadas:", erro);
    }
  );

  return () => cancelar();
}, [fichaId]);

// O Mestre pode utilizar todas as categorias.
// Jogadores não podem escolher categorias já definidas manualmente pelo Mestre.
const tiposAuraDisponiveis = useMemo(() => {
  if (isMestre) return TIPOS_AURA;

  return TIPOS_AURA.filter(
    (tipo) => !aurasDefinidasPeloMestre.includes(tipo)
  );
}, [isMestre, aurasDefinidasPeloMestre]);

// 🟣 SORTEADOR AUTOMÁTICO COM TEMPO LIMITADO
useEffect(() => {
  if (!auraSorteioAtivo) return;

  if (!tiposAuraDisponiveis.length) {
    setAuraSorteioAtivo(false);
    return;
  }

  const sortearPreview = () => {
    const indice = Math.floor(
      Math.random() * tiposAuraDisponiveis.length
    );

    setAuraPreview(tiposAuraDisponiveis[indice]);
  };

  // Primeiro resultado imediato.
  sortearPreview();

  // Animação durante o sorteio.
  const intervalo = setInterval(sortearPreview, 90);

  // Encerra automaticamente após 3 segundos.
  const encerramento = setTimeout(() => {
    clearInterval(intervalo);
    setAuraSorteioAtivo(false);
    setAuraSorteioFinalizado(true);
  }, 3000);

  return () => {
    clearInterval(intervalo);
    clearTimeout(encerramento);
  };
}, [auraSorteioAtivo, tiposAuraDisponiveis]);

const [modalTransferenciaOpen, setModalTransferenciaOpen] = useState(false);
const [modalPagamentoOpen, setModalPagamentoOpen] = useState(false);
const [jogadorSelecionado, setJogadorSelecionado] = useState("");
const [carteiraOrigem, setCarteiraOrigem] = useState("");
const [carteiraDestino, setCarteiraDestino] = useState("");
const [valorTransferencia, setValorTransferencia] = useState(0);
const [valorPagamento, setValorPagamento] = useState(0);
const [carteiraPagamento, setCarteiraPagamento] = useState("");
const [listaJogadores, setListaJogadores] = useState([]);
// 🟢 LISTENER DE TRANSFERÊNCIAS AUTOMÁTICAS (aplica sozinho, sem aceitar)
const [transferenciasProcessando, setTransferenciasProcessando] = useState(false);
const processadasRef = useRef(new Set());
const arquetiposRef = useRef(null); // 🟢 ADICIONE ESTA LINHA AQUI

// 🟢 BUSCAR PAÍSES E CIDADES DO SIMULADOR DE MUNDO
useEffect(() => {
  const unsubPaises = onSnapshot(collection(db, "sim_paises"), (snap) => {
    setPaisesSim(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
  const unsubCidades = onSnapshot(collection(db, "sim_cidades"), (snap) => {
    setCidadesSim(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
  return () => { unsubPaises(); unsubCidades(); };
}, []);

useEffect(() => {
  if (!fichaId) return;
  const unsub = onSnapshot(
    query(
      collection(db, "transferencias_pendentes"),
      where("para", "==", fichaId),
      where("aplicado", "==", false)
    ),
    (snap) => {
      snap.forEach(async (d) => {
        const transf = d.data();
        // Evita processar o mesmo doc 2x (por causa do StrictMode / re-render)
        if (processadasRef.current.has(d.id)) return;
        
        try {
          setTransferenciasProcessando(true);
          
          // 1) Lê a ficha ATUAL do Firestore (não do state, pra não sobrescrever mudanças recentes)
          const refAtual = doc(db, "fichas", fichaId);
          const snapAtual = await getDoc(refAtual);
          if (!snapAtual.exists()) return;
          const fichaAtual = snapAtual.data();
          
          // 2) Aplica a transferência
          if (transf.tipo === "dinheiro") {
            const carteirasAtuais = Array.isArray(fichaAtual.carteiras) ? [...fichaAtual.carteiras] : [];
            const idx = carteirasAtuais.findIndex(c => c.nome === transf.carteiraDestino);
            if (idx >= 0) {
              carteirasAtuais[idx] = { ...carteirasAtuais[idx], valor: (carteirasAtuais[idx].valor || 0) + transf.valor };
            } else {
              carteirasAtuais.push({ nome: transf.carteiraDestino, valor: transf.valor });
            }
            await setDoc(refAtual, { carteiras: carteirasAtuais }, { merge: true });
            setCarteiras(carteirasAtuais);
            setFicha(prev => ({ ...prev, carteiras: carteirasAtuais })); // 🟢 CORREÇÃO DO BUG AQUI
          } else if (transf.tipo === "item") {
            const categoria = transf.categoria || "diversos";
            const itensAtuais = Array.isArray(fichaAtual[categoria]) ? [...fichaAtual[categoria]] : [];
            const itemNovo = transf.item;
            const existente = itensAtuais.findIndex(it =>
              it.nome === itemNovo.nome &&
              (it.tipoDano || "Nenhum") === (itemNovo.tipoDano || "Nenhum") &&
              (it.dado || 1) === (itemNovo.dado || 1)
            );
            if (existente >= 0) {
              itensAtuais[existente] = {
                ...itensAtuais[existente],
                quantidade: (itensAtuais[existente].quantidade || 1) + (itemNovo.quantidade || 1),
              };
            } else {
              itensAtuais.push(itemNovo);
            }
            await setDoc(refAtual, { [categoria]: itensAtuais }, { merge: true });
            setFicha(prev => ({ ...prev, [categoria]: itensAtuais }));
          }
          
          // 3) Marca como aplicado
          await setDoc(doc(db, "transferencias_pendentes", d.id), {
            aplicado: true,
            aplicadoEm: new Date().toISOString(),
          }, { merge: true });
          
          // 🟢 SÓ adiciona ao cache depois de aplicar com sucesso
          processadasRef.current.add(d.id);
          
        } catch (err) {
          console.error("Erro ao aplicar transferência:", err);
          // Não adiciona ao cache — vai tentar de novo na próxima emissão
        } finally {
          setTransferenciasProcessando(false);
        }
      });
    },
    (err) => {
      console.warn("Erro no listener de transferências:", err.message);
    }
  );
  return () => unsub();
}, [fichaId]);
const [modalInventarioOpen, setModalInventarioOpen] = useState(false);
const [abaAtiva, setAbaAtiva] = useState("equipamentos"); // equipamentos, vestes, diversos, veiculos, imoveis
const [modalVeiculoOpen, setModalVeiculoOpen] = useState(false);
const [veiculoEditando, setVeiculoEditando] = useState(null);
const [modalImovelOpen, setModalImovelOpen] = useState(false);
const [imovelEditando, setImovelEditando] = useState(null);
// 🟢 NOVOS: cards expansíveis de item
const [itemExpandido, setItemExpandido] = useState(null); // chave única "categoria-idx"
const [modalEditarItemOpen, setModalEditarItemOpen] = useState(false);
const [itemEditando, setItemEditando] = useState(null); // { categoria, index, item }
const [itemDadoModalOpen, setItemDadoModalOpen] = useState(false);
const [itemSelecionadoParaDado, setItemSelecionadoParaDado] = useState(null);
const [dadoQuantidade, setDadoQuantidade] = useState(1);
const [dadoLados, setDadoLados] = useState(20);
const [dadoModificador, setDadoModificador] = useState(0);
const [resultadoDado, setResultadoDado] = useState(null);
// 🟢 ADICIONE ESTES ESTADOS:
const [modalTransferirItemOpen, setModalTransferirItemOpen] = useState(false);
const [modalDroparItemOpen, setModalDroparItemOpen] = useState(false);
// 🟢 MODAL DE INSUMÍVEL (APLICAR EM OUTRO ITEM)
const [modalInsumivelOpen, setModalInsumivelOpen] = useState(false);
// 🟢 CRAFT
const [modalCraftOpen, setModalCraftOpen] = useState(false);
const [craftCategoriaSelecionada, setCraftCategoriaSelecionada] = useState(null);
const [imagensItensLoja, setImagensItensLoja] = useState({});
const [carregandoImagensLoja, setCarregandoImagensLoja] = useState(false);
const [modalEditarCraftOpen, setModalEditarCraftOpen] = useState(false);
const [itensComercioParaCraft, setItensComercioParaCraft] = useState([]);
const [receitasCustomizadas, setReceitasCustomizadas] = useState({});
const [categoriaEditando, setCategoriaEditando] = useState(null);
const [novaReceita, setNovaReceita] = useState({
  resultado: "",
  ingredientes: [],
});
const [insumivelSelecionado, setInsumivelSelecionado] = useState(null);
const [itemAlvoInsumivel, setItemAlvoInsumivel] = useState(null);
const bloqueioRef = useRef(false); // 🟢 useRef é SÍNCRONO, ao contrário de useState
// 🟢 MODAIS DE ANOTAÇÕES E BACKGROUND
const [modalAnotacoesOpen, setModalAnotacoesOpen] = useState(false);
// 🟢 JANELA FLUTUANTE DE ANOTAÇÕES
const [anotacoesFlutuante, setAnotacoesFlutuante] = useState(false);
const [anotacoesMinimizada, setAnotacoesMinimizada] = useState(false);
const [anotacoesPos, setAnotacoesPos] = useState({ x: 100, y: 100 });
const [anotacoesSize, setAnotacoesSize] = useState({ width: 600, height: 500 });
const [arrastandoAnotacoes, setArrastandoAnotacoes] = useState(false);
const [redimensionandoAnotacoes, setRedimensionandoAnotacoes] = useState(false);
const dragStartRef = useRef({ x: 0, y: 0 });
const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
const [modalBackgroundOpen, setModalBackgroundOpen] = useState(false);

// 🟢 BLOQUEIA O SCROLL DE FORA QUANDO O MOUSE ESTÁ NOS ARQUÉTIPOS
useEffect(() => {
  if (!modalBackgroundOpen) return;

  // 🟢 O SEGREDO ESTÁ AQUI: Delay de 400ms para a animação do modal terminar
  const timer = setTimeout(() => {
    const el = arquetiposRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      e.preventDefault(); // Impede o scroll da tela de trás
      el.scrollLeft += e.deltaY * 1.5; // Scroll lateral
    };

    el.addEventListener('wheel', handleWheel, { passive: false });

    // Salva a função de limpeza no elemento para podermos remover depois
    el._cleanupWheel = () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, 400);

  return () => {
    clearTimeout(timer);
    const el = arquetiposRef.current;
    if (el && el._cleanupWheel) {
      el._cleanupWheel();
    }
  };
}, [modalBackgroundOpen]);
const [anotacoesTexto, setAnotacoesTexto] = useState("");
const [backgroundTexto, setBackgroundTexto] = useState("");
const [backgroundCapitulos, setBackgroundCapitulos] = useState([]);
const [backgroundEditandoIndex, setBackgroundEditandoIndex] = useState(null);
const [backgroundTitulo, setBackgroundTitulo] = useState("");
const [anotacoesSalvos, setAnotacoesSalvos] = useState([]);
const [anotacaoEditandoIndex, setAnotacaoEditandoIndex] = useState(null);
const [anotacaoTitulo, setAnotacaoTitulo] = useState("");
const [abaBackground, setAbaBackground] = useState("origem"); // "origem" | "background" | "capitulos"
const [backgroundSelecionado, setBackgroundSelecionado] = useState(null);
const [cidadeSelecionada, setCidadeSelecionada] = useState("");
const [backgroundConfirmado, setBackgroundConfirmado] = useState(false);
const [origemConfirmada, setOrigemConfirmada] = useState(false);

// 🟢 NOVOS ESTADOS PARA O BACKGROUND
const [paisesSim, setPaisesSim] = useState([]);
const [cidadesSim, setCidadesSim] = useState([]);
const [paisOrigemSelecionado, setPaisOrigemSelecionado] = useState("");
const [cidadeOrigemSelecionada, setCidadeOrigemSelecionada] = useState("");
const [gerandoBackground, setGerandoBackground] = useState(false);
const [perguntasOrigem, setPerguntasOrigem] = useState({
  origem: "", historia: "", ocupacao: "", acontecimento: "",
  especialidades: "", experiencia: "", equipamentos: "", limitacoes: "",
  objetivo: "", motivacao: "", medos: "", limites: "",
  pessoas: "", conflitos: "", segredos: "", companheiros: ""
});

// 🟢 REFERÊNCIA PARA O TEXTAREA (para inserir imagem no cursor)
const anotacaoTextareaRef = useRef(null);
const backgroundTextareaRef = useRef(null);
const lightboxImageAnotacaoRef = useRef(null);
const dirtyFieldsRef = useRef({}); // rastreia campos alterados localmente (nome, etc.)
const fichaRef = useRef(null);      // sempre reflete o estado mais recente da ficha
const [itemParaTransferir, setItemParaTransferir] = useState(null);
const [itemParaDropar, setItemParaDropar] = useState(null);
const [jogadorDestinoItem, setJogadorDestinoItem] = useState("");
const [quantidadeTransferir, setQuantidadeTransferir] = useState(1);
const [quantidadeDropar, setQuantidadeDropar] = useState(1);
const [categoriaDestino, setCategoriaDestino] = useState("equipamentos"); // 🟢 NOVO
// 🟢 INVENTÁRIOS SECUNDÁRIOS
const [inventariosSecundarios, setInventariosSecundarios] = useState([]);
const [modalComprarInventarioOpen, setModalComprarInventarioOpen] = useState(false);
const [modalInventarioSecundarioOpen, setModalInventarioSecundarioOpen] = useState(false);
const [inventarioSecundarioAtivo, setInventarioSecundarioAtivo] = useState(null);
const [editandoNomeInventario, setEditandoNomeInventario] = useState(false);
const [modalTransferirParaSecundarioOpen, setModalTransferirParaSecundarioOpen] = useState(false);
const [modalTransferirDoSecundarioOpen, setModalTransferirDoSecundarioOpen] = useState(false);
// 🟢 SISTEMA DE DESCANSO
const [modalDescansoOpen, setModalDescansoOpen] = useState(false);
const [descansoSelecionado, setDescansoSelecionado] = useState(null);

// 🟢 NOTIFICAÇÕES DE FOME/SEDE
const [notifFome, setNotifFome] = useState({ visible: false, snoozeUntil: 0, shownAt: 0 });
const [notifSede, setNotifSede] = useState({ visible: false, snoozeUntil: 0, shownAt: 0 });
const [notifTick, setNotifTick] = useState(0);

// Tick a cada 30s pra reavaliar (permite reaparecer sozinho após 10min)
useEffect(() => {
  const interval = setInterval(() => setNotifTick(t => t + 1), 30000);
  return () => clearInterval(interval);
}, []);

// Lógica: mostra quando fome/sede <= 25%.
// Se fechada (X) → volta após 10min. Se aberta → permanece até o X ou fome/sede subir.
// Tempo real: qualquer mudança em fome/sede via onSnapshot atualiza a notificação para todos.
useEffect(() => {
  if (!ficha) return;
  const agora = Date.now();
  const LIMIAR = 25;

  const fomeBaixa = (ficha.fome ?? 100) <= LIMIAR;
  const sedeBaixa = (ficha.sede ?? 100) <= LIMIAR;

  setNotifFome(prev => {
    // Fome subiu acima do limiar → esconde imediatamente (sincroniza com mestre/jogador via onSnapshot)
    if (!fomeBaixa) {
      if (!prev.visible && prev.snoozeUntil === 0) return prev;
      return { visible: false, snoozeUntil: 0, shownAt: 0 };
    }
    // Fome ainda baixa:
    if (prev.visible) {
      // Está aberta e o usuário NÃO fechou → mantém visível (sem ciclo automático)
      return prev;
    }
    // Está escondida (usuário clicou X ou nunca apareceu):
    if (agora >= prev.snoozeUntil) {
      return { visible: true, snoozeUntil: 0, shownAt: agora };
    }
    return prev;
  });

  setNotifSede(prev => {
    if (!sedeBaixa) {
      if (!prev.visible && prev.snoozeUntil === 0) return prev;
      return { visible: false, snoozeUntil: 0, shownAt: 0 };
    }
    if (prev.visible) {
      return prev;
    }
    if (agora >= prev.snoozeUntil) {
      return { visible: true, snoozeUntil: 0, shownAt: agora };
    }
    return prev;
  });
}, [ficha?.fome, ficha?.sede, notifTick]);

// Fechar (X) → volta após 10min
const fecharNotifFome = () => {
  setNotifFome({ visible: false, snoozeUntil: Date.now() + 10 * 60 * 1000, shownAt: 0 });
};
const fecharNotifSede = () => {
  setNotifSede({ visible: false, snoozeUntil: Date.now() + 10 * 60 * 1000, shownAt: 0 });
};

// Recuperação total (SÓ MESTRE)
// 🟢 FUNÇÃO PARA GERAR BACKGROUND COM IA
const gerarBackgroundIA = async () => {
  if (!ficha?.nome) return alert("Preencha o nome do personagem primeiro.");
  setGerandoBackground(true);
  
  // Junta todas as respostas em um prompt estruturado
  const prompt = `
    Gere um background narrativo rico e imersivo para um personagem de RPG.
    Nome: ${ficha.nome}
    ${perguntasOrigem.origem ? `Origem: ${perguntasOrigem.origem}.` : ""}
    ${perguntasOrigem.historia ? `História/Infância: ${perguntasOrigem.historia}.` : ""}
    ${perguntasOrigem.ocupacao ? `Ocupação: ${perguntasOrigem.ocupacao}.` : ""}
    ${perguntasOrigem.acontecimento ? `Acontecimento Marcante: ${perguntasOrigem.acontecimento}.` : ""}
    ${perguntasOrigem.especialidades ? `Especialidades: ${perguntasOrigem.especialidades}.` : ""}
    ${perguntasOrigem.experiencia ? `Experiência: ${perguntasOrigem.experiencia}.` : ""}
    ${perguntasOrigem.equipamentos ? `Equipamentos: ${perguntasOrigem.equipamentos}.` : ""}
    ${perguntasOrigem.limitacoes ? `Limitações: ${perguntasOrigem.limitacoes}.` : ""}
    ${perguntasOrigem.objetivo ? `Objetivo: ${perguntasOrigem.objetivo}.` : ""}
    ${perguntasOrigem.motivacao ? `Motivação: ${perguntasOrigem.motivacao}.` : ""}
    ${perguntasOrigem.medos ? `Medos: ${perguntasOrigem.medos}.` : ""}
    ${perguntasOrigem.limites ? `Limites: ${perguntasOrigem.limites}.` : ""}
    ${perguntasOrigem.pessoas ? `Pessoas Importantes: ${perguntasOrigem.pessoas}.` : ""}
    ${perguntasOrigem.conflitos ? `Conflitos: ${perguntasOrigem.conflitos}.` : ""}
    ${perguntasOrigem.segredos ? `Segredos: ${perguntasOrigem.segredos}.` : ""}
    ${perguntasOrigem.companheiros ? `Companheiros: ${perguntasOrigem.companheiros}.` : ""}
  `;

  try {
    const resp = await fetch("https://reqviem.onrender.com/api/ia-background", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    
    let textoFinal = "";
    if (resp.ok) {
      const data = await resp.json();
      textoFinal = data.texto || data.background || "";
    }

    // Fallback caso a IA não responda: formatação local bem feita
    if (!textoFinal) {
      textoFinal = `${ficha.nome} nasceu em ${perguntasOrigem.origem || "um lugar desconhecido"}. ` +
      (perguntasOrigem.historia ? `Durante sua infância, ${perguntasOrigem.historia.toLowerCase()}. ` : "") +
      (perguntasOrigem.acontecimento ? `Sua vida mudou drasticamente quando ${perguntasOrigem.acontecimento.toLowerCase()}. ` : "") +
      (perguntasOrigem.ocupacao ? `Para sobreviver, atua como ${perguntasOrigem.ocupacao.toLowerCase()}. ` : "") +
      (perguntasOrigem.especialidades ? `É reconhecido por suas habilidades em ${perguntasOrigem.especialidades.toLowerCase()}. ` : "") +
      (perguntasOrigem.objetivo ? `No momento, seu maior objetivo é ${perguntasOrigem.objetivo.toLowerCase()}. ` : "") +
      (perguntasOrigem.motivacao ? `O que o move é ${perguntasOrigem.motivacao.toLowerCase()}. ` : "") +
      (perguntasOrigem.medos ? `Porém, teme ${perguntasOrigem.medos.toLowerCase()}. ` : "") +
      (perguntasOrigem.segredos ? `Esconde um segredo: ${perguntasOrigem.segredos.toLowerCase()}.` : "");
    }

    setBackgroundTexto(textoFinal);
    setAbaBackground("background");
    await setDoc(doc(db, "fichas", fichaId), { background: textoFinal }, { merge: true });
    setFicha(prev => ({ ...prev, background: textoFinal }));
  } catch (err) {
    alert("Erro ao gerar background: " + err.message);
  } finally {
    setGerandoBackground(false);
  }
};

const recuperarFomeCompleta = async () => {
  if (!isMestre || !fichaId) return;
  try {
    await setDoc(doc(db, "fichas", fichaId), { fome: 100 }, { merge: true });
    setFicha(prev => ({ ...prev, fome: 100 }));
    setNotifFome({ visible: false, snoozeUntil: 0, shownAt: 0 });
  } catch (err) { console.error(err); }
};
const recuperarSedeCompleta = async () => {
  if (!isMestre || !fichaId) return;
  try {
    await setDoc(doc(db, "fichas", fichaId), { sede: 100 }, { merge: true });
    setFicha(prev => ({ ...prev, sede: 100 }));
    setNotifSede({ visible: false, snoozeUntil: 0, shownAt: 0 });
  } catch (err) { console.error(err); }
};
const [descansoCheckboxes, setDescansoCheckboxes] = useState({
  desconfortavel: false,
  desabrigado: false,
});
const [descansoPreview, setDescansoPreview] = useState(null);
// Lista de Traços (desbloqueados ao atingir nível 5 na perícia)
const TRACOS_POR_PERICIA = {
  atletismo: "Atleta",
  luta: "Lutador",
  armaBranca: "Espadachim",
  armaDistancia: "Atirador",
  furtividade: "Sombra",
  sobrevivencia: "Sobrevivente",
  conhecimento: "Erudito",
  medicina: "Médico",
  natureza: "Naturalista",
  percepcao: "Observador",
  investigacao: "Detetive",
  labia: "Persuasivo",
  performance: "Artista",
  intimidacao: "Intimidador",
  aura: "Auris",
};
const BACKGROUNDS = [
  { id: 1, nome: "Herdeiro", icone: "👑", descricao: "Você nasceu em berço de ouro, seja de uma família nobre, corporativa ou dinastia comercial.", dinheiro: 50000, item: "Autômato de Companhia", pericia: "labia", bonus: 1 },
  { id: 2, nome: "Operário", icone: "🔨", descricao: "Você trabalhou nas fábricas, minas ou oficinas. Suas mãos conhecem o peso do trabalho duro.", dinheiro: 500, item: "Machado de Batalha", pericia: "atletismo", bonus: 1 },
  { id: 3, nome: "Forasteiro", icone: "🏕️", descricao: "Você veio de fora das cidades, das estepes, desertos ou terras selvagens.", dinheiro: 2000, item: "Dardos Tranquilizantes", pericia: "sobrevivencia", bonus: 1 },
  { id: 4, nome: "Acadêmico", icone: "📚", descricao: "Você estudou em universidades, bibliotecas ou laboratórios. O conhecimento é sua arma.", dinheiro: 5000, item: "Terminal de Mesa", pericia: "conhecimento", bonus: 1 },
  { id: 5, nome: "Mercenário", icone: "⚔️", descricao: "Você lutou por dinheiro, sobrevivendo de contrato em contrato nos campos de batalha.", dinheiro: 8000, item: "Sabre de Oficial", pericia: "luta", bonus: 1 },
  { id: 6, nome: "Místico", icone: "🔮", descricao: "Você teve contato com o sobrenatural: cultos, ordens esotéricas, ou experiências inexplicáveis.", dinheiro: 3000, item: "Injeção da Vida", pericia: "aura", bonus: 1 },
  { id: 7, nome: "Submundo", icone: "🌑", descricao: "Você viveu nas sombras: ladrão, contrabandista, ou simplesmente sobrevivente dos becos.", dinheiro: 4500, item: "Adaga Curta de Aço Damasco", pericia: "furtividade", bonus: 1 },
  { id: 8, nome: "Artista", icone: "🎭", descricao: "Você viveu da arte: música, teatro, pintura, ou performances de rua.", dinheiro: 2500, item: "Alaúde", pericia: "performance", bonus: 1 },
  { id: 9, nome: "Médico", icone: "🩺", descricao: "Você curou pessoas: em hospitais, campos de batalha, ou clínicas clandestinas.", dinheiro: 10000, item: "Kit Médico", pericia: "medicina", bonus: 1 },
  { id: 10, nome: "Caçador", icone: "🏹", descricao: "Você rastreou presas: animais, monstros, ou até mesmo pessoas.", dinheiro: 6000, item: "Arco Intermediário", pericia: "armaDistancia", bonus: 1 },
];
// 🟢 ORIGENS (Cidades e Gentílicos)
const ORIGENS = [
  // Império Aurano
  { cidade: "Auraxia", gentilico: "Auraxiano(a)", nacao: "Império Aurano" },
  { cidade: "Laxeado", gentilico: "Laxeadense", nacao: "Império Aurano" },
  { cidade: "Sideris", gentilico: "Sideriano(a)", nacao: "Império Aurano" },
  { cidade: "Caldeira", gentilico: "Caldereiro(a)", nacao: "Império Aurano" },
  { cidade: "Nexa", gentilico: "Nexiano(a)", nacao: "Império Aurano" },
  { cidade: "Vindicta", gentilico: "Vindictano(a)", nacao: "Império Aurano" },
  { cidade: "Sensus", gentilico: "Sensuano(a)", nacao: "Império Aurano" },
  { cidade: "Porto Névoa", gentilico: "Porto-Nevoense", nacao: "Império Aurano" },
  { cidade: "Solaris", gentilico: "Solariano(a)", nacao: "Império Aurano" },
  { cidade: "Arenna", gentilico: "Arennense", nacao: "Império Aurano" },
  { cidade: "Vértex", gentilico: "Vertexiano(a)", nacao: "Império Aurano" },
  { cidade: "Ferrogênese", gentilico: "Ferrogenesiano(a)", nacao: "Império Aurano" },
  { cidade: "Passaredo", gentilico: "Passaredense", nacao: "Império Aurano" },
  { cidade: "Cinzas", gentilico: "Cinzense", nacao: "Império Aurano" },
  { cidade: "Polaris", gentilico: "Polariano(a)", nacao: "Império Aurano" },
  { cidade: "Miragem", gentilico: "Miragense", nacao: "Império Aurano" },
  { cidade: "Vapor", gentilico: "Vaporiano(a)", nacao: "Império Aurano" },
  { cidade: "Obsidyan", gentilico: "Obsidyano(a)", nacao: "Império Aurano" },
  { cidade: "Eco", gentilico: "Ecoense", nacao: "Império Aurano" },
  { cidade: "Lacuna", gentilico: "Lacunense", nacao: "Império Aurano" },
  { cidade: "Têmpera", gentilico: "Temperano(a)", nacao: "Império Aurano" },
  { cidade: "Gris", gentilico: "Grisiano(a)", nacao: "Império Aurano" },
  { cidade: "Anelo", gentilico: "Anelense", nacao: "Império Aurano" },
  { cidade: "Chamusca", gentilico: "Chamusquense", nacao: "Império Aurano" },
  { cidade: "Ruptura", gentilico: "Rupturense", nacao: "Império Aurano" },
  // Arcádia
  { cidade: "Misty", gentilico: "Mistiano(a)", nacao: "Arcádia" },
  { cidade: "Porto Gris", gentilico: "Porto-Grisense", nacao: "Arcádia" },
  { cidade: "Lothbrok", gentilico: "Lothbrokiano(a)", nacao: "Arcádia" },
  { cidade: "Vale Freydis", gentilico: "Vale-Freydiano(a)", nacao: "Arcádia" },
  { cidade: "Skadivar", gentilico: "Skadivariano(a)", nacao: "Arcádia" },
  { cidade: "Grisia", gentilico: "Grisiano(a)", nacao: "Arcádia" },
  { cidade: "Maverick", gentilico: "Maverickiano(a)", nacao: "Arcádia" },
  { cidade: "Vestar", gentilico: "Vestariano(a)", nacao: "Arcádia" },
  { cidade: "Solvig", gentilico: "Solvigiano(a)", nacao: "Arcádia" },
  { cidade: "Halvar", gentilico: "Halvariano(a)", nacao: "Arcádia" },
  { cidade: "Passo do Lamento", gentilico: "Lamentino(a)", nacao: "Arcádia" },
  // Parax
  { cidade: "Abyssus", gentilico: "Abyssiano(a)", nacao: "Parax" },
  { cidade: "Salaria", gentilico: "Salariano(a)", nacao: "Parax" },
  { cidade: "Thalassa", gentilico: "Thalassiano(a)", nacao: "Parax" },
  { cidade: "Kaelum", gentilico: "Kaelita", nacao: "Parax" },
  { cidade: "Brim", gentilico: "Brimiano(a)", nacao: "Parax" },
  { cidade: "Vortex", gentilico: "Vortexiano(a)", nacao: "Parax" },
  { cidade: "Nadir", gentilico: "Nadiriano(a)", nacao: "Parax" },
  { cidade: "Froste", gentilico: "Frostiano(a)", nacao: "Parax" },
  { cidade: "Rúnico", gentilico: "Rúnico(a)", nacao: "Parax" },
  { cidade: "Salgar", gentilico: "Salgariano(a)", nacao: "Parax" },
  // Varosia
  { cidade: "Vondaris", gentilico: "Vondariano(a)", nacao: "Varosia" },
  { cidade: "Hargen", gentilico: "Hargenita", nacao: "Varosia" },
  { cidade: "Normandia", gentilico: "Normandiano(a)", nacao: "Varosia" },
  { cidade: "Jasphora", gentilico: "Jasphoriano(a)", nacao: "Varosia" },
  { cidade: "Onir", gentilico: "Oniriano(a)", nacao: "Varosia" },
  { cidade: "Palath", gentilico: "Palathiano(a)", nacao: "Varosia" },
  { cidade: "Dargos", gentilico: "Dargosiano(a)", nacao: "Varosia" },
  { cidade: "Floresta de Cinzas", gentilico: "Cinzento(a)", nacao: "Varosia" },
  { cidade: "Verdantia", gentilico: "Verdantiano(a)", nacao: "Varosia" },
  { cidade: "Lumina", gentilico: "Luminense", nacao: "Varosia" },
  { cidade: "Raiz Profunda", gentilico: "Raizense", nacao: "Varosia" },
  { cidade: "Brisa Alta", gentilico: "Brisaltense", nacao: "Varosia" },
  { cidade: "Terra Serena", gentilico: "Sereniano(a)", nacao: "Varosia" },
  { cidade: "Folha Eterna", gentilico: "Folhense", nacao: "Varosia" },
  { cidade: "Semente", gentilico: "Sementino(a)", nacao: "Varosia" },
  // Burgo
  { cidade: "Burguia", gentilico: "Burguiano(a)", nacao: "Burgo" },
  { cidade: "Vossheim", gentilico: "Vossheimense", nacao: "Burgo" },
  { cidade: "Halgard", gentilico: "Halgardiano(a)", nacao: "Burgo" },
  { cidade: "Dornburg", gentilico: "Dornburguês(a)", nacao: "Burgo" },
  { cidade: "Ravenstein", gentilico: "Ravensteiniano(a)", nacao: "Burgo" },
  { cidade: "Sturmhalt", gentilico: "Sturmhaltiano(a)", nacao: "Burgo" },
  { cidade: "Falkenhorst", gentilico: "Falkenhorstiano(a)", nacao: "Burgo" },
  { cidade: "Orloff", gentilico: "Orloffiano(a)", nacao: "Burgo" },
  { cidade: "Brennarfurt", gentilico: "Brennarfurtiano(a)", nacao: "Burgo" },
  { cidade: "Karstenbad", gentilico: "Karstenbadense", nacao: "Burgo" },
  { cidade: "Lotharsberg", gentilico: "Lotharsberguês(a)", nacao: "Burgo" },
  { cidade: "Vargenwald", gentilico: "Vargenwaldiano(a)", nacao: "Burgo" },
  { cidade: "Torre do Véu", gentilico: "Velense", nacao: "Burgo" },
  { cidade: "Solis", gentilico: "Solisiano(a)", nacao: "Burgo" },
  { cidade: "Pontedouro", gentilico: "Pontedourense", nacao: "Burgo" },
  { cidade: "Grisvale", gentilico: "Grisvalense", nacao: "Burgo" },
  { cidade: "Aurhammer", gentilico: "Aurhammeriano(a)", nacao: "Burgo" },
  { cidade: "Veridis", gentilico: "Veridiano(a)", nacao: "Burgo" },
  // Kratória
  { cidade: "Praxys", gentilico: "Praxiano(a)", nacao: "Kratória" },
  { cidade: "Ferrus", gentilico: "Ferrusiano(a)", nacao: "Kratória" },
  { cidade: "Gume", gentilico: "Gumense", nacao: "Kratória" },
  { cidade: "Brasa", gentilico: "Brasense", nacao: "Kratória" },
  { cidade: "Cidadela Fernsby", gentilico: "Fernsbyano(a)", nacao: "Kratória" },
  { cidade: "Porto Negro", gentilico: "Porto-Negrense", nacao: "Kratória" },
  { cidade: "Vex", gentilico: "Vexiano(a)", nacao: "Kratória" },
  { cidade: "Cinzas", gentilico: "Cinzense", nacao: "Kratória" },
  { cidade: "Martelo", gentilico: "Martelense", nacao: "Kratória" },
  { cidade: "Lyannor", gentilico: "Lyannorense", nacao: "Kratória" },
  { cidade: "Fronteira Sul", gentilico: "Fronteirino(a)", nacao: "Kratória" },
  { cidade: "Anelo", gentilico: "Anelense", nacao: "Kratória" },
  { cidade: "Fagulha", gentilico: "Fagulhense", nacao: "Kratória" },
  // Vaurana
  { cidade: "Vaura", gentilico: "Vaurano(a)", nacao: "Vaurana" },
  { cidade: "Cinábrio", gentilico: "Cinabriano(a)", nacao: "Vaurana" },
  { cidade: "Lívida", gentilico: "Lívidano(a)", nacao: "Vaurana" },
  { cidade: "Ocaso", gentilico: "Ocasiano(a)", nacao: "Vaurana" },
  { cidade: "Murmúrio", gentilico: "Murmuriano(a)", nacao: "Vaurana" },
  { cidade: "Porto Lívido", gentilico: "Porto-Lividense", nacao: "Vaurana" },
  { cidade: "Agulhas", gentilico: "Agulhense", nacao: "Vaurana" },
  { cidade: "Restrita Sul", gentilico: "Restritano(a)", nacao: "Vaurana" },
  { cidade: "Vigília Norte", gentilico: "Vigiliano(a)", nacao: "Vaurana" },
  { cidade: "Ecos", gentilico: "Ecoense", nacao: "Vaurana" },
  { cidade: "Lumen", gentilico: "Lumenita", nacao: "Vaurana" },
  // Amura
  { cidade: "Harâm", gentilico: "Haramita", nacao: "Amura" },
  { cidade: "Zafir", gentilico: "Zafirita", nacao: "Amura" },
  { cidade: "Kaelash", gentilico: "Kaelashita", nacao: "Amura" },
  { cidade: "Jhor", gentilico: "Jhorita", nacao: "Amura" },
  { cidade: "Mandra", gentilico: "Mandraíta", nacao: "Amura" },
  { cidade: "Pahad", gentilico: "Pahadita", nacao: "Amura" },
  { cidade: "Vrishti", gentilico: "Vrishtiano(a)", nacao: "Amura" },
  // Narshan
  { cidade: "Novareia", gentilico: "Novareiano(a)", nacao: "Narshan" },
  { cidade: "Aurópolis", gentilico: "Auropolitano(a)", nacao: "Narshan" },
  { cidade: "Gera", gentilico: "Gerano(a)", nacao: "Narshan" },
  { cidade: "Zephyros", gentilico: "Zephyriano(a)", nacao: "Narshan" },
  { cidade: "Oásis", gentilico: "Oasiano(a)", nacao: "Narshan" },
  { cidade: "Porto Aurum", gentilico: "Porto-Aurense", nacao: "Narshan" },
  { cidade: "Xamane Submersa", gentilico: "Xamanita", nacao: "Narshan" },
  { cidade: "Solária", gentilico: "Solariano(a)", nacao: "Narshan" },
  // Dryadalis
  { cidade: "Dryadalis", gentilico: "Dryadaliano(a)", nacao: "Dryadalis" },
  { cidade: "Sylvanor", gentilico: "Sylvanorense", nacao: "Dryadalis" },
  { cidade: "Mirrow", gentilico: "Mirrowense", nacao: "Dryadalis" },
  { cidade: "Prateada", gentilico: "Prateadense", nacao: "Dryadalis" },
  { cidade: "Sussurro", gentilico: "Sussurrense", nacao: "Dryadalis" },
  { cidade: "Portão Verde", gentilico: "Portão-Verdense", nacao: "Dryadalis" },
  // Quark
  { cidade: "Quark", gentilico: "Quarkiano(a)", nacao: "Quark" },
  { cidade: "Ferrus Secundus", gentilico: "Ferrus-Secundense", nacao: "Quark" },
  { cidade: "Carva", gentilico: "Carvense", nacao: "Quark" },
  { cidade: "Forja-Sul", gentilico: "Forja-Sulino(a)", nacao: "Quark" },
  { cidade: "Portão Norte", gentilico: "Portão-Nortense", nacao: "Quark" },
  // Valkiria
  { cidade: "Tsar", gentilico: "Tsariano(a)", nacao: "Valkiria" },
  { cidade: "Rostov", gentilico: "Rostoviano(a)", nacao: "Valkiria" },
  { cidade: "Kirov", gentilico: "Kiroviano(a)", nacao: "Valkiria" },
  { cidade: "Forja-Norte", gentilico: "Forja-Nortense", nacao: "Valkiria" },
  { cidade: "Volkovo", gentilico: "Volkovano(a)", nacao: "Valkiria" },
  { cidade: "Portão Leste", gentilico: "Portão-Lestense", nacao: "Valkiria" },
  { cidade: "Zarya", gentilico: "Zaryano(a)", nacao: "Valkiria" },
  // Ferglacius
  { cidade: "Yörk", gentilico: "Yörkiano(a)", nacao: "Ferglacius" },
  { cidade: "Kaelheim", gentilico: "Kaelheimita", nacao: "Ferglacius" },
  { cidade: "Hrothgard", gentilico: "Hrothgardiano(a)", nacao: "Ferglacius" },
  { cidade: "Vinterhold", gentilico: "Vinterholdiano(a)", nacao: "Ferglacius" },
  { cidade: "Brandgard", gentilico: "Brandgardiano(a)", nacao: "Ferglacius" },
  // Terras Baldias
  { cidade: "Kael'Drak", gentilico: "Kael'Drakiano(a)", nacao: "Terras Baldias" },
  { cidade: "Tor'Zhan", gentilico: "Tor'Zhaniano(a)", nacao: "Terras Baldias" },
  { cidade: "Arash", gentilico: "Arashiano(a)", nacao: "Terras Baldias" },
  { cidade: "Belamor", gentilico: "Belamoriano(a)", nacao: "Terras Baldias" },
  { cidade: "Greda", gentilico: "Gredano(a)", nacao: "Terras Baldias" },
  { cidade: "Noctis", gentilico: "Noctisiano(a)", nacao: "Terras Baldias" },
  // Corporação Hollow
  { cidade: "Fawkes", gentilico: "Fawkiano(a)", nacao: "Corporação Hollow" },
];

useEffect(() => {
  fichaRef.current = ficha;
}, [ficha]);
// 🟢 MIGRAÇÃO GLOBAL: corrige atributos < 1 em TODAS as fichas (roda só como Mestre, 1x)
useEffect(() => {
  if (!isMestre) return;
  
  const CHAVE_MIGRACAO = "atributos_migrados_v1";
  if (localStorage.getItem(CHAVE_MIGRACAO) === "ok") {
    console.log("✅ Migração de atributos já foi executada.");
    return;
  }
  
  const migrarTodasFichas = async () => {
    console.log("🔧 Iniciando migração GLOBAL de atributos...");
    try {
      const snap = await getDocs(collection(db, "fichas"));
      let corrigidas = 0;
      let totalFichas = 0;
      const nomesCorrigidos = [];
      
      const ATRIBUTOS_OBRIGATORIOS = [
        "forca", "destreza", "agilidade",
        "constituicao", "inteligencia", "vontade"
      ];
      
      for (const d of snap.docs) {
        totalFichas++;
        const dados = d.data();
        const atribs = dados.atributos || {};
        const novos = {};
        let precisa = false;
        
        // 1. Corrige valores existentes < 1
        for (const [k, v] of Object.entries(atribs)) {
          const num = Number(v);
          if (!Number.isFinite(num) || num < 1) {
            novos[k] = 1;
            precisa = true;
          }
        }
        
        // 2. Garante que TODOS os atributos existem
        for (const k of ATRIBUTOS_OBRIGATORIOS) {
          if (atribs[k] === undefined || atribs[k] === null) {
            novos[k] = 1;
            precisa = true;
          }
        }
        
        if (precisa) {
          await updateDoc(doc(db, "fichas", d.id), {
            atributos: { ...atribs, ...novos }
          });
          console.log(`✅ Corrigida: ${dados.nome || d.id}`, novos);
          nomesCorrigidos.push(dados.nome || d.id);
          corrigidas++;
        }
      }
      
      console.log(`🎉 Migração concluída! ${corrigidas}/${totalFichas} fichas corrigidas.`);
      if (corrigidas > 0) {
        console.log("Fichas corrigidas:", nomesCorrigidos);
      }
      
      localStorage.setItem(CHAVE_MIGRACAO, "ok");
    } catch (err) {
      console.error("❌ Erro na migração global:", err);
      console.error("Verifique as regras do Firestore para 'fichas'.");
    }
  };
  
  migrarTodasFichas();
}, [isMestre]);
// 🟢 MIGRAÇÃO GLOBAL: garante carteira "Bolso" em TODAS as fichas (1x por navegador)
useEffect(() => {
  if (!isMestre) return;

  const CHAVE_BOLSO = "carteiras_bolso_migradas_v1";
  if (localStorage.getItem(CHAVE_BOLSO) === "ok") {
    console.log("✅ Migração de Bolso já foi executada.");
    return;
  }

  const migrarBolsoEmTodasFichas = async () => {
    console.log("🔧 Iniciando migração GLOBAL de carteira 'Bolso'...");
    try {
      const snap = await getDocs(collection(db, "fichas"));
      let corrigidas = 0;
      let totalFichas = 0;

      for (const d of snap.docs) {
        totalFichas++;
        const dados = d.data();
        const carteiras = Array.isArray(dados.carteiras) ? dados.carteiras : [];
        const temBolso = carteiras.some((c) => c.nome === "Bolso");

        if (!temBolso) {
          // Adiciona Bolso com saldo 0, preserva as outras carteiras intactas
          await updateDoc(doc(db, "fichas", d.id), {
            carteiras: [{ nome: "Bolso", valor: 0 }, ...carteiras],
          });
          console.log(`✅ Bolso adicionada em: ${dados.nome || d.id}`);
          corrigidas++;
        }
      }

      console.log(`🎉 Migração Bolso: ${corrigidas}/${totalFichas} fichas corrigidas.`);
      localStorage.setItem(CHAVE_BOLSO, "ok");
    } catch (err) {
      console.error("❌ Erro na migração de Bolso:", err);
    }
  };

  migrarBolsoEmTodasFichas();
}, [isMestre]);
// 🟢 Event listeners para arrastar e redimensionar anotações (IGUAL COMMERCEHUD)
useEffect(() => {
  const handleMouseMove = (e) => {
    if (arrastandoAnotacoes) {
      setAnotacoesPos({
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      });
    }
    if (redimensionandoAnotacoes) {
      const newWidth = Math.max(400, resizeStartRef.current.width + (e.clientX - resizeStartRef.current.x));
      const newHeight = Math.max(300, resizeStartRef.current.height + (e.clientY - resizeStartRef.current.y));
      setAnotacoesSize({ width: newWidth, height: newHeight });
    }
  };

  const handleMouseUp = () => {
    setArrastandoAnotacoes(false);
    setRedimensionandoAnotacoes(false);
  };

  window.addEventListener("mousemove", handleMouseMove);
  window.addEventListener("mouseup", handleMouseUp);
  return () => {
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  };
}, [arrastandoAnotacoes, redimensionandoAnotacoes]);
// ✅ NOVO - Carrega talentos APENAS uma vez quando a ficha é carregada
useEffect(() => {
  if (ficha?.caracteristicas && talentosSelecionados.length === 0) {
    const talentosArray = ficha.caracteristicas.split('; ').filter(t => t.trim() !== '');
    // Só carrega se forem talentos válidos da lista
    const talentosValidos = talentosArray.filter(t => 
      Object.values(TALENTOS_POR_ATRIBUTO).some(arr => 
        arr.some(tal => tal.nome === t)
      )
    );
    setTalentosSelecionados(talentosValidos);
  }
}, [ficha]); // Dependência apenas de ficha, não de ficha.caracteristicas
// 🟢 OUVIR EVENTO DE XP ATUALIZADO EM TEMPO REAL
// Aceita AMBOS formatos: { atributosXP: {...} } ou { data: {...} }
useEffect(() => {
  const handleXpAtualizado = (event) => {
    const { email, atributosXP, data } = event.detail || {};
    if (email !== fichaId) return;
    
    const payload = atributosXP || data || {};
    console.log('📥 EVENTO XP RECEBIDO:', payload);
    
    Object.entries(payload).forEach(([key, valor]) => {
      if (key.startsWith('atributosXP.')) {
        const atributo = key.replace('atributosXP.', '');
        setAtributosXP(prev => ({ ...prev, [atributo]: valor }));
      }
      if (key.startsWith('periciasXP.')) {
        const pericia = key.replace('periciasXP.', '');
        setPericiasXP(prev => ({ ...prev, [pericia]: valor }));
      }
      if (key.startsWith('habilidadesXP.')) {
        const habKey = key.replace('habilidadesXP.', '');
        setHabilidadesXP(prev => ({ ...prev, [habKey]: valor }));
      }
    });
  };
  
  window.addEventListener('xpAtualizado', handleXpAtualizado);
  return () => window.removeEventListener('xpAtualizado', handleXpAtualizado);
}, [fichaId]);

const calcularIdade = () => {
  if (!ficha?.idade) return "—";
  const partes = ficha.idade.split('/');
  if (partes.length !== 3) return "—";
  
  const diaNasc = parseInt(partes[0]);
  const estacaoNasc = parseInt(partes[1]);
  const anoNasc = parseInt(partes[2]);
  
  const anoAtual = hud?.world?.year || 879;
  const estacaoAtual = SEASONS.indexOf(hud?.world?.season || "Primavera") + 1;
  const diaAtual = hud?.world?.day || 1;
  
  let idade = anoAtual - anoNasc;
  
  if (estacaoAtual < estacaoNasc || (estacaoAtual === estacaoNasc && diaAtual < diaNasc)) {
    idade--;
  }
  
  return idade;
};

// Atualizar Traços automaticamente quando perícias atingirem nível 5
// Atualizar Traços automaticamente quando perícias atingirem nível 5
useEffect(() => {
  if (!ficha) return;
  
  const tracosDesbloqueados = Object.entries(ficha.pericias || {})
    .filter(([_, valor]) => valor >= 5)
    .map(([pericia]) => TRACOS_POR_PERICIA[pericia])
    .filter(t => t); // Remove undefined
  
  const tracosString = tracosDesbloqueados.join("; ");
  
  if (ficha.tracos !== tracosString) {
    setFicha(p => ({ ...p, tracos: tracosString }));
  }
}, [ficha?.pericias]);

// 🟢 NOVO - Calcular armadura automaticamente das vestimentas
useEffect(() => {
  if (!ficha) return;
  
  // Garante que vestes existe e é um array
  const vestes = ficha.vestes || [];
  
  // Soma o valor do "dado" de todos os itens de vestimenta
  const armaduraTotal = vestes.reduce((total, item) => {
    // Garante que o valor é um número
    const dado = Number(item.dado) || 0;
    return total + dado;
  }, 0);
  
  // Limita ao máximo de 50
  const armaduraFinal = Math.min(armaduraTotal, 50);
  
  // Atualiza o campo armadura se for diferente
  if (ficha.armadura !== armaduraFinal) {
    console.log(`🛡️ Armadura calculada: ${armaduraTotal} → ${armaduraFinal} (máx 50)`);
    setFicha(p => ({ ...p, armadura: armaduraFinal }));
  }
}, [ficha?.vestes, ficha]); // Adiciona ficha como dependência também

        useEffect(() => {
      if (!fichaId) {
        setFicha({ ...modelo });
        setLoading(false);
        return;
      }
      
      setLoading(true);
      const ref = doc(db, "fichas", fichaId);
const unsub = onSnapshot(ref, (snap) => {
  if (window.__bloqueandoInsumivel) {
    console.log("⏭️ onSnapshot BLOQUEADO");
    return;
  }

  if (snap.exists()) {
    const dados = snap.data();

    // ===== 🟢 MESCLA CAMPOS SUJOS LOCAIS =====
    Object.keys(dirtyFieldsRef.current).forEach((key) => {
      if (fichaRef.current && fichaRef.current.hasOwnProperty(key)) {
        dados[key] = fichaRef.current[key];
      }
    });

    // ===== IMAGENS =====
    if (!dados.imagens && dados.imagemPersonagem) {
      dados.imagens = [dados.imagemPersonagem];
      dados.imagemPrincipalIndex = 0;
    }

    // ===== GARANTIR DADOS NOS ITENS =====
    const garantirDadoNosItens = (itens) => {
      if (!Array.isArray(itens)) return [];
      return itens.map(item => ({
        ...item,
        _uid: item._uid || `it_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        dado: item.dado || 1,
        tipoDano: item.tipoDano || "Nenhum",
        consumivel: item.consumivel || "Nenhum",
        consumivelValor: item.consumivelValor || 0,
        consumivelPercentual: item.consumivelPercentual || 100,
        insumivel: item.insumivel || "Nenhum",
        insumivelValor: item.insumivelValor || 0,
        descricao: item.descricao || "",
        nomeOriginal: item.nomeOriginal || "",
        isComida: item.isComida || false,
        isBebida: item.isBebida || false,
        recuperacaoFome: item.recuperacaoFome || 0,
        recuperacaoSede: item.recuperacaoSede || 0,
        validadeDias: item.validadeDias || 15,
      }));
    };

    // 🟢 Normaliza atributos: nunca abaixo de 1
    const atributosBrutos = { ...modelo.atributos, ...(dados.atributos || {}) };
    const atributosNormalizados = Object.fromEntries(
      Object.entries(atributosBrutos).map(([k, v]) => {
        const num = Number(v);
        return [k, Number.isFinite(num) && num >= 1 ? num : 1];
      })
    );
    // 🟢 MIGRAÇÃO: se algum atributo no Firestore está < 1, corrige e salva de volta
const temAtributoInvalido = Object.values(dados.atributos || {}).some(v => {
  const num = Number(v);
  return !Number.isFinite(num) || num < 1;
});
if (temAtributoInvalido) {
  console.log("🔧 Corrigindo atributos inválidos no Firestore...");
  setDoc(ref, { atributos: atributosNormalizados }, { merge: true }).catch(() => {});
}

    const combinado = {
      ...modelo,
      ...dados,
      fome: dados.fome ?? 100,
      sede: dados.sede ?? 100,
      atributos: atributosNormalizados,
      pericias: { ...modelo.pericias, ...(dados.pericias || {}) },
      habilidades: Array.isArray(dados.habilidades)
        ? dados.habilidades.map(h => {
            const condicoesProcessadas = Array.isArray(h.condicoes)
              ? h.condicoes
              : (typeof h.condicoes === 'string' && h.condicoes.trim()
                  ? [{
                      id: Date.now(),
                      titulo: "Condição 1",
                      descricao: h.condicoes,
                      dificuldade: 0,
                      janela: 0,
                      custo: 0,
                      risco: 0
                    }]
                  : []);
            return {
              dado: 1,
              tipoDano: "Aurano",
              custoPE: 0,
              imagem: "",
              ...h,
              condicoes: condicoesProcessadas,
            };
          })
        : [],
      moedas: { ...modelo.moedas, ...(dados.moedas || {}) },
      equipamentos: garantirDadoNosItens(Array.isArray(dados.equipamentos) ? dados.equipamentos : []),
      vestes: garantirDadoNosItens(Array.isArray(dados.vestes) ? dados.vestes : []),
      diversos: garantirDadoNosItens(Array.isArray(dados.diversos) ? dados.diversos : []),
      inventariosSecundarios: Array.isArray(dados.inventariosSecundarios)
        ? dados.inventariosSecundarios.map(inv => ({
            ...inv,
            itens: garantirDadoNosItens(Array.isArray(inv.itens) ? inv.itens : [])
          }))
        : [],
    };

    setFicha(combinado);
    setAtributosXP(dados.atributosXP || {});
    setPericiasXP(dados.periciasXP || {});

    const habilidadesXPCarregado = dados.habilidadesXP || {};
    setHabilidadesXP(habilidadesXPCarregado);
    // 🟢 Carrega a trava de restauração (se Mestre liberar em tempo real, o jogador vê na hora)
setRestauracaoLiberada(dados.restauracaoLiberada || false);
  } else {
    setDoc(ref, modelo);
    setFicha({ ...modelo });
  }
  setLoading(false);
}, (err) => {
  console.error("Erro carregar ficha:", err);
  setFicha({ ...modelo });
  setLoading(false);
});
      
      return () => unsub();
    }, [fichaId]);

    function setCampo(chave, valor) {
      setFicha((p) => ({ ...p, [chave]: valor }));
      dirtyFieldsRef.current[chave] = true;
    }
    // 🟣 CONFIRMAR OU ALTERAR TIPO DE AURA
async function confirmarTipoAura(tipo, modo = "manual") {
  if (auraSalvando || !fichaId) return;

  // Jogador não pode alterar uma Aura já confirmada.
  const auraTravada =
    !!ficha?.tipoAura && ficha?.tipoAuraConfirmada !== false;

if (!isMestre && auraTravada) return;
if (!tipo && !isMestre) return;

// Impede o jogador de escolher uma categoria reservada pelo Mestre.
if (!isMestre && !tiposAuraDisponiveis.includes(tipo)) {
  alert("Essa categoria de Aura não está mais disponível.");
  return;
}

  setAuraSalvando(true);

  try {
    const dadosAura = {
      tipoAura: tipo,
      tipoAuraConfirmada: !!tipo,
      tipoAuraModo: modo,
    };

    await setDoc(
      doc(db, "fichas", fichaId),
      dadosAura,
      { merge: true }
    );

    setFicha((prev) => ({
      ...prev,
      ...dadosAura,
    }));

    setAuraSorteioAtivo(false);
    setAuraPreview("");

  } catch (erro) {
    console.error("Erro ao salvar Aura:", erro);
    alert("Não foi possível salvar a Aura.");
  } finally {
    setAuraSalvando(false);
  }
}

// 🖼️ OBTER GALERIA NA ORDEM SALVA
function obterGaleriaOrdenada() {
  const imagens = ficha?.imagens || [];
  const config = ficha?.galeriaConfig || [];

  return [...imagens].sort((a, b) => {
    const ordemA =
      config.find((item) => item.url === a)?.ordem ??
      imagens.indexOf(a);

    const ordemB =
      config.find((item) => item.url === b)?.ordem ??
      imagens.indexOf(b);

    return ordemA - ordemB;
  });
}

// 🖼️ SALVAR CONFIGURAÇÃO DA GALERIA
async function salvarConfigGaleria(novaConfig) {
  setFicha((prev) => ({
    ...prev,
    galeriaConfig: novaConfig,
  }));

  await setDoc(
    doc(db, "fichas", fichaId),
    { galeriaConfig: novaConfig },
    { merge: true }
  );
}

// 🖼️ PERSONALIZAR NOME DA IMAGEM
async function salvarNomeGaleria(url, nome) {
  const config = [...(ficha.galeriaConfig || [])];

  const indice = config.findIndex((item) => item.url === url);

  if (indice >= 0) {
    config[indice] = {
      ...config[indice],
      nome: nome.trim() || "Imagem sem nome",
    };
  } else {
    config.push({
      url,
      nome: nome.trim() || "Imagem sem nome",
      ordem: ficha.imagens.indexOf(url),
    });
  }

  await salvarConfigGaleria(config);
}

// 🖼️ REORGANIZAR IMAGENS ARRASTANDO
async function reordenarGaleria(urlOrigem, urlDestino) {
  if (!urlOrigem || !urlDestino || urlOrigem === urlDestino) return;

  const imagensOrdenadas = obterGaleriaOrdenada();

  const origem = imagensOrdenadas.indexOf(urlOrigem);
  const destino = imagensOrdenadas.indexOf(urlDestino);

  if (origem < 0 || destino < 0) return;

  const novasImagens = [...imagensOrdenadas];
  const [movida] = novasImagens.splice(origem, 1);

  novasImagens.splice(destino, 0, movida);

  const configAtual = ficha.galeriaConfig || [];

  const novaConfig = novasImagens.map((url, ordem) => {
    const anterior = configAtual.find((item) => item.url === url);

    return {
      url,
      nome: anterior?.nome || `Imagem ${ordem + 1}`,
      ordem,
    };
  });

  await salvarConfigGaleria(novaConfig);
}

// 🖼️ REMOVER IMAGEM DA GALERIA
async function removerImagemGaleria(url) {
  const imagensAtuais = ficha.imagens || [];
  const indiceRemovido = imagensAtuais.indexOf(url);

  if (indiceRemovido < 0) return;

  const novasImagens = imagensAtuais.filter((imagem) => imagem !== url);

  const configAtual = (ficha.galeriaConfig || [])
    .filter((item) => item.url !== url)
    .map((item) => ({
      ...item,
      ordem: novasImagens.indexOf(item.url),
    }));

  const imagemPrincipalAtual =
    imagensAtuais[ficha.imagemPrincipalIndex || 0];

  let novoIndex = 0;

  if (novasImagens.length > 0 && imagemPrincipalAtual !== url) {
    novoIndex = Math.max(
      0,
      imagensAtuais.indexOf(imagemPrincipalAtual) -
        (indiceRemovido < (ficha.imagemPrincipalIndex || 0) ? 1 : 0)
    );

    novoIndex = Math.min(novoIndex, novasImagens.length - 1);
  }

  const novaFicha = {
    ...ficha,
    imagens: novasImagens,
    galeriaConfig: configAtual,
    imagemPrincipalIndex: novoIndex,
    imagemPersonagem: novasImagens.length
      ? novasImagens[novoIndex]
      : "",
  };

  setFicha(novaFicha);

  await setDoc(
    doc(db, "fichas", fichaId),
    {
      imagens: novasImagens,
      galeriaConfig: configAtual,
      imagemPrincipalIndex: novoIndex,
      imagemPersonagem: novaFicha.imagemPersonagem,
    },
    { merge: true }
  );
}

// 🖼️ ENVIAR IMAGEM PARA O CHAT
function enviarImagemGaleria(url, nome) {
  window.dispatchEvent(
    new CustomEvent("reqviem:enviar-imagem-chat", {
      detail: {
        url,
        nome,
      },
    })
  );
}
function setSubCampo(obj, chave, valor) {
  setFicha((p) => {
    const novoObj = { ...p[obj], [chave]: valor };
    // Apenas zera XP (localmente) se o jogador mexer manualmente
    if (obj === 'atributos') setAtributosXP(prev => ({ ...prev, [chave]: 0 }));
    if (obj === 'pericias') setPericiasXP(prev => ({ ...prev, [chave]: 0 }));
    return { ...p, [obj]: novoObj };
  });
}
// 🟢 FUNÇÃO PARA GANHAR XP AO USAR HABILIDADE
const ganharXPHabilidade = async (indice) => {
  const hab = ficha.habilidades[indice];
  if (!hab) return;
  
  const dadoAtual = Number(hab.dado) || 1;
  
  // Se já está no máximo (10), não faz nada
  if (dadoAtual >= 10) {
    console.log('⚠️ Habilidade já está no nível máximo (10)');
    return;
  }
  
  const xpKey = `hab_${indice}`;
  const xpAtual = habilidadesXP[xpKey] || 0;
  const xpGanho = 3;
  const novoXP = xpAtual + xpGanho;
  
  // Custo progressivo: nível 1→2 = 100, 2→3 = 200, 3→4 = 300...
  const xpNecessario = dadoAtual * 100;
  
  console.log(`🎯 Habilidade "${hab.nome}": ${xpAtual}/${xpNecessario} XP (+${xpGanho})`);
  
  if (novoXP >= xpNecessario) {
    // 🟢 SUBIU DE NÍVEL!
    const xpRestante = novoXP - xpNecessario;
    const novoDado = dadoAtual + 1;
    
    console.log(`⬆️ SUBIU PARA NÍVEL ${novoDado}! XP restante: ${xpRestante}`);
    
    // Atualiza XP local
    setHabilidadesXP(prev => ({ ...prev, [xpKey]: xpRestante }));
    
    // Atualiza o dado da habilidade
    atualizarHabilidade(indice, 'dado', novoDado);
    
    // Salva no Firestore
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      habilidades: ficha.habilidades.map((h, i) => 
        i === indice ? { ...h, dado: novoDado } : h
      ),
      [`habilidadesXP.hab_${indice}`]: xpRestante
    }, { merge: true });
    
    alert(`⬆️ "${hab.nome || 'Habilidade'}" subiu para o nível ${novoDado}! 🎉`);
  } else {
    // Apenas acumula XP
    setHabilidadesXP(prev => ({ ...prev, [xpKey]: novoXP }));
    
    // Salva no Firestore
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      [`habilidadesXP.hab_${indice}`]: novoXP
    }, { merge: true });
  }
};
// 🟢 VERIFICAR SE ATRIBUTO/PERÍCIA DEVE SUBIR DE NÍVEL POR XP
const verificarSubirNivel = (tipo, chave, valorAtual) => {
  const xpMap = tipo === 'atributo' ? atributosXP : periciasXP;
  const xpAtual = xpMap[chave] || 0;
  
  // Perícias: 0-100 para cada nível
  // Atributos: 100, 200, 300, 400, 500...
  const xpNecessario = tipo === 'pericia' 
    ? 100 
    : valorAtual * 100;
  
  if (xpAtual >= xpNecessario && valorAtual < 5) {
    // Sobe de nível
    const novoValor = valorAtual + 1;
    const novoXP = tipo === 'pericia' ? xpAtual - 100 : xpAtual - xpNecessario;
    
    if (tipo === 'atributo') {
      setSubCampo('atributos', chave, novoValor);
      setAtributosXP(prev => ({ ...prev, [chave]: novoXP }));
    } else {
      setSubCampo('pericias', chave, novoValor);
      setPericiasXP(prev => ({ ...prev, [chave]: novoXP }));
    }
    
    // Salva no Firestore
    const ref = doc(db, "fichas", fichaId);
    const atualizacao = {};
    atualizacao[`${tipo}s.${chave}`] = novoValor;
    atualizacao[`${tipo}sXP.${chave}`] = novoXP;
    setDoc(ref, atualizacao, { merge: true });
  }
};
    function atualizarHabilidade(i, campo, valor) {
      setFicha((p) => {
        const arr = [...(p.habilidades || [])];
        arr[i] = { ...arr[i], [campo]: valor };
        return { ...p, habilidades: arr };
      });
    }
    function removerHabilidade(i) {
      setFicha((p) => ({
        ...p,
        habilidades: p.habilidades.filter((_, idx) => idx !== i),
      }));
    }
    
    function adicionarHabilidade() {
  setFicha((p) => ({
    ...p,
    habilidades: [
      ...(p.habilidades || []),
      {
        nome: "",
        descricao: "",
        dado: 1,
        tipoDano: "Aurano",
        custoPE: 0,
        condicoes: [],
        imagem: "",
      },
    ],
  }));
}
    // 🟢 FUNÇÃO DE AVALIAÇÃO DA IA
const avaliarHabilidadeComIA = async (habilidade) => {
  setCarregandoIA(true);
  
  try {
    // Prepara os dados para enviar à IA
    const dadosParaAvaliar = {
      nome: habilidade.nome,
      descricao: habilidade.descricao,
      dado: habilidade.dado || 1,
      tipoDano: habilidade.tipoDano || "Aurano",
      custoPE: habilidade.custoPE || 0,
      condicoes: habilidade.condicoes || []
    };

const apiBase = window.location.hostname === "localhost" 
  ? "http://localhost:5000" 
  : "https://reqviem.onrender.com";

    const response = await fetch(`${apiBase}/api/avaliar-habilidade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dadosParaAvaliar)
    });

    if (!response.ok) throw new Error("Erro na avaliação");
    
    const resultado = await response.json();
    setAvaliacaoIA(resultado);
    return resultado;
    
  } catch (error) {
    console.error("Erro ao avaliar habilidade:", error);
    
    // Fallback: avaliação local básica se a IA falhar
    const avaliacaoLocal = avaliarHabilidadeLocal(habilidade);
    setAvaliacaoIA(avaliacaoLocal);
    return avaliacaoLocal;
    
  } finally {
    setCarregandoIA(false);
  }
};
// 🟢 AVALIAÇÃO LOCAL (FALLBACK) - VERSÃO CORRIGIDA E RIGOROSA
const avaliarHabilidadeLocal = (habilidade) => {
  // Calcula poder base
  const poderBase = calcularPoderBase(habilidade);
  
  // Calcula nível de restrição
  const nivelRestricao = calcularNivelRestricao(habilidade.condicoes || []);
  
  // Fator de restrição: 0 restrições = fator 1.0, muitas = fator 0.15
  const fatorRestricao = Math.max(0.15, 1 - (nivelRestricao / 8));
  const poderEfetivo = poderBase * fatorRestricao;
  
  // Limite máximo
  const limiteMaximo = 3;
  const percentual = Math.min((poderEfetivo / limiteMaximo) * 100, 200);
  
  let status, mensagem, sugestoes = [];
  
  if (nivelRestricao === 0 && poderBase > 5) {
    status = "Muito Desequilibrada 🔴🔴";
    mensagem = "Habilidade extremamente forte SEM nenhuma condição! Adicione restrições severas.";
    sugestoes = [
      "Adicione pelo menos 2 condições severas",
      "Condições como 'só funciona 1 vez por dia' ajudam muito",
      "Riscos como 'chance de perder a própria vida' são poderosos balanceadores"
    ];
  } else if (percentual <= 40) {
    status = "Perfeitamente Equilibrada ✅✅";
    mensagem = "Excelente! As restrições controlam perfeitamente o poder da habilidade.";
  } else if (percentual <= 70) {
    status = "Bem Equilibrada ✅";
    mensagem = "A habilidade está bem balanceada com as restrições atuais.";
  } else if (percentual <= 100) {
    status = "Equilibrada ✅";
    mensagem = "A habilidade está dentro do limite aceitável.";
  } else if (percentual <= 130) {
    status = "Pouco Equilibrada ⚠️";
    mensagem = "A habilidade está um pouco acima do ideal. Considere adicionar mais condições.";
    sugestoes = [
      "Adicione condições de dificuldade (ex: requer concentração)",
      "Restrinja o uso (ex: só funciona à noite)",
      "Adicione um custo (ex: consome 5 PE adicionais)"
    ];
  } else if (percentual <= 180) {
    status = "Desequilibrada 🔴";
    mensagem = "Habilidade muito forte para as restrições atuais. Precisa de mais limitações.";
    sugestoes = [
      "Adicione múltiplas condições severas",
      "Condições com risco de vida são as mais eficazes",
      "Reduza o dado de dano ou poder base"
    ];
  } else {
    status = "Extremamente Desequilibrada 🔴🔴";
    mensagem = "Esta habilidade quebra completamente o jogo! Necessita de restrições extremas.";
    sugestoes = [
      "Adicione uma condição de 'risco de morte' (nível 5)",
      "Restrinja para '1 uso por dia' ou menos",
      "Adicione custo de vida/sangue",
      "Considere reduzir drasticamente o poder base"
    ];
  }
  
  return {
    poderBase: Math.min(poderBase, 10),
    restricoes: Math.min(nivelRestricao, 10),
    percentual: Math.min(percentual, 200),
    status,
    mensagem,
    sugestoes
  };
};

// 🟢 NOVA FUNÇÃO: Calcular nível de restrição
const calcularNivelRestricao = (condicoes) => {
  if (!condicoes || condicoes.length === 0) return 0;
  
  return condicoes.reduce((total, cond) => {
    return total + (
      (cond.dificuldade || 0) * 0.3 +
      (cond.janela || 0) * 0.5 +
      (cond.custo || 0) * 0.4 +
      (cond.risco || 0) * 0.6
    );
  }, 0);
};

// 🟢 CALCULAR PODER BASE - VERSÃO RIGOROSA
const calcularPoderBase = (habilidade) => {
  let poder = 0;
  
  const descLower = (habilidade.descricao || "").toLowerCase();
  const nomeLower = (habilidade.nome || "").toLowerCase();
  
  // Peso do dado (1-10)
  poder += (Number(habilidade.dado) || 1) * 0.5;
  
  // Tipo de dano
  const danosFortes = ["Aurano", "Psíquico", "Tóxico", "Térmico"];
  if (danosFortes.includes(habilidade.tipoDano)) poder += 1.5;
  
  // Custo de PE
  poder -= (Number(habilidade.custoPE) || 0) * 0.15;
  
  // 🔴 PODER ABSOLUTO
  if (descLower.includes("mata instantaneamente") || 
      descLower.includes("morte instantânea") ||
      descLower.includes("mata qualquer") ||
      descLower.includes("matar tudo") ||
      (descLower.includes("todos os inimigos") && descLower.includes("mata"))) {
    poder += 8;
  }
  
  // 🔴 MORTE GARANTIDA
  if (descLower.includes("morte certa") || 
      descLower.includes("mata na hora") ||
      descLower.includes("sem chance de defesa") ||
      descLower.includes("impossível de sobreviver")) {
    poder += 7;
  }
  
  // 🔴 DANO EM ÁREA MASSIVO
  if ((descLower.includes("todos") || descLower.includes("todos os inimigos")) && 
      (descLower.includes("dano") || descLower.includes("mata") || descLower.includes("destrói"))) {
    poder += 5;
  }
  
  // 🔴 INVENCIBILIDADE
  if (descLower.includes("invencível") || 
      descLower.includes("imune a tudo") ||
      (descLower.includes("nada pode") && descLower.includes("atingir")) ||
      descLower.includes("invulnerável")) {
    poder += 6;
  }
  
  // 🟠 PODERES MUITO FORTES
  if (descLower.includes("controla") && descLower.includes("mente")) poder += 4;
  if (descLower.includes("controla") && descLower.includes("tempo")) poder += 5;
  if (descLower.includes("controla") && descLower.includes("realidade")) poder += 6;
  if (descLower.includes("teleporte")) poder += 2;
  if (descLower.includes("invisível") || descLower.includes("invisibilidade")) poder += 2;
  if (descLower.includes("cura") && descLower.includes("tudo")) poder += 3;
  if (descLower.includes("ressuscita")) poder += 5;
  if (descLower.includes("paralisa")) poder += 2;
  
  // 🟡 DANO MODERADO
  if (descLower.includes("dano massivo") || descLower.includes("dano devastador")) poder += 4;
  if (descLower.includes("dano alto") || descLower.includes("dano grande")) poder += 3;
  if (descLower.includes("explosão")) poder += 2;
  if (descLower.includes("corte profundo")) poder += 2;
  
  // 🟢 DEFESAS
  if (descLower.includes("escudo") || descLower.includes("defesa")) poder += 1;
  if (descLower.includes("barreira")) poder += 1.5;
  
  // 🔴 ANÁLISE DO NOME
  if (nomeLower.includes("morte") || nomeLower.includes("destruição")) poder += 3;
  if (nomeLower.includes("juízo final") || nomeLower.includes("apocalipse")) poder += 5;
  if (nomeLower.includes("deus") || nomeLower.includes("divino")) poder += 4;
  
  return Math.max(0, poder);
};

// 🟢 REMOVA a função calcularRestricoesTotais antiga se existir
// e use apenas calcularNivelRestricao no lugar

// 🟢 FUNÇÕES PARA CONDIÇÕES
const adicionarCondicao = (habilidadeIndex) => {
  setFicha((p) => {
    const habilidades = [...p.habilidades];
    const condicoes = habilidades[habilidadeIndex].condicoes || [];
    habilidades[habilidadeIndex] = {
      ...habilidades[habilidadeIndex],
      condicoes: [
        ...condicoes,
        {
          id: Date.now(),
          titulo: `Condição ${condicoes.length + 1}`,
          descricao: "",
          dificuldade: 0,
          janela: 0,
          custo: 0,
          risco: 0
        }
      ]
    };
    return { ...p, habilidades };
  });
};

const atualizarCondicao = (habilidadeIndex, condicaoId, campo, valor) => {
  setFicha((p) => {
    const habilidades = [...p.habilidades];
    const condicoes = [...(habilidades[habilidadeIndex].condicoes || [])];
    const idx = condicoes.findIndex(c => c.id === condicaoId);
    if (idx !== -1) {
      condicoes[idx] = { ...condicoes[idx], [campo]: valor };
      habilidades[habilidadeIndex] = { ...habilidades[habilidadeIndex], condicoes };
    }
    return { ...p, habilidades };
  });
};

const removerCondicao = (habilidadeIndex, condicaoId) => {
  setFicha((p) => {
    const habilidades = [...p.habilidades];
    const condicoes = (habilidades[habilidadeIndex].condicoes || [])
      .filter(c => c.id !== condicaoId)
      .map((c, i) => ({ ...c, titulo: `Condição ${i + 1}` }));
    habilidades[habilidadeIndex] = { ...habilidades[habilidadeIndex], condicoes };
    return { ...p, habilidades };
  });
};

// 🟢 Verificar se alguma habilidade restringe outras
const temRestricaoHabilidades = () => {
  return ficha.habilidades.some(h => 
    (h.condicoes || []).some(c => 
      c.descricao?.toLowerCase().includes("não pode ter outras habilidades") ||
      c.descricao?.toLowerCase().includes("única habilidade") ||
      c.descricao?.toLowerCase().includes("sacrifica outras habilidades")
    )
  );
};

// 🟢 FUNÇÃO PARA SALVAR AVALIAÇÃO DO MESTRE (TREINAMENTO DA IA)
const salvarAvaliacaoMestre = async (habilidade, avaliacaoFinal) => {
  if (!isMestre) return;
  
  try {
    const apiBase = window.location.hostname === "localhost" 
      ? "http://localhost:5000" 
      : "https://reqviem.onrender.com";
      
    await fetch(`${apiBase}/api/salvar-avaliacao`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fichaId,
        habilidade: {
          nome: habilidade.nome,
          descricao: habilidade.descricao,
          dado: habilidade.dado,
          tipoDano: habilidade.tipoDano,
          custoPE: habilidade.custoPE,
          condicoes: habilidade.condicoes
        },
        avaliacaoMestre: avaliacaoFinal,
        timestamp: new Date().toISOString(),
        mestreEmail: user?.email
      })
    });
    
    console.log("✅ Avaliação do mestre salva para treinamento");
  } catch (error) {
    console.error("Erro ao salvar avaliação:", error);
  }
};

// 🟢 FUNÇÃO DE ANÁLISE AUTOMÁTICA DE DESCRIÇÕES
const analisarDescricaoComIA = (habilidade) => {
  const condicoes = habilidade.condicoes || [];
  
  const novasCondicoes = condicoes.map(cond => {
    const desc = (cond.descricao || "").toLowerCase();
    let dificuldade = cond.dificuldade;
    let janela = cond.janela;
    let custo = cond.custo;
    let risco = cond.risco;
    
    // Só sugere se o mestre não definiu manualmente
    if (dificuldade === 0 && janela === 0 && custo === 0 && risco === 0) {
      // Análise de dificuldade
      if (desc.includes("50 pulos") || desc.includes("100 flexões") || desc.includes("correr 10km")) dificuldade = 4;
      else if (desc.includes("concentração") || desc.includes("meditar") || desc.includes("foco")) dificuldade = 2;
      else if (desc.includes("gritar") || desc.includes("falar") || desc.includes("palavra")) dificuldade = 1;
      
      // Análise de janela
      if (desc.includes("eclipse") || desc.includes("lua cheia") || desc.includes("alinhamento")) janela = 5;
      else if (desc.includes("noite") || desc.includes("escuridão") || desc.includes("meia-noite")) janela = 3;
      else if (desc.includes("dia") || desc.includes("manhã") || desc.includes("amanhecer")) janela = 2;
      else if (desc.includes("uma vez por") || desc.includes("1 vez por")) janela = 4;
      
      // Análise de custo
      if (desc.includes("vida") || desc.includes("sangue") || desc.includes("morte") || desc.includes("alma")) custo = 5;
      else if (desc.includes("energia") || desc.includes("cansaço") || desc.includes("exaustão")) custo = 3;
      else if (desc.includes("pe") || desc.includes("aura") || desc.includes("nen")) custo = 2;
      
      // Análise de risco
      if (desc.includes("chance de morrer") || desc.includes("morte certa") || desc.includes("sacrifício")) risco = 5;
      else if (desc.includes("pode falhar") || desc.includes("chance de") || desc.includes("probabilidade")) risco = 3;
      else if (desc.includes("dano colateral") || desc.includes("aliados") || desc.includes("inocentes")) risco = 2;
    }
    
    return { ...cond, dificuldade, janela, custo, risco };
  });
  
  return novasCondicoes;
};
// 🟢 FUNÇÃO PARA GERAR HABILIDADE COMPLETA COM IA
const gerarHabilidadeCompleta = async () => {
  setGerandoHabilidade(true);
  
  try {
    const apiBase = window.location.hostname === "localhost" 
      ? "http://localhost:5000" 
      : "https://reqviem.onrender.com";

    const response = await fetch(`${apiBase}/api/gerar-habilidade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipoAura: ficha.tipoAura || "Desconhecido" })
    });

    if (!response.ok) throw new Error("Erro na geração");
    
    const habilidadeGerada = await response.json();
    
    // Adiciona a habilidade gerada
    setFicha((p) => ({
      ...p,
      habilidades: [
        ...(p.habilidades || []),
        {
          nome: habilidadeGerada.nome || "Nova Habilidade",
          descricao: habilidadeGerada.descricao || "",
          dado: habilidadeGerada.dado || 3,
          tipoDano: habilidadeGerada.tipoDano || "Aurano",
          custoPE: habilidadeGerada.custoPE || 5,
          condicoes: habilidadeGerada.condicoes || [],
          imagem: ""
        }
      ]
    }));
    
    // Expande a nova habilidade
    setHabilidadeExpandida(ficha.habilidades.length);
    
    // Avalia automaticamente
    if (habilidadeGerada) {
      await avaliarHabilidadeComIA({
        nome: habilidadeGerada.nome,
        descricao: habilidadeGerada.descricao,
        dado: habilidadeGerada.dado || 3,
        tipoDano: habilidadeGerada.tipoDano || "Aurano",
        custoPE: habilidadeGerada.custoPE || 5,
        condicoes: habilidadeGerada.condicoes || []
      });
    }
    
  } catch (error) {
    console.error("Erro ao gerar habilidade:", error);
    alert("Erro ao gerar habilidade. Tente novamente.");
  } finally {
    setGerandoHabilidade(false);
  }
};

// 🟢 FUNÇÃO PARA GERAR CAMPO ESPECÍFICO COM IA
const gerarCampoComIA = async (habilidadeIndex, campo) => {
  setGerandoHabilidade(true);
  
  try {
    const hab = ficha.habilidades[habilidadeIndex];
    if (!hab) return;
    
    const apiBase = window.location.hostname === "localhost" 
      ? "http://localhost:5000" 
      : "https://reqviem.onrender.com";

    const response = await fetch(`${apiBase}/api/gerar-campo-habilidade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campo,
        habilidadeAtual: {
          nome: hab.nome,
          descricao: hab.descricao,
          dado: hab.dado,
          tipoDano: hab.tipoDano,
          custoPE: hab.custoPE,
          condicoes: hab.condicoes
        },
        tipoAura: ficha.tipoAura || "Desconhecido"
      })
    });

    if (!response.ok) throw new Error("Erro na geração");
    
    const resultado = await response.json();
    
    if (campo === "condicoes") {
      // Adiciona condições geradas
      atualizarHabilidade(habilidadeIndex, "condicoes", resultado.condicoes || []);
    } else if (campo === "nome_descricao") {
      atualizarHabilidade(habilidadeIndex, "nome", resultado.nome || hab.nome);
      atualizarHabilidade(habilidadeIndex, "descricao", resultado.descricao || hab.descricao);
    } else {
      atualizarHabilidade(habilidadeIndex, campo, resultado.valor || resultado[campo]);
    }
    
  } catch (error) {
    console.error(`Erro ao gerar campo ${campo}:`, error);
    alert(`Erro ao gerar ${campo}. Tente novamente.`);
  } finally {
    setGerandoHabilidade(false);
  }
};
                function adicionarItem(tipo) {
  setFicha((p) => ({
    ...p,
    [tipo]: [
      ...(p[tipo] || []),
      {
        _uid: `it_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        quantidade: 1,
        nome: "",
        descricao: "",
        nomeOriginal: "",
        durabilidade: 100,
        imagem: "",
        dado: 1,
        tipoDano: "Nenhum",
        consumivel: "Nenhum",
        consumivelValor: 0,
        insumivel: "Nenhum",
        insumivelValor: 0,
        consumivelPercentual: 100,
        // 🟢 NOVOS CAMPOS
        isComida: false,
        isBebida: false,
        recuperacaoFome: 0,
        recuperacaoSede: 0,
        validadeDias: 15,
      },
    ],
  }));
}

    function atualizarItem(tipo, i, campo, valor) {
      setFicha((p) => {
        const arr = [...(p[tipo] || [])];
        arr[i] = { ...arr[i], [campo]: valor };
        return { ...p, [tipo]: arr };
      });
    }
    function removerItem(tipo, i) {
      setFicha((p) => ({
        ...p,
        [tipo]: p[tipo].filter((_, idx) => idx !== i),
      }));
    }
  const moverItemCategoria = async (categoriaAtual, index, direcao) => {
    const categorias = ['equipamentos', 'vestes', 'diversos'];
    let idxAtual = categorias.indexOf(categoriaAtual);
    let novoIdx = idxAtual + direcao;

    if (novoIdx < 0) novoIdx = categorias.length - 1;
    if (novoIdx >= categorias.length) novoIdx = 0;

    const categoriaDestino = categorias[novoIdx];
    const item = ficha[categoriaAtual][index];
    const novosItensOrigem = ficha[categoriaAtual].filter((_, i) => i !== index);
    const novosItensDestino = [...(ficha[categoriaDestino] || []), item];

    setFicha(p => ({
      ...p,
      [categoriaAtual]: novosItensOrigem,
      [categoriaDestino]: novosItensDestino
    }));

    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      [categoriaAtual]: novosItensOrigem,
      [categoriaDestino]: novosItensDestino
    }, { merge: true });
  };

function moverItem(tipo, i, direcao) {
  setFicha((p) => {
    const arr = [...(p[tipo] || [])];
    const destino = i + direcao;
    if (destino < 0 || destino >= arr.length) return p;
    const [movido] = arr.splice(i, 1);
    arr.splice(destino, 0, movido);
    return { ...p, [tipo]: arr };
  });
  // Salva no Firestore depois do setState
  setTimeout(async () => {
    const novaFicha = fichaRef.current;
    if (!novaFicha) return;
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, { [tipo]: novaFicha[tipo] }, { merge: true });
  }, 50);
}
    
    // Adicione estas funções após as funções de item existentes

const rolarDadoItem = (item) => {
  const quantidade = dadoQuantidade || 1;
  const lados = dadoLados || 20;
  const mod = dadoModificador || 0;
  
  const rolagens = [];
  let total = 0;
  
  for (let i = 0; i < quantidade; i++) {
    const valor = Math.floor(Math.random() * lados) + 1;
    rolagens.push(valor);
    total += valor;
  }
  
  total += mod;
  
  const resultado = {
    item: item.nome,
    quantidade,
    lados,
    mod,
    rolagens,
    total,
    formula: `${quantidade}d${lados}${mod >= 0 ? '+' : ''}${mod}`
  };
  
  setResultadoDado(resultado);
};

const abrirModalDado = (item, tipo) => {
  setItemSelecionadoParaDado({ ...item, tipo });
  setItemDadoModalOpen(true);
};
// SALVAMENTO INDEPENDENTE DE VEÍCULOS E IMÓVEIS
async function salvarListaEspecial(campo, lista) {
  try {
    // Garante que todos os veículos e imóveis tenham identificador único.
    const listaComIds = (Array.isArray(lista) ? lista : []).map(
      (item, index) => ({
        ...item,

        _uid:
          item._uid ||
          `${Date.now()}_${index}_${Math.random().toString(36).slice(2, 9)}`,

        situacao: item.situacao || "proprio"
      })
    );

    setFicha((prev) => ({
      ...prev,
      [campo]: listaComIds
    }));

    await setDoc(
      doc(db, "fichas", fichaId),
      { [campo]: listaComIds },
      { merge: true }
    );

  } catch (erro) {
    console.error(`Erro ao salvar ${campo}:`, erro);
    alert(`Erro ao salvar ${campo}.`);
  }
}
async function atualizarItemEspecial(campo, index, propriedade, valor) {
  const lista = [...(ficha?.[campo] || [])];

  if (!lista[index]) return;

  lista[index] = {
    ...lista[index],
    [propriedade]: valor
  };

  // Uma alteração manual passa a ser o novo ponto de referência.
  if (
    propriedade === "durabilidade" ||
    propriedade === "combustivel"
  ) {
    delete lista[index].__desgasteBase;
  }

  // Mudanças na economia não devem cobrar períodos anteriores à configuração.
  if (propriedade === "economia") {
    delete lista[index].__economiaIndice;
  }

  await salvarListaEspecial(campo, lista);
}
// UPLOAD DE IMAGENS DOS VEÍCULOS E IMÓVEIS

async function enviarImagemEspecial(file) {
  if (!file) return null;

  if (!file.type.startsWith("image/")) {
    alert("Selecione um arquivo de imagem válido.");
    return null;
  }

  if (file.size > 32 * 1024 * 1024) {
    alert("A imagem deve ter no máximo 32 MB.");
    return null;
  }

  const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";

  const formData = new FormData();
  formData.append("image", file);

  try {
    const resposta = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      {
        method: "POST",
        body: formData
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.success) {
      throw new Error(
        resultado.error?.message || "Falha no ImgBB."
      );
    }

    return resultado.data.display_url || resultado.data.url;

  } catch (erro) {
    console.error("Erro no upload especial:", erro);
    alert("Não foi possível enviar a imagem. Verifique o ImgBB.");
    return null;
  }
}

async function salvarFicha() {
  if (!fichaId) return alert("FichaId inválido.");
  setSaving(true);
  try {
    const ref = doc(db, "fichas", fichaId);

    // 🟢 Garante que "Bolso" sempre exista antes de salvar
    const carteirasFinal = Array.isArray(ficha.carteiras)
      ? ficha.carteiras.some((c) => c.nome === "Bolso")
        ? ficha.carteiras
        : [{ nome: "Bolso", valor: 0 }, ...ficha.carteiras]
      : [{ nome: "Bolso", valor: 0 }];

    const toSave = {
      ...ficha,
      carteiras: carteirasFinal,
      atributos: Object.fromEntries(
        Object.entries(ficha.atributos || {}).map(([k, v]) => [
          k,
          Math.max(1, Math.min(Number(v || 1), 5)),
        ])
      ),
      pericias: Object.fromEntries(
        Object.entries(ficha.pericias || {}).map(([k, v]) => [
          k,
          Math.min(Number(v || 0), 5),
        ])
      ),
      moedas: Number(ficha.moedas || 0),
      atributosXP: atributosXP,
      periciasXP: periciasXP,
      habilidadesXP: habilidadesXP,
    };
    await setDoc(ref, toSave, { merge: true });
    dirtyFieldsRef.current = {};
    alert("Ficha salva com sucesso!");
  } catch (err) {
    console.error(err);
    alert("Erro ao salvar.");
  } finally {
    setSaving(false);
  }
}
  // 🟢 FUNÇÃO DE BACKUP (DOWNLOAD JSON)
  const handleBackup = () => {
    if (!ficha) return;

    // Monta o nome do arquivo: nomepersonagem_ddmmaaaa.json
    const hoje = new Date();
    const dia = String(hoje.getDate()).padStart(2, '0');
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const ano = hoje.getFullYear();
    const nomeArquivo = `${(ficha.nome || 'personagem').replace(/\s+/g, '_')}_${dia}${mes}${ano}.json`;

    // Cria o JSON (pode excluir campos internos como dono, mas manteremos tudo)
    const dadosBackup = { ...ficha };
    // Remove campos que não precisam ser persistidos no backup (opcional)
    delete dadosBackup.dono;

    const blob = new Blob([JSON.stringify(dadosBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 🟢 FUNÇÃO DE RESTAURAÇÃO (UPLOAD JSON)
  const handleRestore = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const texto = await file.text();
        const dados = JSON.parse(texto);

        // Validação básica: precisa ter atributos e pericias
        if (!dados.atributos || !dados.pericias) {
          alert('❌ Arquivo inválido! O JSON não contém os campos "atributos" ou "pericias".');
          return;
        }

        // 🟢 GARANTE QUE O "BOLSO" EXISTA MESMO EM BACKUPS ANTIGOS
        if (!dados.carteiras || !Array.isArray(dados.carteiras)) {
          dados.carteiras = [{ nome: "Bolso", valor: 0 }];
        } else if (!dados.carteiras.some(c => c.nome === "Bolso")) {
          dados.carteiras = [{ nome: "Bolso", valor: 0 }, ...dados.carteiras];
        }

        if (!window.confirm('⚠️ Isso substituirá TODOS os dados atuais da ficha. Continuar?')) {
          return;
        }

        // Atualiza o estado local
        setFicha(prev => ({ ...prev, ...dados }));

        // Salva no Firestore (substitui o documento, sem merge)
        const ref = doc(db, "fichas", fichaId);
        await setDoc(ref, dados); // sem merge → substituição completa

        alert('✅ Ficha restaurada com sucesso!');
      } catch (err) {
        console.error(err);
        alert('❌ Erro ao ler o arquivo. Verifique se é um JSON válido.');
      }
    };
    input.click();
  };

    async function handleUploadImagem(e) {
    const file = e.target.files?.[0];
    if (!file || !fichaId) return;

    if ((ficha.imagens?.length || 0) >= 5) {
      alert("Limite máximo de 5 imagens atingido.");
      return;
    }

    const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";
    const fd = new FormData();
    fd.append("image", file);

    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!data?.success) throw new Error("Falha no upload");

      const novasImagens = [...(ficha.imagens || []), data.data.url];

      const novoIndex =
        ficha.imagens?.length === 0 ? 0 : ficha.imagemPrincipalIndex || 0;

      const novaFicha = {
        ...ficha,
        imagens: novasImagens,
        imagemPrincipalIndex: novoIndex,
        imagemPersonagem: novasImagens[novoIndex],
      };

      setFicha(novaFicha);

      const ref = doc(db, "fichas", fichaId);
      await setDoc(ref, novaFicha, { merge: true });

    } catch (err) {
      alert("Erro no upload: " + err.message);
    }
  }


  const consumirItem = async (categoria, index, item) => {
    if (!ficha) return;
    let atualizacoes = {};
    let mensagem = "";

    // 🟢 1. Lógica de Comida / Bebida
    if (item.isComida || item.isBebida) {
      const campo = item.isComida ? 'fome' : 'sede';
      const valorRecuperado = item.isComida ? (Number(item.recuperacaoFome) || 0) : (Number(item.recuperacaoSede) || 0);
      const valorAtual = ficha[campo] ?? 100;
      const novoValor = Math.min(100, valorAtual + valorRecuperado);
      atualizacoes[campo] = novoValor;
      mensagem = `Você consumiu ${item.nome} e recuperou ${valorRecuperado}% de ${item.isComida ? 'Fome' : 'Sede'}!`;
    } 
    // 🟢 2. Lógica de Consumível P.V / P.E
    else if (item.consumivel && item.consumivel !== "Nenhum") {
      const percentual = Number(item.consumivelPercentual) || 100;
      
      if (item.consumivel === "PV") {
        const maxPV = 100 + ((Number(ficha.atributos?.constituicao) || 0) + (Number(ficha.pericias?.sobrevivencia) || 0)) * 10;
        const cura = Math.ceil(maxPV * (percentual / 100));
        const novoPV = Math.min(maxPV, (ficha.pontosVida || 0) + cura);
        atualizacoes.pontosVida = novoPV;
        mensagem = `Você usou ${item.nome} e recuperou ${cura} PV! (${percentual}% do máximo)`;
      } 
      else if (item.consumivel === "PE") {
        const maxPE = 10 + ((Number(ficha.atributos?.vontade) || 0) + (Number(ficha.pericias?.aura) || 0)) * 5;
        const cura = Math.ceil(maxPE * (percentual / 100));
        const novoPE = Math.min(maxPE, (ficha.pontosEnergia || 0) + cura);
        atualizacoes.pontosEnergia = novoPE;
        mensagem = `Você usou ${item.nome} e recuperou ${cura} PE! (${percentual}% do máximo)`;
      }
    } else {
      return; // Não é consumível
    }

    // Aplica as atualizações (PV, PE, Fome ou Sede)
    await setDoc(doc(db, "fichas", fichaId), atualizacoes, { merge: true });
    setFicha(prev => ({ ...prev, ...atualizacoes }));

    // 🟢 3. LÓGICA UNIFICADA DE USOS (RODA PRA COMIDA E PRA POÇÃO)
    const usosTotais = Number(item.usosTotais) || 0;
    let novosItens;

    if (usosTotais > 0) {
      const custoDurabilidade = 100 / usosTotais;
      const novaDurabilidade = (item.durabilidade ?? 100) - custoDurabilidade;

      if (novaDurabilidade <= 0) {
        if (item.sumirAoConsumir !== false) {
          // Item quebra e desaparece (ou reduz a quantidade)
          const novaQtd = (item.quantidade || 1) - 1;
          if (novaQtd > 0) {
            novosItens = ficha[categoria].map((it, idx) => 
              idx === index ? { ...it, quantidade: novaQtd, durabilidade: 100 } : it
            );
            mensagem += `\n🔧 Um dos itens quebrou! Ainda restam ${novaQtd} na pilha.`;
          } else {
            novosItens = ficha[categoria].filter((_, idx) => idx !== index);
            mensagem += `\n💥 O item foi totalmente consumido e desapareceu!`;
          }
        } else {
          // Fica no inventário mas com 0% de durabilidade
          novosItens = ficha[categoria].map((it, idx) => 
            idx === index ? { ...it, durabilidade: 0 } : it
          );
          mensagem += `\n⚠️ O item chegou a 0% de durabilidade e precisa ser reparado!`;
        }
      } else {
        // Ainda tem durabilidade
        novosItens = ficha[categoria].map((it, idx) => 
          idx === index ? { ...it, durabilidade: novaDurabilidade } : it
        );
        mensagem += `\n🔧 Durabilidade restante: ${novaDurabilidade.toFixed(1)}%`;
      }
    } else {
      // Lógica antiga: reduz a quantidade direto (1 uso = 1 unidade)
      const novaQtd = (item.quantidade || 1) - 1;
      if (novaQtd > 0) {
        novosItens = ficha[categoria].map((it, idx) => idx === index ? { ...it, quantidade: novaQtd } : it);
      } else {
        novosItens = ficha[categoria].filter((_, idx) => idx !== index);
      }
    }

    await setDoc(doc(db, "fichas", fichaId), { [categoria]: novosItens }, { merge: true });
    setFicha(prev => ({ ...prev, [categoria]: novosItens }));
    
    alert(mensagem);
  };
// Função para abrir o modal de defeitos e carregar existentes
const abrirModalDefeitos = () => {
  if (ficha?.defeitos) {
    const defeitosArray = ficha.defeitos.split('; ').filter(d => d.trim() !== '');
    setDefeitosSelecionados(defeitosArray);
  } else {
    setDefeitosSelecionados([]);
  }
  setModalDefeitosOpen(true);
};

useEffect(() => {
  const garantirBolso = async () => {
    if (!ficha) return;

    const carteirasAtuais = Array.isArray(ficha.carteiras) ? ficha.carteiras : [];
    const temBolso = carteirasAtuais.some((c) => c.nome === "Bolso");

    if (!temBolso) {
      // 🟢 Adiciona "Bolso" com saldo 0 SEM apagar as outras
      const novasCarteiras = [{ nome: "Bolso", valor: 0 }, ...carteirasAtuais];
      setCarteiras(novasCarteiras);

      // Persiste só se tivermos fichaId (evita erro antes do load)
      if (fichaId) {
        try {
          await setDoc(
            doc(db, "fichas", fichaId),
            { carteiras: novasCarteiras },
            { merge: true }
          );
        } catch (e) {
          console.warn("⚠️ Falha ao persistir Bolso:", e);
        }
      }
    } else {
      // 🟢 Já tem Bolso → usa como está, preserva saldo
      setCarteiras(carteirasAtuais);
    }
  };

  garantirBolso();
}, [ficha?.carteiras, fichaId]);
// 🟢 CARREGAR INVENTÁRIOS SECUNDÁRIOS
useEffect(() => {
  if (ficha?.inventariosSecundarios) {
    setInventariosSecundarios(ficha.inventariosSecundarios);
  }
}, [ficha?.inventariosSecundarios]);

// 🟢 CARREGAR ANOTAÇÕES
useEffect(() => {
  if (ficha?.anotacoes) {
    // Tenta parsear como JSON (novo formato) ou texto simples (antigo)
    try {
      const parsed = JSON.parse(ficha.anotacoes);
      if (Array.isArray(parsed)) {
        setAnotacoesSalvos(parsed);
      } else {
        setAnotacoesSalvos([{ titulo: "Anotação", texto: ficha.anotacoes || "" }]);
      }
    } catch {
      setAnotacoesSalvos([{ titulo: "Anotação", texto: ficha.anotacoes || "" }]);
    }
  }
if (ficha?.backgroundCapitulos) {
  try {
    const parsed = JSON.parse(ficha.backgroundCapitulos);
    if (Array.isArray(parsed)) {
      setBackgroundCapitulos(parsed);
    }
  } catch {
    setBackgroundCapitulos([]);
  }
} else if (ficha?.background) {
  try {
    const parsed = JSON.parse(ficha.background);
    if (Array.isArray(parsed)) {
      setBackgroundCapitulos(parsed);
    } else {
      setBackgroundCapitulos([{ titulo: "Capítulo 1", texto: ficha.background || "" }]);
    }
  } catch {
    setBackgroundCapitulos([{ titulo: "Capítulo 1", texto: ficha.background || "" }]);
  }
}
}, [ficha]);

// 🟢 Carregar defeitos ao carregar a ficha
useEffect(() => {
  if (ficha?.defeitos) {
    const defeitosArray = ficha.defeitos.split('; ').filter(d => d.trim() !== '');
    setDefeitosSelecionados(defeitosArray);
  }
}, [ficha?.defeitos]);

// 🟢 OUVIR EVENTO DE COMPRA PARA LIMPAR TRAVAS E ACEITAR O ITEM DA LOJA
useEffect(() => {
  const handleItemComprado = (e) => {
    const { fichaId: fId, categoria } = e.detail;
    if (fId === fichaId) {
      // Limpa a trava local para que o item vindo do Firestore seja aplicado
      delete dirtyFieldsRef.current[categoria];
    }
  };
  window.addEventListener('itemComprado', handleItemComprado);
  return () => window.removeEventListener('itemComprado', handleItemComprado);
}, [fichaId]);

// Carregar lista de jogadores para transferência (COM TIPO FICHA E AURA)
useEffect(() => {
  const carregarJogadores = async () => {
    if (!fichaId) return;
    
    const col = collection(db, "fichas");
    const snapshot = await getDocs(col);
    const jogadores = [];
    
    // Adiciona SI MESMO primeiro
    const fichaAtual = await getDoc(doc(db, "fichas", fichaId));
    if (fichaAtual.exists()) {
      const dados = fichaAtual.data();
      jogadores.push({
        id: fichaId,
        nome: dados.nome || "Você mesmo",
        carteiras: dados.carteiras || [],
        tipoFicha: dados.tipoFicha || "PJ",
        tipoAura: dados.tipoAura || null,
        equipamentos: dados.equipamentos || [],
        vestes: dados.vestes || [],
        diversos: dados.diversos || [],
      });
    }
    
    // Adiciona os outros jogadores
    snapshot.forEach((doc) => {
      if (doc.id !== fichaId) {
        const dados = doc.data();
        jogadores.push({
          id: doc.id,
          nome: dados.nome || doc.id,
          carteiras: dados.carteiras || [],
          tipoFicha: dados.tipoFicha || "PJ",
          tipoAura: dados.tipoAura || null,
          equipamentos: dados.equipamentos || [],
          vestes: dados.vestes || [],
          diversos: dados.diversos || [],
        });
      }
    });
    
    setListaJogadores(jogadores);
  };
  
  if (modalTransferenciaOpen || modalTransferirItemOpen) {
    carregarJogadores();
  }
}, [fichaId, modalTransferenciaOpen, modalTransferirItemOpen]);
// 🟢 Função para realizar transferência - VERSÃO COM EMOJIS E CORREÇÕES
const realizarTransferencia = async () => {
  if (!jogadorSelecionado || !carteiraOrigem || !carteiraDestino || valorTransferencia <= 0) {
    alert("⚠️ Preencha todos os campos para transferir!");
    return;
  }
  
  if (jogadorSelecionado === fichaId && carteiraOrigem === carteiraDestino) {
    alert("⚠️ A carteira de origem e destino são iguais! Escolha outra.");
    return;
  }

  const carteiraOrig = carteiras.find(c => c.nome === carteiraOrigem);
  if (!carteiraOrig || carteiraOrig.valor < valorTransferencia) {
    alert("❌ Saldo insuficiente na carteira de origem!");
    return;
  }
  
  try {
    // 🟢 CASO 1: Transferência entre carteiras do MESMO personagem (self)
    if (jogadorSelecionado === fichaId) {
      const novasCarteiras = carteiras.map(c => {
        if (c.nome === carteiraOrigem) return { ...c, valor: c.valor - valorTransferencia };
        if (c.nome === carteiraDestino) return { ...c, valor: (c.valor || 0) + valorTransferencia };
        return c;
      });
      
      const refOrigem = doc(db, "fichas", fichaId);
      await setDoc(refOrigem, { carteiras: novasCarteiras }, { merge: true });
      setCarteiras(novasCarteiras);
      setFicha(prev => ({ ...prev, carteiras: novasCarteiras }));
      
      alert(`✅ Transferência interna de 💰 ${valorTransferencia} realizada com sucesso!`);
      setModalTransferenciaOpen(false);
      setJogadorSelecionado("");
      setCarteiraOrigem("");
      setCarteiraDestino("");
      setValorTransferencia(0);
      return;
    }
    
    // 🟢 CASO 2: Transferência para OUTRO jogador — envio DIRETO
    const destFicha = listaJogadores.find(j => j.id === jogadorSelecionado);
    const destNome = destFicha?.nome || jogadorSelecionado;
    const agora = new Date().toISOString();
    const transfId = `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    
    await setDoc(doc(db, "transferencias_pendentes", transfId), {
      tipo: "dinheiro",
      valor: valorTransferencia,
      carteiraDestino: carteiraDestino,
      de: user?.email || fichaId,
      deNome: ficha?.nome || fichaId,
      para: jogadorSelecionado,
      paraNome: destNome,
      aplicado: false,
      criadoEm: agora,
    });
    
    // Só debita da origem DEPOIS que o envelope foi criado
    const novasCarteirasOrig = carteiras.map(c => 
      c.nome === carteiraOrigem ? { ...c, valor: c.valor - valorTransferencia } : c
    );
    
    const refOrigem = doc(db, "fichas", fichaId);
    await setDoc(refOrigem, { carteiras: novasCarteirasOrig }, { merge: true });
    setCarteiras(novasCarteirasOrig);
    setFicha(prev => ({ ...prev, carteiras: novasCarteirasOrig }));
    
    alert(`🚀 ${valorTransferencia} 💰 enviados para ${destNome}. Chegará na hora!`);
    
    setModalTransferenciaOpen(false);
    setJogadorSelecionado("");
    setCarteiraOrigem("");
    setCarteiraDestino("");
    setValorTransferencia(0);
    
  } catch (error) {
    console.error("Erro na transferência:", error);
    alert("❌ Erro ao realizar transferência: " + error.message);
  }
};
// 🟢 Função para realizar pagamento (débito) COM EMOJIS
const realizarPagamento = async () => {
  if (!carteiraPagamento || valorPagamento <= 0) {
    alert("⚠️ Selecione uma carteira e um valor válido!");
    return;
  }
  
  const carteira = carteiras.find(c => c.nome === carteiraPagamento);
  if (!carteira || carteira.valor < valorPagamento) {
    alert("❌ Saldo insuficiente nesta carteira!");
    return;
  }
  
  const novasCarteiras = carteiras.map(c => 
    c.nome === carteiraPagamento ? { ...c, valor: c.valor - valorPagamento } : c
  );
  setCarteiras(novasCarteiras);
  setFicha(prev => ({ ...prev, carteiras: novasCarteiras }));
  
  const ref = doc(db, "fichas", fichaId);
  await setDoc(ref, { carteiras: novasCarteiras }, { merge: true });
  
  alert(`💸 Pagamento de 💰 ${valorPagamento} realizado com sucesso!`);
  setModalPagamentoOpen(false);
  setCarteiraPagamento("");
  setValorPagamento(0);
};
const salvarDefeitos = async (defeitos) => {
  const defeitosString = defeitos.join('; ');
  const periciasAtualizadas = { ...ficha.pericias };
  
  // Aplica bloqueios das perícias
  defeitos.forEach(defeitoNome => {
    // 🟢 CORREÇÃO: Busca o defeito base (ex: "Enfermo de Peste Negra" -> busca "Enfermo")
    const defeitoInfo = DEFEITOS_DISPONIVEIS.find(d => 
      defeitoNome === d.nome || defeitoNome.startsWith(d.nome + " de ") || defeitoNome.startsWith(d.nome + " em ") || defeitoNome.startsWith(d.nome + " a ")
    );
    if (defeitoInfo?.bloqueia) {
      periciasAtualizadas[defeitoInfo.bloqueia] = 0;
    }
  });
  
  // ATUALIZA O ESTADO LOCAL PRIMEIRO
  setDefeitosSelecionados(defeitos);
  setFicha(p => ({ 
    ...p, 
    defeitos: defeitosString,
    pericias: periciasAtualizadas
  }));
  
  // DEPOIS SALVA NO FIRESTORE
  const ref = doc(db, "fichas", fichaId);
  await setDoc(ref, { 
    defeitos: defeitosString,
    pericias: periciasAtualizadas 
  }, { merge: true });
  
  console.log('✅ Defeitos salvos:', defeitosString);
  
  // NÃO RECARREGA - apenas fecha o modal
  setModalDefeitosOpen(false);
};

// Função para salvar talentos - VERSÃO QUE FUNCIONA
const salvarTalentos = async (talentos) => {
  const talentosString = talentos.join('; ');
  
  // ATUALIZA O ESTADO LOCAL PRIMEIRO
  setTalentosSelecionados(talentos);
  setFicha(p => ({ ...p, caracteristicas: talentosString }));
  
  // DEPOIS SALVA NO FIRESTORE
  const ref = doc(db, "fichas", fichaId);
  await setDoc(ref, { 
    caracteristicas: talentosString 
  }, { merge: true });
  
  console.log('✅ Talentos salvos:', talentosString);
  
  // NÃO RECARREGA - apenas fecha o modal
  setModalTalentosOpen(false);
};

// 🟢 Função para transferir item (ATUALIZADA)
// 🟢 Função para transferir item - VERSÃO CORRIGIDA (TEMPO REAL)
const transferirItem = async () => {
  if (!itemParaTransferir || !jogadorDestinoItem) {
    alert("Selecione um item e um jogador!");
    return;
  }
  
  if (quantidadeTransferir > itemParaTransferir.quantidade) {
    alert("Quantidade maior que a disponível!");
    return;
  }
  
  try {
    // Verifica se é para SI MESMO (mover entre categorias)
    if (jogadorDestinoItem === fichaId) {
      // Mover item para outra categoria
      const itemMovido = {
        ...itemParaTransferir.item,
        quantidade: quantidadeTransferir
      };
      delete itemMovido.index;
      
      // Remove da categoria atual
      const novosItensOrigem = ficha[abaAtiva].map((item, idx) => {
        if (idx === itemParaTransferir.index) {
          const novaQuantidade = item.quantidade - quantidadeTransferir;
          return novaQuantidade > 0 ? { ...item, quantidade: novaQuantidade } : null;
        }
        return item;
      }).filter(item => item !== null);
      
      // Adiciona na nova categoria
      const itensDestino = [...(ficha[categoriaDestino] || []), itemMovido];
      
      // Salva no Firestore (onSnapshot da própria ficha vai atualizar)
      const ref = doc(db, "fichas", fichaId);
      await setDoc(ref, { 
        [abaAtiva]: novosItensOrigem,
        [categoriaDestino]: itensDestino
      }, { merge: true });
      
      const nomesCategorias = {
        equipamentos: 'Equipamentos',
        vestes: 'Vestimentas',
        diversos: 'Diversos'
      };
      
      alert(`${quantidadeTransferir}x ${itemParaTransferir.item.nome} movido para ${nomesCategorias[categoriaDestino]}!`);
      
    } else {
      // 🟢 Transferência para OUTRO jogador — envio DIRETO
      // 1º cria o envelope, 2º remove da origem (se envelope falhar, origem intacta)
      
      const itemParaEnviar = { ...itemParaTransferir.item, quantidade: quantidadeTransferir };
      delete itemParaEnviar.index;
      
      const destFicha = listaJogadores.find(j => j.id === jogadorDestinoItem);
      const destNome = destFicha?.nome || jogadorDestinoItem;
      const agora = new Date().toISOString();
      const transfId = `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      
      await setDoc(doc(db, "transferencias_pendentes", transfId), {
        tipo: "item",
        categoria: abaAtiva,
        item: itemParaEnviar,
        de: user?.email || fichaId,
        deNome: ficha?.nome || fichaId,
        para: jogadorDestinoItem,
        paraNome: destNome,
        aplicado: false,
        criadoEm: agora,
      });
      
      // Só remove da origem DEPOIS que o envelope foi criado
      const novosItens = ficha[abaAtiva].map((item, idx) => {
        if (idx === itemParaTransferir.index) {
          const novaQuantidade = item.quantidade - quantidadeTransferir;
          return novaQuantidade > 0 ? { ...item, quantidade: novaQuantidade } : null;
        }
        return item;
      }).filter(item => item !== null);
      
      const refOrigem = doc(db, "fichas", fichaId);
      await setDoc(refOrigem, { [abaAtiva]: novosItens }, { merge: true });
      setFicha(prev => ({ ...prev, [abaAtiva]: novosItens }));
      
      alert(`✅ ${quantidadeTransferir}x ${itemParaEnviar.nome} enviado para ${destNome}. Cai na hora.`);
    }
    
    // Limpa o modal
    setModalTransferirItemOpen(false);
    setItemParaTransferir(null);
    setJogadorDestinoItem("");
    setQuantidadeTransferir(1);
    setCategoriaDestino("equipamentos");
    
  } catch (error) {
    console.error("Erro na transferência de item:", error);
    alert("Erro ao transferir item: " + error.message);
  }
};

// 🟢 Função para dropar item
const droparItem = async () => {
  if (!itemParaDropar) {
    alert("Selecione um item!");
    return;
  }
  
  if (quantidadeDropar > itemParaDropar.quantidade) {
    alert("Quantidade maior que a disponível!");
    return;
  }
  
  if (!window.confirm(`Dropar ${quantidadeDropar}x ${itemParaDropar.item.nome}?`)) {
    return;
  }
  
  // Remove item do inventário
  const novosItens = ficha[abaAtiva].map((item, idx) => {
    if (idx === itemParaDropar.index) {
      const novaQuantidade = item.quantidade - quantidadeDropar;
      return novaQuantidade > 0 ? { ...item, quantidade: novaQuantidade } : null;
    }
    return item;
  }).filter(item => item !== null);
  
  setFicha(p => ({ ...p, [abaAtiva]: novosItens }));
  
  // Salva no Firestore
  const ref = doc(db, "fichas", fichaId);
  await setDoc(ref, { [abaAtiva]: novosItens }, { merge: true });
  
  alert(`${quantidadeDropar}x ${itemParaDropar.item.nome} dropado!`);
  
  setModalDroparItemOpen(false);
  setItemParaDropar(null);
  setQuantidadeDropar(1);
};

// 🟢 FUNÇÃO PARA BUSCAR ITEM NO COMÉRCIO PELO NOME
const buscarItemNoComercio = async (nomeItem) => {
  try {
    const paisesSnap = await getDocs(collection(db, "comercio_paises"));
    
    for (const paisDoc of paisesSnap.docs) {
      const cidadesSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades"));
      
      for (const cidadeDoc of cidadesSnap.docs) {
        const lojasSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas"));
        
        for (const lojaDoc of lojasSnap.docs) {
          const itensSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas", lojaDoc.id, "itens"));
          
          for (const itemDoc of itensSnap.docs) {
            const itemData = itemDoc.data();
            if (itemData.nome === nomeItem) {
              return {
                nome: itemData.nome,
                dado: itemData.dado || 1,
                durabilidade: itemData.durabilidade || 100,
                imagem: itemData.imagem || "",
                tipoDano: itemData.tipoDano || "Nenhum",
                consumivel: itemData.consumivel || "Nenhum",
                consumivelValor: itemData.consumivelValor || 0,
                consumivelPercentual: itemData.consumivelPercentual || 100,
                insumivel: itemData.insumivel || "Nenhum",
                insumivelValor: itemData.insumivelValor || 0,
              };
            }
          }
        }
      }
    }
    
    return {
      nome: nomeItem,
      dado: 1,
      durabilidade: 100,
      imagem: "",
      tipoDano: "Nenhum",
      consumivel: "Nenhum",
      consumivelValor: 0,
      consumivelPercentual: 100,
      insumivel: "Nenhum",
      insumivelValor: 0,
    };
  } catch (err) {
    console.error("Erro ao buscar item:", err);
    return {
      nome: nomeItem,
      dado: 1,
      durabilidade: 100,
      imagem: "",
      tipoDano: "Nenhum",
      consumivel: "Nenhum",
      consumivelValor: 0,
      consumivelPercentual: 100,
      insumivel: "Nenhum",
      insumivelValor: 0,
    };
  }
};
// 🟢 FUNÇÃO PARA COMPRAR INVENTÁRIO SECUNDÁRIO (CORRIGIDA)
const comprarInventarioSecundario = async (tamanho, custo, slots) => {
  // Encontra a primeira carteira com saldo suficiente
  const carteiraComSaldo = carteiras.find(c => c.valor >= custo);
  
  if (!carteiraComSaldo) {
    alert(`Saldo insuficiente! Necessário: ${custo.toLocaleString()} 💰\nTotal disponível: ${carteiras.reduce((t, c) => t + c.valor, 0).toLocaleString()} 💰`);
    return;
  }
  
  try {
    // Debita da primeira carteira com saldo
    const novasCarteiras = carteiras.map(c => 
      c.nome === carteiraComSaldo.nome ? { ...c, valor: c.valor - custo } : c
    );
    setCarteiras(novasCarteiras);
    
    // Calcula o número do próximo inventário
    const numeroInventario = inventariosSecundarios.length + 2; // Começa em 2 (1 é o principal)
    const nomeAutomatico = `Inventário ${numeroInventario}`;
    
    // Verifica se já existe um com esse nome e ajusta
    const nomeExiste = inventariosSecundarios.some(inv => inv.nome === nomeAutomatico);
    const nomeFinal = nomeExiste 
      ? `Inventário ${numeroInventario + 1}` 
      : nomeAutomatico;
    
    // Cria novo inventário
    const novoInventario = {
      id: Date.now(),
      nome: nomeFinal,
      slots: slots,
      itens: []
    };
    
    const novosInventarios = [...inventariosSecundarios, novoInventario];
    setInventariosSecundarios(novosInventarios);
    
    // Salva no Firestore
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, { 
      carteiras: novasCarteiras,
      inventariosSecundarios: novosInventarios 
    }, { merge: true });
    
    alert(`✅ ${nomeFinal} comprado!\n${slots} slots por ${custo.toLocaleString()} 💰\nCarteira usada: ${carteiraComSaldo.nome} (${(carteiraComSaldo.valor - custo).toLocaleString()} restante)`);
    setModalComprarInventarioOpen(false);
    
  } catch (error) {
    console.error("Erro ao comprar inventário:", error);
    alert("Erro ao processar compra.");
  }
};
// 🟢 COMPRAR INVENTÁRIO COM PONTOS DE PERÍCIA
const comprarComPP = async (tamanho, custoPP, slots) => {
  if (pontosPericiaRestantes < custoPP) {
    alert(`P.P insuficientes! Necessário: ${custoPP} | Disponível: ${pontosPericiaRestantes}`);
    return;
  }
  
  try {
    const numeroInventario = inventariosSecundarios.length + 2;
    const nomeAutomatico = `Inventário ${numeroInventario}`;
    const nomeExiste = inventariosSecundarios.some(inv => inv.nome === nomeAutomatico);
    const nomeFinal = nomeExiste ? `Inventário ${numeroInventario + 1}` : nomeAutomatico;
    
    const novoInventario = {
      id: Date.now(),
      nome: nomeFinal,
      slots: slots,
      itens: []
    };
    
    const novosInventarios = [...inventariosSecundarios, novoInventario];
    setInventariosSecundarios(novosInventarios);
    
    // Desconta P.P da primeira perícia com pontos
    let restante = custoPP;
    const novasPericias = { ...ficha.pericias };
    for (const [k, v] of Object.entries(novasPericias)) {
      if (restante <= 0) break;
      if (v >= restante) { novasPericias[k] = v - restante; restante = 0; }
      else { restante -= v; novasPericias[k] = 0; }
    }
    
    setFicha(prev => ({ ...prev, pericias: novasPericias }));
    
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, { inventariosSecundarios: novosInventarios, pericias: novasPericias }, { merge: true });
    
    alert(`✅ ${nomeFinal} comprado! ${slots} slots por ${custoPP} P.P`);
    setModalComprarInventarioOpen(false);
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao comprar.");
  }
};
const moverItemSecundario = async (secundarioId, idx, direcao) => {
  const invAtual = inventariosSecundarios.find(inv => inv.id === secundarioId);
  if (!invAtual) return;
  const destino = idx + direcao;
  if (destino < 0 || destino >= invAtual.itens.length) return;
  const novosItens = [...invAtual.itens];
  const [movido] = novosItens.splice(idx, 1);
  novosItens.splice(destino, 0, movido);
  const novosInventarios = inventariosSecundarios.map(inv =>
    inv.id === secundarioId ? { ...inv, itens: novosItens } : inv
  );
  setInventariosSecundarios(novosInventarios);
  await setDoc(doc(db, "fichas", fichaId), { inventariosSecundarios: novosInventarios }, { merge: true });
};
// 🟢 FUNÇÃO PARA TRANSFERIR ITEM DO INVENTÁRIO PRINCIPAL PARA SECUNDÁRIO
const transferirParaSecundario = async () => {
  if (!itemParaTransferir || !inventarioSecundarioAtivo) {
    alert("Selecione um item e um inventário secundário!");
    return;
  }
  
  if (quantidadeTransferir > itemParaTransferir.quantidade) {
    alert("Quantidade maior que a disponível!");
    return;
  }
  
  try {
    const ref = doc(db, "fichas", fichaId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    
    const dados = snap.data();
    const categoria = abaAtiva;
    
    // Remove do inventário principal
    const novosItensPrincipal = dados[categoria].map((item, idx) => {
      if (idx === itemParaTransferir.index) {
        const novaQuantidade = item.quantidade - quantidadeTransferir;
        return novaQuantidade > 0 ? { ...item, quantidade: novaQuantidade } : null;
      }
      return item;
    }).filter(item => item !== null);
    
    // Adiciona no inventário secundário
    const itemMovido = {
      ...itemParaTransferir.item,
      quantidade: quantidadeTransferir
    };
    delete itemMovido.index;
    
    const novosInventarios = (dados.inventariosSecundarios || []).map(inv => {
      if (inv.id === inventarioSecundarioAtivo) {
        return { ...inv, itens: [...inv.itens, itemMovido] };
      }
      return inv;
    });
    
    // Salva
    await setDoc(ref, {
      [categoria]: novosItensPrincipal,
      inventariosSecundarios: novosInventarios
    }, { merge: true });
    
    setFicha(prev => ({
      ...prev,
      [categoria]: novosItensPrincipal,
      inventariosSecundarios: novosInventarios
    }));
    setInventariosSecundarios(novosInventarios);
    
    alert(`${quantidadeTransferir}x ${itemParaTransferir.item.nome} transferido para inventário secundário!`);
    setModalTransferirParaSecundarioOpen(false);
    setItemParaTransferir(null);
    setQuantidadeTransferir(1);
    
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao transferir item.");
  }
};
// 🟢 FUNÇÃO PARA CALCULAR DESCANSO (CORRIGIDA)
const calcularDescanso = (tipo, checkboxesOverride = null) => {
  // Valores base por tipo
  const valoresBase = {
    curto: { pe: 5, pv: 1, tempo: "0-3 horas" },
    medio: { pe: 12, pv: 5, tempo: "4-7 horas" },
    longo: { pe: 30, pv: 10, tempo: "8-12 horas" },
  };
  
  const base = valoresBase[tipo];
  if (!base) return null;
  
  // 🟢 USA OS CHECKBOXES PASSADOS OU OS DO ESTADO
  const checkboxes = checkboxesOverride || descansoCheckboxes;
  
  // 🟢 VERIFICA DEFEITOS
  const defeitos = ficha.defeitos?.split('; ').map(d => d.trim()) || [];
  
  let multiplicador = 1;
  let penalidades = [];
  
  // Insônia: -10%
  if (defeitos.includes("Insônia")) {
    multiplicador -= 0.10;
    penalidades.push("Insônia (-10%)");
  }
  
  // Sono Pesado: -5%
  if (defeitos.includes("Sono Pesado")) {
    multiplicador -= 0.05;
    penalidades.push("Sono Pesado (-5%)");
  }
  
  // Sonambulismo: -10%
  if (defeitos.includes("Sonambulismo")) {
    multiplicador -= 0.10;
    penalidades.push("Sonambulismo (-10%)");
  }
  
  // 🟢 CHECKBOXES (USANDO OS VALORES CORRETOS)
  if (checkboxes.desconfortavel) {
    multiplicador -= 0.02;
    penalidades.push("Descanso Desconfortável (-2%)");
  }
  
  if (checkboxes.desabrigado) {
    multiplicador -= 0.02;
    penalidades.push("Descanso Desabrigado (-2%)");
  }
  
  // Garante mínimo de 10%
  multiplicador = Math.max(multiplicador, 0.10);
  
  // Calcula valores finais (arredondando para CIMA)
  const peRecuperado = Math.ceil(base.pe * multiplicador);
  const pvRecuperado = Math.ceil(base.pv * multiplicador);
  
  return {
    ...base,
    peRecuperado,
    pvRecuperado,
    multiplicador: Math.round(multiplicador * 100),
    penalidades,
    tipo,
  };
};

// 🟢 FUNÇÃO AUXILIAR PARA RECALCULAR COM CHECKBOXES
const calcularDescansoComCheckboxes = (tipo, checkboxes) => {
  return calcularDescanso(tipo, checkboxes);
};
// 🟢 FUNÇÃO PARA APLICAR DESCANSO
const aplicarDescanso = async () => {
  if (!descansoPreview) return;
  
  const { peRecuperado, pvRecuperado, tipo, tempo } = descansoPreview;
  
  // Verifica se o jogador está no máximo
  const pvAtual = Number(ficha.pontosVida || 0);
  const peAtual = Number(ficha.pontosEnergia || 0);
  const pvMax = pontosVidaMax;
  const peMax = pontosEnergiaMax;
  
  // Calcula quanto realmente vai recuperar (limitado ao máximo)
  const pvFinal = Math.min(pvAtual + pvRecuperado, pvMax);
  const peFinal = Math.min(peAtual + peRecuperado, peMax);
  
  const pvReal = pvFinal - pvAtual;
  const peReal = peFinal - peAtual;
  
  if (pvReal === 0 && peReal === 0) {
    alert("⚠️ Você já está com P.V e P.E no máximo!");
    setModalDescansoOpen(false);
    return;
  }
  
  // Confirmação
  const confirmar = window.confirm(
    `🛌 Descanso ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} (${tempo})\n\n` +
    `❤️ PV: +${pvReal} (${pvAtual} → ${pvFinal}/${pvMax})\n` +
    `⚡ PE: +${peReal} (${peAtual} → ${peFinal}/${peMax})\n` +
    (descansoPreview.multiplicador < 100 ? `\n⚠️ Multiplicador: ${descansoPreview.multiplicador}%\n${descansoPreview.penalidades.join(', ')}` : '') +
    `\n\n⚠️ O jogador não deve alterar seu P.V e P.E sozinho!`
  );
  
  if (!confirmar) return;
  
  try {
    // Atualiza PV e PE
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      pontosVida: pvFinal,
      pontosEnergia: peFinal,
    }, { merge: true });
    
    // Atualiza estado local
    setFicha(prev => ({
      ...prev,
      pontosVida: pvFinal,
      pontosEnergia: peFinal,
    }));
    
    alert(`✅ Descanso ${tipo} aplicado!\n❤️ +${pvReal} PV\n⚡ +${peReal} PE`);
    setModalDescansoOpen(false);
    setDescansoPreview(null);
    setDescansoSelecionado(null);
    setDescansoCheckboxes({ desconfortavel: false, desabrigado: false });
    
  } catch (error) {
    console.error("Erro ao aplicar descanso:", error);
    alert("Erro ao aplicar descanso.");
  }
};
// 🟢 FUNÇÃO FINAL - SALVA USANDO OPERAÇÕES DIRETAS NO ARRAY
const aplicarInsumivel = async () => {
  if (!insumivelSelecionado || !itemAlvoInsumivel) {
    alert("Selecione o insumível e o item alvo!");
    return;
  }
  
  // 🟢 BLOQUEIA
  bloqueioRef.current = true;
  
  const categoriaInsumo = insumivelSelecionado.tipo;
  const categoriaAlvo = itemAlvoInsumivel.categoria;
  const idxInsumo = insumivelSelecionado.index;
  const idxAlvo = itemAlvoInsumivel.index;
  
  try {
    const ref = doc(db, "fichas", fichaId);
    
    // Lê do Firestore
    const snap = await getDoc(ref);
    if (!snap.exists()) { bloqueioRef.current = false; return alert("Ficha não encontrada!"); }
    
    const dados = snap.data();
    const insumo = dados[categoriaInsumo]?.[idxInsumo];
    const alvo = dados[categoriaAlvo]?.[idxAlvo];
    
    if (!insumo || !alvo) { bloqueioRef.current = false; return alert("Item não encontrado!"); }
    
    const durAlvo = Number(alvo.durabilidade || 100);
    const durInsumo = Number(insumo.durabilidade || 100);
    const falta = 100 - durAlvo;
    
    if (falta <= 0) { bloqueioRef.current = false; return alert("⚠️ Item já está 100%!"); }
    
    const custo = Math.ceil(falta / 2);
    if (durInsumo < custo) { bloqueioRef.current = false; return alert("⚠️ Durabilidade insuficiente!"); }
    
    // 🟢 CRIA O OBJETO COMPLETO DA FICHA
    const fichaCompleta = JSON.parse(JSON.stringify(dados));
    fichaCompleta[categoriaInsumo][idxInsumo].durabilidade = durInsumo - custo;
    fichaCompleta[categoriaAlvo][idxAlvo].durabilidade = 100;
    
        // 🟢 CORRIGIDO: usa updateDoc para NUNCA sobrescrever o documento inteiro
    const atualizacao = {};
    atualizacao[`${categoriaInsumo}.${idxInsumo}.durabilidade`] = durInsumo - custo;
    atualizacao[`${categoriaAlvo}.${idxAlvo}.durabilidade`] = 100;
    await updateDoc(ref, atualizacao);
    
    // 🟢 Atualiza estado local
    setFicha(fichaCompleta);
    
    // 🟢 Aguarda 3 segundos antes de desbloquear
    console.log("✅ Aguardando 3s para desbloquear...");
    
    alert(`✅ ${insumo.nome} aplicado!\n🔧 ${alvo.nome}: ${durAlvo}% → 100%\n🛢️ ${insumo.nome}: ${durInsumo}% → ${durInsumo - custo}%`);
    
    setTimeout(() => {
      bloqueioRef.current = false;
      console.log("🔓 Bloqueio DESATIVADO");
    }, 3000);
    
  } catch (error) {
    console.error("Erro:", error);
    bloqueioRef.current = false;
    alert("Erro: " + error.message);
  }
  
  setModalInsumivelOpen(false);
  setInsumivelSelecionado(null);
  setItemAlvoInsumivel(null);
};
// 🟢 FUNÇÕES DE CRAFT

// Verifica se possui ao menos um talento de craft
const temTalentoCraft = useMemo(() => {
  const talentosCraft = Object.values(RECEITAS_CRAFT).map(r => r.talento);
  return talentosSelecionados.some(t => talentosCraft.includes(t));
}, [talentosSelecionados]);

// Verifica se possui um talento de craft específico
const temTalentoCraftCategoria = useCallback((categoria) => {
  const talento = RECEITAS_CRAFT[categoria]?.talento;
  return talento && talentosSelecionados.includes(talento);
}, [talentosSelecionados]);

// Mapa de contagem de itens por nome em todas as categorias
const contarItensInventario = useCallback(() => {
  const mapa = {};
  const processar = (lista) => {
    (lista || []).forEach(item => {
      if (item?.nome) {
        mapa[item.nome] = (mapa[item.nome] || 0) + (item.quantidade || 1);
      }
    });
  };
  processar(ficha?.equipamentos);
  processar(ficha?.vestes);
  processar(ficha?.diversos);
  return mapa;
}, [ficha?.equipamentos, ficha?.vestes, ficha?.diversos]);

// Verifica se uma receita pode ser craftada
const verificarReceita = useCallback((receita) => {
  const mapa = contarItensInventario();
  const ingredientes = receita.ingredientes.map(nome => ({ nome, quantidade: 1 }));
  const faltando = [];
  for (const ing of ingredientes) {
    const disponivel = mapa[ing.nome] || 0;
    if (disponivel < ing.quantidade) {
      faltando.push({ nome: ing.nome, quantidade: ing.quantidade - disponivel });
    }
  }
  return { podeCraftar: faltando.length === 0, faltando };
}, [contarItensInventario]);

// Função para remover um item do inventário pelo nome
const removerItemDoInventario = (ficha, nome, quantidade = 1) => {
  const novas = { ...ficha };
  let restante = quantidade;
  for (const cat of ['equipamentos', 'vestes', 'diversos']) {
    const lista = novas[cat] || [];
    const novosItens = lista.map(item => {
      if (restante <= 0 || item.nome !== nome) return item;
      const qtd = item.quantidade || 1;
      const remover = Math.min(restante, qtd);
      restante -= remover;
      const novaQtd = qtd - remover;
      return novaQtd > 0 ? { ...item, quantidade: novaQtd } : null;
    }).filter(Boolean);
    novas[cat] = novosItens;
    if (restante <= 0) break;
  }
  return novas;
};

// Função para adicionar item craftado
const adicionarItemCraftado = (ficha, item) => {
  const novas = { ...ficha };
  const cat = item.categoria || 'diversos';
  const lista = novas[cat] || [];
    const existenteIndex = lista.findIndex(it => 
    it.nome === item.nome &&
    (it.tipoDano || "Nenhum") === (item.tipoDano || "Nenhum") &&
    (it.consumivel || "Nenhum") === (item.consumivel || "Nenhum") &&
    (it.consumivelValor || 0) === (item.consumivelValor || 0) &&
    (it.insumivel || "Nenhum") === (item.insumivel || "Nenhum") &&
    (it.insumivelValor || 0) === (item.insumivelValor || 0) &&
    (it.dado || 1) === (item.dado || 1)
  );
  if (existenteIndex >= 0) {
    lista[existenteIndex] = {
      ...lista[existenteIndex],
      quantidade: (lista[existenteIndex].quantidade || 1) + (item.quantidade || 1)
    };
  } else {
    lista.push({
      _uid: `it_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      nome: item.nome,
      quantidade: item.quantidade || 1,
      durabilidade: item.durabilidade ?? 100,
      dado: item.dado ?? 1,
      imagem: item.imagem || "",
      tipoDano: item.tipoDano || "Nenhum",
      consumivel: item.consumivel || "Nenhum",
      consumivelValor: item.consumivelValor || 0,
      consumivelPercentual: 100,
      insumivel: item.insumivel || "Nenhum",
      insumivelValor: item.insumivelValor || 0,
      travado: true,
      origem: "craft",
    });
  }
  novas[cat] = lista;
  return novas;
};
// 🟢 Busca imagens de todos os itens das lojas
const carregarImagensLoja = useCallback(async () => {
  if (Object.keys(imagensItensLoja).length > 0) return;
  setCarregandoImagensLoja(true);
  try {
    const novoMapa = {};
    const paisesSnap = await getDocs(collection(db, "comercio_paises"));
    for (const paisDoc of paisesSnap.docs) {
      const cidadesSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades"));
      for (const cidadeDoc of cidadesSnap.docs) {
        const lojasSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas"));
        for (const lojaDoc of lojasSnap.docs) {
          const itensSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas", lojaDoc.id, "itens"));
          for (const itemDoc of itensSnap.docs) {
            const data = itemDoc.data();
            if (data?.nome && data?.imagem) {
              novoMapa[data.nome] = data.imagem;
            }
          }
        }
      }
    }
    setImagensItensLoja(novoMapa);
  } catch (err) {
    console.error("Erro ao carregar imagens da loja:", err);
  } finally {
    setCarregandoImagensLoja(false);
  }
}, [imagensItensLoja]);

const carregarReceitasCustomizadas = useCallback(async () => {
  try {
    const ref = doc(db, "game", "craft_receitas");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setReceitasCustomizadas(snap.data().receitas || {});
    }
  } catch (err) {
    console.error("Erro ao carregar receitas:", err);
  }
}, []);

const adicionarReceitaCustomizada = async (categoria) => {
  if (!novaReceita.resultado || novaReceita.ingredientes.length === 0) {
    alert("Selecione o resultado e pelo menos 1 ingrediente!");
    return;
  }

  // Busca dados do item resultado no comércio
  const itemResultado = itensComercioParaCraft.find(i => i.nome === novaReceita.resultado);
  if (!itemResultado) {
    alert("Item resultado não encontrado no comércio!");
    return;
  }

  // Busca dados dos ingredientes
  const ingredientesCompletos = novaReceita.ingredientes.map(nome => {
    const item = itensComercioParaCraft.find(i => i.nome === nome);
    return item || { nome };
  });

  const novaReceitaObj = {
    id: Date.now(),
    resultado: {
      nome: itemResultado.nome,
      categoria: itemResultado.categoria || "diversos",
      dado: itemResultado.dado || 1,
      tipoDano: itemResultado.tipoDano || "Nenhum",
      durabilidade: itemResultado.durabilidade || 100,
      consumivel: itemResultado.consumivel || "Nenhum",
      consumivelValor: itemResultado.consumivelValor || 0,
      descricao: itemResultado.descricao || "",
    },
    ingredientes: novaReceita.ingredientes,
  };

  const novasReceitas = {
    ...receitasCustomizadas,
    [categoria]: [...(receitasCustomizadas[categoria] || []), novaReceitaObj],
  };

  setReceitasCustomizadas(novasReceitas);
  await setDoc(doc(db, "game", "craft_receitas"), { receitas: novasReceitas }, { merge: true });

  setNovaReceita({ resultado: "", ingredientes: [] });
  alert("✅ Receita adicionada!");
};

const removerReceitaCustomizada = async (categoria, id) => {
  if (!window.confirm("Remover esta receita?")) return;

  const novasReceitas = {
    ...receitasCustomizadas,
    [categoria]: (receitasCustomizadas[categoria] || []).filter(r => r.id !== id),
  };

  setReceitasCustomizadas(novasReceitas);
  await setDoc(doc(db, "game", "craft_receitas"), { receitas: novasReceitas }, { merge: true });
  alert("Receita removida!");
};

const carregarItensComercioParaCraft = async () => {
  const itens = [];
  const paisesSnap = await getDocs(collection(db, "comercio_paises"));
  for (const paisDoc of paisesSnap.docs) {
    const cidadesSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades"));
    for (const cidadeDoc of cidadesSnap.docs) {
      const lojasSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas"));
      for (const lojaDoc of lojasSnap.docs) {
        const itensSnap = await getDocs(collection(db, "comercio_paises", paisDoc.id, "cidades", cidadeDoc.id, "lojas", lojaDoc.id, "itens"));
        for (const itemDoc of itensSnap.docs) {
          const data = itemDoc.data();
          itens.push({ 
            nome: data.nome, 
            imagem: data.imagem || "", 
            dado: data.dado || 1, 
            tipoDano: data.tipoDano || "Nenhum", 
            consumivel: data.consumivel || "Nenhum", 
            consumivelValor: data.consumivelValor || 0, 
            insumivel: data.insumivel || "Nenhum", 
            insumivelValor: data.insumivelValor || 0, 
            durabilidade: data.durabilidade || 100 
          });
        }
      }
    }
  }
  setItensComercioParaCraft(itens);
};

useEffect(() => {
  carregarReceitasCustomizadas();
}, [carregarReceitasCustomizadas]);

const craftarItem = async (categoria, receita) => {
  if (!ficha) return;

  if (!temTalentoCraftCategoria(categoria)) {
    alert("Você não possui o talento de craft necessário!");
    return;
  }

  const { podeCraftar, faltando } = verificarReceita(receita);

  // Verifica limite de peso
  const pesoAtual = (ficha.equipamentos?.length || 0) + (ficha.vestes?.length || 0) + (ficha.diversos?.length || 0);
  const forca = Number(ficha.atributos?.forca || 0);
  const atletismo = Number(ficha.pericias?.atletismo || 0);
  const pesoMaximo = 10 + (forca * 2) + (atletismo * 2);
  if (!ficha?.ignorarLimitePeso && pesoAtual >= pesoMaximo) {
    alert("Peso máximo atingido! Não é possível craftar.");
    return;
  }

  try {
    let novaFicha = { ...ficha };
    // Remove ingredientes
    for (const nome of receita.ingredientes) {
      novaFicha = removerItemDoInventario(novaFicha, nome, 1);
    }
    // Adiciona item craftado
    const itemResultado = {
      ...receita.resultado,
      quantidade: 1,
    };
    novaFicha = adicionarItemCraftado(novaFicha, itemResultado);

    // Atualiza estado local
    setFicha(novaFicha);

    // Salva no Firestore
    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      equipamentos: novaFicha.equipamentos,
      vestes: novaFicha.vestes,
      diversos: novaFicha.diversos,
    }, { merge: true });

    alert(`✅ ${receita.resultado.nome} craftado com sucesso!`);
  } catch (err) {
    console.error("Erro ao craftar:", err);
    alert("Erro ao craftar: " + err.message);
  }
};

    if (loading)
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
      <CircularProgress sx={{ color: '#00e0ff' }} />
    </Box>
  );
  // ================= PESO AUTOMÁTICO =================

  // Peso atual (cada item conta 1 independente da quantidade)
  const pesoAtual =
    (ficha.equipamentos?.length || 0) +
    (ficha.vestes?.length || 0) +
    (ficha.diversos?.length || 0);

  // Atributos relevantes
  const forca = Number(ficha.atributos?.forca || 0);
  const atletismo = Number(ficha.pericias?.atletismo || 0);

  // Fórmula
  const pesoMaximo = 10 + (forca * 2) + (atletismo * 2);

  // Verificação
  const sobrecarregado =
    !ficha?.ignorarLimitePeso && pesoAtual >= pesoMaximo;

    // ================= STATUS AUTOMÁTICOS =================

  // ===== VIDA =====
  const constituicao = Number(ficha?.atributos?.constituicao || 0);
  const sobrevivencia = Number(ficha?.pericias?.sobrevivencia || 0);
  const pontosVidaMax = 100 + (constituicao + sobrevivencia) * 10;

  // ===== ENERGIA =====
  const vontade = Number(ficha?.atributos?.vontade || 0);
  const aura = Number(ficha?.pericias?.aura || 0);
  const limiteHabilidades = Math.min(aura, 5);
  const podeIgnorarLimiteHab = ficha?.ignorarLimiteHabilidades || false;
  const habilidadesNoLimite =
    !podeIgnorarLimiteHab &&
    ficha.habilidades.length >= limiteHabilidades;
  const pontosEnergiaMax = 10 + (vontade + aura) * 5;

  // ===== MOVIMENTAÇÃO =====
  const agilidade = Number(ficha?.atributos?.agilidade || 0);
  const furtividade = Number(ficha?.pericias?.furtividade || 0);
    const temTheFlash = talentosSelecionados.includes("The Flash");
  const movimentacaoCalculada = (10 + (agilidade + furtividade) * 5) * (temTheFlash ? 2 : 1);

  // ===== ARMADURA =====
  const armaduraMax = 50;
  // ===== PONTOS POR NÍVEL =====
const nivelJogador = hud?.xpMap?.[fichaId]?.level ?? 1;
const pontosAtributoMax = 2 + (nivelJogador - 1);
const pontosPericiaBase = 7 + ((nivelJogador - 1) * 2);
const pontosPericiaMax = pontosPericiaBase + pontosPericiaExtras;

// Cálculo de custo progressivo para atributos
const pontosAtributoGastos = Object.entries(ficha.atributos || {})
  .reduce((total, [key, valor]) => {
    const valorAtual = Number(valor || 0);
    if (valorAtual <= 1) return total; // Nível 1 é grátis
    
    // Soma o custo para cada nível acima de 1
    let custo = 0;
    for (let i = 2; i <= valorAtual; i++) {
      custo += (i - 1); // Nível 2 custa 1, nível 3 custa 2...
    }
    return total + custo;
  }, 0);

  // Adiciona o custo dos talentos selecionados
const custoTalentos = talentosSelecionados.reduce((total, talentoNome) => {
  for (const atributo in TALENTOS_POR_ATRIBUTO) {
    const talento = TALENTOS_POR_ATRIBUTO[atributo].find(t => t.nome === talentoNome);
    if (talento) return total + talento.custo;
  }
  return total;
}, 0);
// Perícias: cada ponto custa 1 (sistema simples)
const pontosPericiaGastos = Object.values(ficha.pericias || {})
  .reduce((a, b) => a + Math.max(0, Number(b || 0)), 0);

const pontosAtributoRestantes = pontosAtributoMax - pontosAtributoGastos - custoTalentos;
// Desconta o bônus do background (não conta como gasto)
const bonusBackground = ficha?.backgroundTipo ? (BACKGROUNDS.find(b => b.nome === ficha.backgroundTipo)?.bonus || 0) : 0;
const pontosPericiaRestantes = pontosPericiaMax - pontosPericiaGastos + bonusBackground;

  const totalCarteiras = (Array.isArray(carteiras) ? carteiras : []).reduce((acc, c) => acc + (Number(c.valor) || 0), 0);

    return (
      <Paper sx={{ p: 2, bgcolor: "#07121a", color: "#fff", height: "100%", overflowY: "auto" }}>
{/* 🟢 HERO — CABEÇALHO ESTILO SISTEMA.JSX */}
<Paper sx={{
  p: 2.5,
  mb: 2,
  bgcolor: '#0a0a12',
  background: 'linear-gradient(135deg, #0a0a12 0%, #1a0f2e 50%, #0a0a12 100%)',
  border: '1px solid #9c27b0',
  borderRadius: 3,
  boxShadow: '0 0 30px rgba(156,39,176,0.25), inset 0 0 60px rgba(156,39,176,0.05)',
  position: 'relative',
  overflow: 'hidden',
}}>
  {/* Marca d'água decorativa */}
  <Box sx={{
    position: 'absolute', top: -40, right: -20,
    fontSize: '14rem', opacity: 0.04, color: '#a855f7',
    fontWeight: 900, pointerEvents: 'none', lineHeight: 1,
    userSelect: 'none',
  }}>
    ⚜
  </Box>

  {/* Linha superior: título + controles do Mestre */}
  <Box sx={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    mb: 2, flexWrap: 'wrap', gap: 1.5, position: 'relative', zIndex: 1,
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
      <Typography sx={{
        fontSize: { xs: '1.2rem', md: '1.6rem' },
        fontWeight: 900,
        letterSpacing: 1.5,
        background: 'linear-gradient(90deg, #a855f7 0%, #00e0ff 50%, #a855f7 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        filter: 'drop-shadow(0 0 12px rgba(156,39,176,0.5))',
      }}>
        ● FICHA RPG RÉQUIEM ●
      </Typography>

      {ficha.tipoFicha === "PM" && (
        <Chip label="MESTRE" size="small" sx={{
          bgcolor: '#ff980022', color: '#ff9800',
          fontWeight: 'bold', fontSize: '0.65rem', height: 22,
          border: '1px solid #ff980066',
        }} />
      )}

      {ficha.tipoAura && (
        <Chip label={`✨ ${ficha.tipoAura}`} size="small" sx={{
          bgcolor: `${CORES_AURA[ficha.tipoAura]}22`,
          color: CORES_AURA[ficha.tipoAura],
          fontWeight: 'bold', fontSize: '0.65rem', height: 22,
          border: `1px solid ${CORES_AURA[ficha.tipoAura]}66`,
        }} />
      )}
    </Box>

    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      {isMestre && (
        <>
          <FormControl size="small" sx={{ minWidth: 90 }}>
            <InputLabel sx={{ color: '#94a3b8', fontSize: '0.8rem' }}>Tipo</InputLabel>
            <Select
              value={ficha.tipoFicha || "PJ"}
              label="Tipo"
              onChange={(e) => setCampo("tipoFicha", e.target.value)}
              sx={{
                color: '#fff', fontSize: '0.8rem', height: 34,
                bgcolor: 'rgba(15,23,42,0.7)',
                '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9c27b0' },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#9c27b0' },
              }}
            >
              <MenuItem value="PJ">PJ</MenuItem>
              <MenuItem value="PM">PM</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox
                checked={ficha?.permitirRedistribuirPontos || false}
                onChange={async (e) => {
                  const novoValor = e.target.checked;
                  setFicha((prev) => ({ ...prev, permitirRedistribuirPontos: novoValor }));
                  const ref = doc(db, "fichas", fichaId);
                  await setDoc(ref, { permitirRedistribuirPontos: novoValor }, { merge: true });
                }}
                size="small"
                sx={{ color: '#ff9800', '&.Mui-checked': { color: '#ff9800' } }}
              />
            }
            label={
              <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 700, fontSize: '0.65rem' }}>
                Redistribuir Pontos
              </Typography>
            }
          />
        </>
      )}
    </Box>
  </Box>

  {/* Chips de status rápido */}
  <Box sx={{
    display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap',
    position: 'relative', zIndex: 1,
  }}>
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>❤️</span>}
      label={`PV ${ficha.pontosVida || 0}/${pontosVidaMax}`}
      sx={{ bgcolor: '#ff4d4f22', color: '#ff4d4f', border: '1px solid #ff4d4f66', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>⚡</span>}
      label={`PE ${ficha.pontosEnergia || 0}/${pontosEnergiaMax}`}
      sx={{ bgcolor: '#facc1522', color: '#facc15', border: '1px solid #facc1566', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>🛡️</span>}
      label={`ARM ${ficha.armadura || 0}/${armaduraMax}`}
      sx={{ bgcolor: '#00e0ff22', color: '#00e0ff', border: '1px solid #00e0ff66', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>🏃</span>}
      label={`MOV ${movimentacaoCalculada} m/t`}
      sx={{ bgcolor: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e66', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>⭐</span>}
      label={`NÍVEL ${nivelJogador}`}
      sx={{ bgcolor: '#9c27b022', color: '#a855f7', border: '1px solid #9c27b066', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
    <Chip
      icon={<span style={{ fontSize: '1rem' }}>💰</span>}
      label={`${totalCarteiras.toLocaleString('pt-BR')} 💰`}
      sx={{ bgcolor: '#22c55e22', color: '#22c55e', border: '1px solid #22c55e66', fontWeight: 'bold', fontSize: '0.75rem' }}
    />
  </Box>
</Paper>
      {/* 🟢 GRID DOS CAMPOS — visual premium e polido */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={10}>
          <Paper sx={{
            p: 3,
            bgcolor: 'rgba(10, 10, 18, 0.5)',
            background: 'linear-gradient(135deg, rgba(15,23,42,0.8) 0%, rgba(10,10,18,0.9) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            borderRadius: 4,
            boxShadow: '0 10px 40px rgba(0,0,0,0.6), inset 0 0 20px rgba(168,85,247,0.05)',
            backdropFilter: 'blur(12px)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 10px 40px rgba(0,0,0,0.6), inset 0 0 30px rgba(168,85,247,0.1)',
              border: '1px solid rgba(168, 85, 247, 0.4)',
            }
          }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              
              {/* COLUNA ESQUERDA */}
              <Box>
                {/* NOME */}
                <Box sx={{ mb: 1.5 }}>
                  <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                    📝 {LABEL_MAP["nome"]}
                  </Typography>
                  <Box sx={{ position: 'relative' }}>
                    <TextField
                      fullWidth
                      size="small"
                      value={ficha.nome || ""}
                      onChange={(e) => setCampo("nome", e.target.value)}
                      InputProps={{ sx: { pr: 5, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                          '&:hover fieldset': { borderColor: 'rgba(168,85,247,0.5)' },
                          '&.Mui-focused fieldset': { borderColor: '#a855f7', borderWidth: 2, boxShadow: '0 0 10px rgba(168,85,247,0.3)' },
                        }
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => {
                        const nomesMasculinos = ["Cassius", "Elias", "Oliver", "Morgan", "Isaiah", "Aldric", "Thorne", "Cedric"];
                        const nomesFemininos = ["Agatha", "Katherine", "Nuxia", "Anna", "Lyra", "Seraphine", "Morgana", "Elara"];
                        const sobrenomes = ["D'Hollow", "Aktreniz", "Sawsky", "Thorne", "Oigres", "Severus", "Fields", "Maha"];
                        const genero = ficha.genero || "Feminino";
                        const listaNomes = genero === "Masculino" ? nomesMasculinos : nomesFemininos;
                        const nomeAleatorio = listaNomes[Math.floor(Math.random() * listaNomes.length)];
                        const sobrenomeAleatorio = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
                        setCampo("nome", `${nomeAleatorio} ${sobrenomeAleatorio}`);
                      }}
                      sx={{
                        position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                        minWidth: 'auto', p: 0.5, color: '#a855f7', '&:hover': { bgcolor: 'rgba(168,85,247,0.1)' }
                      }}
                    >
                      🎲
                    </IconButton>
                  </Box>
                </Box>

                {/* GÊNERO E IDADE */}
                <Grid container spacing={2} sx={{ mb: 1.5 }}>
                  <Grid item xs={6}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                      ⚧ {LABEL_MAP["genero"]}
                    </Typography>
                    <TextField
                      select fullWidth size="small"
                      value={ficha.genero || "Feminino"}
                      onChange={(e) => setCampo("genero", e.target.value)}
                      SelectProps={{ native: true }}
                      InputProps={{ sx: { bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 } }}
                      sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover fieldset': { borderColor: 'rgba(168,85,247,0.5)' }, '&.Mui-focused fieldset': { borderColor: '#a855f7' } } }}
                    >
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                    </TextField>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                      🎂 {LABEL_MAP["idade"]}
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth size="small"
                        value={ficha.idade ? `${calcularIdade()} anos` : ""}
                        InputProps={{ 
                          readOnly: true, 
                          sx: { pr: 5, bgcolor: 'rgba(0,0,0,0.1)', borderRadius: 2 },
                          endAdornment: ficha.idade && (
                            <InputAdornment position="end" sx={{ mr: 3 }}>
                              <Typography sx={{ fontSize: '0.65rem', color: '#94a3b8' }}>({ficha.idade})</Typography>
                            </InputAdornment>
                          )
                        }}
                        placeholder="Data"
                        sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' } } }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => setCalendarioOpen(true)}
                        sx={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', minWidth: 'auto', p: 0.5, color: '#00e0ff', '&:hover': { bgcolor: 'rgba(0,224,255,0.1)' } }}
                      >
                        📅
                      </IconButton>
                    </Box>
                  </Grid>
                </Grid>

                {/* ALTURA E PESO */}
                <Grid container spacing={2} sx={{ mb: 1.5 }}>
                  <Grid item xs={6}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                      📏 {LABEL_MAP["altura"]}
                    </Typography>
                    <TextField
fullWidth
size="small"
type="number"
value={String(ficha.altura ?? "0.00").replace(",", ".")}
onChange={(e) => setCampo("altura", e.target.value.replace(",", "."))}
InputProps={{
  endAdornment: <InputAdornment position="end">m</InputAdornment>,
  inputProps: { step: 0.01, min: 0 },
  sx: { bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 }
}}
                      sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover fieldset': { borderColor: 'rgba(168,85,247,0.5)' }, '&.Mui-focused fieldset': { borderColor: '#a855f7' } } }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                      ⚖️ {LABEL_MAP["peso"]}
                    </Typography>
                    <TextField
                      fullWidth size="small" type="number" value={ficha.peso || "0"}
                      onChange={(e) => setCampo("peso", e.target.value)}
                      InputProps={{ endAdornment: <InputAdornment position="end">kg</InputAdornment>, inputProps: { step: 1, min: 0 }, sx: { bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 } }}
                      sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover fieldset': { borderColor: 'rgba(168,85,247,0.5)' }, '&.Mui-focused fieldset': { borderColor: '#a855f7' } } }}
                    />
                  </Grid>
                </Grid>

                {/* MOVIMENTAÇÃO */}
                <Box>
                  <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                    🏃 {LABEL_MAP["movimentacao"]}
                  </Typography>
                  <TextField
                    fullWidth size="small" value={`${movimentacaoCalculada} m/t`}
                    InputProps={{ readOnly: true, sx: { bgcolor: 'rgba(168,85,247,0.1)', color: '#e9d5ff', fontWeight: 'bold', borderRadius: 2 } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(168,85,247,0.3)' } } }}
                  />
                </Box>
              </Box>

              {/* COLUNA DIREITA */}
              <Box>
                {/* DEFEITOS (COM ÍCONES) */}
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                      🎭 {LABEL_MAP["defeitos"]}
                    </Typography>
<Tooltip title="Editar Defeitos" arrow placement="top">
  <IconButton
    size="small"
    onClick={() => { setDefeitosSelecionados((ficha.defeitos || "").split('; ').filter(Boolean)); setModalDefeitosOpen(true); }}
    sx={{
      color: '#1976d2',
      bgcolor: 'rgba(25, 118, 210, 0.1)',
      border: '1px solid rgba(25, 118, 210, 0.3)',
      p: 0.6,
      transition: 'all 0.2s',
      '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.25)', boxShadow: '0 0 12px rgba(25, 118, 210, 0.5)' }
    }}
  >
    <EditIcon sx={{ fontSize: 18 }} />
  </IconButton>
</Tooltip>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 1, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2, minHeight: 48, border: '1px solid rgba(255,255,255,0.1)' }}>
                    {(!ficha.defeitos || ficha.defeitos.trim() === "") ? (
                      <Typography sx={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic', alignSelf: 'center' }}>Nenhum defeito selecionado</Typography>
                    ) : (
                      ficha.defeitos.split(";").map(d => d.trim()).filter(Boolean).map(defeitoNome => {
                        // 🟢 Busca o ícone exato. Se não achar, tenta achar a base (ex: "Vício em Álcool" -> busca "Vício em Álcool", depois "Vício")
                        let info = DEFEITOS_ICONS[defeitoNome];
                        if (!info) {
                          const baseNome = Object.keys(DEFEITOS_ICONS).find(k => defeitoNome.startsWith(k));
                          info = DEFEITOS_ICONS[baseNome] || { icon: "❓", color: "#888", desc: "Desconhecido" };
                        }
                        
                        // 🟢 Descrição dinâmica para variações
                        let descricaoFinal = info.desc;
                        if (defeitoNome.includes(" de ")) {
                           descricaoFinal = `Variação: ${defeitoNome.split(" de ")[1]}. ${info.desc}`;
                        } else if (defeitoNome.includes(" em ")) {
                           descricaoFinal = `Variação: ${defeitoNome.split(" em ")[1]}. ${info.desc}`;
                        }

                        return (
                          <Tooltip key={defeitoNome} arrow placement="top" title={<Box sx={{ p: 0.5 }}><Typography sx={{ fontWeight: 'bold', color: info.color, fontSize: '0.8rem' }}>{defeitoNome}</Typography><Typography sx={{ fontSize: '0.7rem', color: '#cbd5e1' }}>{descricaoFinal}</Typography></Box>}>
                            <Box sx={{ width: 36, height: 36, borderRadius: 1.5, border: `1px solid ${info.color}`, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: `0 0 8px ${info.color}44`, cursor: 'help', transition: 'transform 0.2s', '&:hover': { transform: 'scale(1.15)' } }}>
                              {info.icon}
                            </Box>
                          </Tooltip>
                        );
                      })
                    )}
                  </Box>
                </Box>

                {/* TRAÇOS (COM ÍCONES) */}
                <Box sx={{ mb: 2 }}>
                  <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>
                    🏅 {LABEL_MAP["tracos"]}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 1, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2, minHeight: 48, border: '1px solid rgba(255,255,255,0.1)' }}>
                    {(!ficha.tracos || ficha.tracos.trim() === "") ? (
                      <Typography sx={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic', alignSelf: 'center' }}>Desbloqueados ao atingir nível 5</Typography>
                    ) : (
                      ficha.tracos.split(";").map(t => t.trim()).filter(Boolean).map(tracoNome => {
                        const info = TRACOS_ICONS[tracoNome] || { icon: "❓", color: "#888", desc: "Desconhecido" };
                        return (
                          <Tooltip key={tracoNome} arrow placement="top" title={<Box sx={{ p: 0.5 }}><Typography sx={{ fontWeight: 'bold', color: info.color, fontSize: '0.8rem' }}>{tracoNome}</Typography><Typography sx={{ fontSize: '0.7rem', color: '#cbd5e1' }}>{info.desc}</Typography></Box>}>
                            <Box sx={{ width: 36, height: 36, borderRadius: 1.5, border: `1px solid ${info.color}`, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: `0 0 8px ${info.color}44`, cursor: 'help', transition: 'transform 0.2s', '&:hover': { transform: 'scale(1.15)' } }}>
                              {info.icon}
                            </Box>
                          </Tooltip>
                        );
                      })
                    )}
                  </Box>
                </Box>

                {/* TALENTOS (COM ÍCONES) */}
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography component="div" sx={{ color: '#a855f7', fontWeight: 800, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                      🌟 {LABEL_MAP["caracteristicas"]}
                    </Typography>
<Tooltip title="Editar Talentos" arrow placement="top">
  <IconButton
    size="small"
    onClick={() => setModalTalentosOpen(true)}
    sx={{
      color: '#9c27b0',
      bgcolor: 'rgba(156, 39, 176, 0.1)',
      border: '1px solid rgba(156, 39, 176, 0.3)',
      p: 0.6,
      transition: 'all 0.2s',
      '&:hover': { bgcolor: 'rgba(156, 39, 176, 0.25)', boxShadow: '0 0 12px rgba(156, 39, 176, 0.5)' }
    }}
  >
    <EditIcon sx={{ fontSize: 18 }} />
  </IconButton>
</Tooltip>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 1, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2, minHeight: 48, border: '1px solid rgba(255,255,255,0.1)' }}>
                    {(!ficha.caracteristicas || ficha.caracteristicas.trim() === "") ? (
                      <Typography sx={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic', alignSelf: 'center' }}>Nenhum talento selecionado</Typography>
                    ) : (
                      ficha.caracteristicas.split(";").map(t => t.trim()).filter(Boolean).map(talentoNome => {
                        const info = TALENTOS_ICONS[talentoNome] || { icon: "❓", color: "#888", desc: "Desconhecido" };
                        return (
                          <Tooltip key={talentoNome} arrow placement="top" title={<Box sx={{ p: 0.5 }}><Typography sx={{ fontWeight: 'bold', color: info.color, fontSize: '0.8rem' }}>{talentoNome}</Typography><Typography sx={{ fontSize: '0.7rem', color: '#cbd5e1' }}>{info.desc}</Typography></Box>}>
                            <Box sx={{ width: 36, height: 36, borderRadius: 1.5, border: `1px solid ${info.color}`, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: `0 0 8px ${info.color}44`, cursor: 'help', transition: 'transform 0.2s', '&:hover': { transform: 'scale(1.15)' } }}>
                              {info.icon}
                            </Box>
                          </Tooltip>
                        );
                      })
                    )}
                  </Box>
                </Box>
                {/* STATUS (VIDA, ENERGIA, ARMADURA, FOME, SEDE) */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6} sm={4}>
                    <Typography component="div" sx={{ color: '#ff4d4f', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>❤️ VIDA</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,77,79,0.3)', borderRadius: 2, p: 0.5 }}>
                      <TextField
                        size="small" type="number" value={ficha.pontosVida}
                        onChange={async (e) => {
                          const valor = Math.min(Number(e.target.value), pontosVidaMax);
                          setCampo("pontosVida", valor);
                          await setDoc(doc(db, "fichas", fichaId), { pontosVida: valor }, { merge: true });
                        }}
                        InputProps={{ sx: { color: '#ff4d4f', fontSize: '0.9rem', fontWeight: 'bold', height: 30, '& input': { textAlign: 'center' }, '& input[type=number]::-webkit-inner-spin-button, & input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 }, '& input[type=number]': { MozAppearance: 'textfield' } } }}
                        sx={{ width: 72, '& fieldset': { border: 'none' } }}
                      />
                      <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', flex: 1, textAlign: 'center' }}>/ {pontosVidaMax}</Typography>
                    </Box>
                    <Box sx={{ mt: 0.5 }}>
                      <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, (Number(ficha.pontosVida || 0) / pontosVidaMax) * 100))} sx={{ height: 6, borderRadius: 3, bgcolor: '#ff4d4f22', '& .MuiLinearProgress-bar': { bgcolor: '#ff4d4f' } }} />
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography component="div" sx={{ color: '#facc15', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>⚡ ENERGIA</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(250,204,21,0.3)', borderRadius: 2, p: 0.5 }}>
                      <TextField
                        size="small" type="number" value={ficha.pontosEnergia}
                        onChange={async (e) => {
                          const valor = Math.min(Number(e.target.value), pontosEnergiaMax);
                          setCampo("pontosEnergia", valor);
                          await setDoc(doc(db, "fichas", fichaId), { pontosEnergia: valor }, { merge: true });
                        }}
                        InputProps={{ sx: { color: '#facc15', fontSize: '0.9rem', fontWeight: 'bold', height: 30, '& input': { textAlign: 'center' }, '& input[type=number]::-webkit-inner-spin-button, & input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 }, '& input[type=number]': { MozAppearance: 'textfield' } } }}
                        sx={{ width: 72, '& fieldset': { border: 'none' } }}
                      />
                      <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', flex: 1, textAlign: 'center' }}>/ {pontosEnergiaMax}</Typography>
                    </Box>
                    <Box sx={{ mt: 0.5 }}>
                      <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, (Number(ficha.pontosEnergia || 0) / pontosEnergiaMax) * 100))} sx={{ height: 6, borderRadius: 3, bgcolor: '#facc1522', '& .MuiLinearProgress-bar': { bgcolor: '#facc15' } }} />
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography component="div" sx={{ color: '#00e0ff', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>🛡️ ARMADURA</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,224,255,0.3)', borderRadius: 2, p: 0.5 }}>
                      <TextField
                        size="small" type="number" value={ficha.armadura} disabled={!isMestre}
                        onChange={(e) => { if (isMestre) setCampo("armadura", Math.min(Number(e.target.value), 50)); }}
                        InputProps={{ readOnly: !isMestre, sx: { color: '#00e0ff', fontSize: '1rem', fontWeight: 'bold', height: 30, '& input': { textAlign: 'center' } } }}
                        sx={{ width: 80, '& fieldset': { border: 'none' } }}
                      />
                    </Box>
                    <Box sx={{ mt: 0.5 }}>
                      <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, (Number(ficha.armadura || 0) / 50) * 100))} sx={{ height: 6, borderRadius: 3, bgcolor: '#00e0ff22', '& .MuiLinearProgress-bar': { bgcolor: '#00e0ff' } }} />
                    </Box>
                  </Grid>

                  <Grid item xs={6} sm={6}>
                    <Typography component="div" sx={{ color: '#ff9800', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>🍖 FOME</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,152,0,0.3)', borderRadius: 2, p: 0.5 }}>
                      <TextField
                        size="small" type="number" value={ficha.fome ?? 100}
                        disabled={!isMestre}
                        onChange={async (e) => {
                          if (!isMestre) return;
                          const valor = Math.min(100, Math.max(0, Number(e.target.value)));
                          setFicha(prev => ({ ...prev, fome: valor }));
                          await setDoc(doc(db, "fichas", fichaId), { fome: valor }, { merge: true });
                        }}
                        InputProps={{ readOnly: !isMestre, sx: { color: (ficha.fome ?? 100) === 0 ? '#ef4444' : '#ff9800', fontSize: '0.85rem', fontWeight: 'bold', height: 30, '& input': { textAlign: 'center' } } }}
                        sx={{ width: 75, '& fieldset': { border: 'none' } }}
                      />
                      <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', flex: 1, textAlign: 'center' }}>%</Typography>
                    </Box>
                    <Box sx={{ mt: 0.5 }}>
                      <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, Number(ficha.fome ?? 100)))} sx={{ height: 6, borderRadius: 3, bgcolor: '#ff980022', '& .MuiLinearProgress-bar': { bgcolor: '#ff9800' } }} />
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={6}>
                    <Typography component="div" sx={{ color: '#3b82f6', fontWeight: 800, fontSize: '0.75rem', mb: 0.5, letterSpacing: 0.5 }}>💧 SEDE</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 2, p: 0.5 }}>
                      <TextField
                        size="small" type="number" value={ficha.sede ?? 100}
                        disabled={!isMestre}
                        onChange={async (e) => {
                          if (!isMestre) return;
                          const valor = Math.min(100, Math.max(0, Number(e.target.value)));
                          setFicha(prev => ({ ...prev, sede: valor }));
                          await setDoc(doc(db, "fichas", fichaId), { sede: valor }, { merge: true });
                        }}
                        InputProps={{ readOnly: !isMestre, sx: { color: '#3b82f6', fontSize: '0.9rem', fontWeight: 'bold', height: 30, '& input': { textAlign: 'center' } } }}
                        sx={{ width: 75, '& fieldset': { border: 'none' } }}
                      />
                      <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', flex: 1, textAlign: 'center' }}>%</Typography>
                    </Box>
                    <Box sx={{ mt: 0.5 }}>
                      <LinearProgress variant="determinate" value={Math.min(100, Math.max(0, Number(ficha.sede ?? 100)))} sx={{ height: 6, borderRadius: 3, bgcolor: '#3b82f622', '& .MuiLinearProgress-bar': { bgcolor: '#3b82f6' } }} />
                    </Box>
                  </Grid>
                </Grid>
                {/* BOTÃO DESCANSO */}
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
<Button
  variant="contained"
  onClick={() => setModalDescansoOpen(true)}
  startIcon={<span style={{ fontSize: '1.3rem', animation: 'float 2s ease-in-out infinite' }}>🛌</span>}
  sx={{
    background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)',
    color: '#e9d5ff',
    borderRadius: 3, 
    py: 1.2, 
    px: 3, 
    fontSize: '0.9rem',
    fontWeight: 'bold', 
    width: '100%', 
    letterSpacing: 1,
    boxShadow: '0 4px 15px rgba(168,85,247,0.3), inset 0 0 10px rgba(233,213,255,0.1)',
    border: '1px solid #a855f7',
    transition: 'all 0.3s',
    position: 'relative',
    overflow: 'hidden',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 25px rgba(168,85,247,0.6), inset 0 0 15px rgba(233,213,255,0.2)',
      background: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 100%)',
    }
  }}
>
  Descansar
</Button>
                </Box>
              </Box>
            </Box>
          </Paper>
    {/* ATRIBUTOS e PERÍCIAS continuam aqui embaixo, sem alteração */}
            <Box mt={2} sx={{
  p: 2,
  background: 'linear-gradient(180deg, rgba(168,85,247,0.18) 0%, rgba(168,85,247,0.02) 100%)',
  border: '1px solid #a855f766',
  borderRadius: 3,
  boxShadow: '0 0 25px rgba(168,85,247,0.2)',
}}>
  <Box sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 2,
    pb: 1.5,
    borderBottom: '1px solid #a855f733',
  }}>
    <Typography sx={{
      fontWeight: 900,
      fontSize: '1.15rem',
      letterSpacing: 1,
      background: 'linear-gradient(90deg, #a855f7, #e9d5ff)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }}>
      💠 ATRIBUTOS
    </Typography>
    <Chip
      label={`P.A: ${pontosAtributoRestantes}`}
      size="small"
      sx={{
        bgcolor: pontosAtributoRestantes > 0 ? '#a855f722' : '#ef444422',
        color: pontosAtributoRestantes > 0 ? '#e9d5ff' : '#ef4444',
        fontWeight: 'bold',
        border: `1px solid ${pontosAtributoRestantes > 0 ? '#a855f766' : '#ef444466'}`,
      }}
    />
  </Box>
 {Object.entries(ficha.atributos).map(([k, v]) => {
  const valorAtual = Number(v || 1);
  const temNivel6 = valorAtual === 6;
  const temNivel5 = valorAtual === 5;
  const xpAtual = atributosXP?.[k] || 0;
  const xpMaximo = valorAtual * 100;
  const xpPercent = Math.min(100, (xpAtual / xpMaximo) * 100);
  
  // Cores por atributo
  const coresAtributos = {
    forca: '#ef4444',
    destreza: '#22c55e',
    agilidade: '#3b82f6',
    constituicao: '#f97316',
    inteligencia: '#e5e5e5',
    vontade: '#facc15',
  };
  
  // Emojis por atributo
  const emojisAtributos = {
    forca: '💪',
    destreza: '🎯',
    agilidade: '🏃',
    constituicao: '🛡️',
    inteligencia: '🧠',
    vontade: '🔥',
  };
  
  const corAtributo = coresAtributos[k] || '#00e0ff';
  const emojiAtributo = emojisAtributos[k] || '⭐';
  
  return (
    <Box key={k} sx={{ mb: 1.5 }}>
      <Typography component="div" sx={{ fontSize: 14, display: 'flex', alignItems: 'center' }}>
        <span style={{ marginRight: 6 }}>{emojiAtributo}</span>
        {LABEL_MAP[k] || k}
        {temNivel5 && !temNivel6 && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setAtributoParaNivel6(k);
              setModalAtributoNivel6Open(true);
            }}
            sx={{ color: '#ffd700', ml: 0.5, p: 0, fontSize: '1rem' }}
            title="Despertar potencial divino (2 P.A + 3 P.P)"
          >
            ⭐
          </IconButton>
        )}
        {temNivel6 && (
          <span style={{ color: '#ffd700', fontWeight: 'bold', marginLeft: 8, fontSize: '0.8rem' }}>
            ✨ DIVINO ✨
          </span>
        )}
      </Typography>
      
      {/* Barra de nível */}
      <Box sx={{ position: 'relative', height: 24, display: 'flex', alignItems: 'center' }}>
<Slider
  value={Math.max(1, Math.min(valorAtual, 5))}
  min={0}
  max={5}
  step={1}
  marks={[
    { value: 1 },
    { value: 2 },
    { value: 3 },
    { value: 4 },
    { value: 5 },
  ]}
  onChange={(e, val) => {
    if (val < 1) { setSubCampo("atributos", k, 1); return; }
    const atual = Number(v || 1);
    const diferenca = val - Math.min(atual, 5);
    if (diferenca < 0) {
      if (!isMestre && !ficha?.permitirRedistribuirPontos) return;
      if (temNivel6) { setSubCampo("atributos", k, 5); return; }
    }
    if (diferenca > 0) {
      let custo = 0;
      for (let i = Math.min(atual, 5) + 1; i <= val; i++) { custo += (i - 1); }
      if (pontosAtributoRestantes < custo) return;
      setSubCampo("atributos", k, val);
      return;
    }
    setSubCampo("atributos", k, val);
  }}
  valueLabelDisplay="auto"
  sx={{
    '& .MuiSlider-thumb': {
      display: temNivel6 ? 'none' : 'block',
      bgcolor: corAtributo,
      border: `2px solid ${corAtributo}`,
      boxShadow: `0 0 8px ${corAtributo}`,
    },
    '& .MuiSlider-track': {
      background: temNivel6 ? 'linear-gradient(90deg, #ffd700, #ffaa00)' : corAtributo,
      boxShadow: temNivel6 ? '0 0 10px #ffd700' : `0 0 6px ${corAtributo}44`,
    },
    '& .MuiSlider-rail': { background: `${corAtributo}44` },
    '& .MuiSlider-mark': {
      bgcolor: `${corAtributo}cc`,
      height: 12,
      width: 2,
      borderRadius: 1,
      opacity: 1,
    },
    '& .MuiSlider-markActive': {
      bgcolor: corAtributo,
    },
  }}
/>
        {temNivel6 && (
          <Typography sx={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', color: '#ffd700', fontWeight: 'bold', fontSize: '1.2rem', textShadow: '0 0 10px #ffd700' }}>
            ★
          </Typography>
        )}
      </Box>
      
      {/* Barra de XP */}
      <Box sx={{ position: 'relative', mt: 0.3 }}>
        <LinearProgress 
          variant="determinate" 
          value={xpPercent}
          sx={{ 
            height: 8, 
            borderRadius: 4, 
            backgroundColor: `${corAtributo}22`,
            '& .MuiLinearProgress-bar': { 
              backgroundColor: corAtributo,
              boxShadow: `0 0 6px ${corAtributo}66`
            }
          }} 
        />
        <Typography 
          sx={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: 8, 
            fontWeight: 700, 
            pointerEvents: 'none',
            color: '#fff',
            textShadow: '0 0 3px rgba(0,0,0,0.9)'
          }}
        >
          {xpAtual}/{xpMaximo} XP
        </Typography>
      </Box>
    </Box>
  );
})}
            </Box>

<Box mt={2} sx={{
  p: 2,
  background: 'linear-gradient(180deg, rgba(192,192,192,0.15) 0%, rgba(192,192,192,0.02) 100%)',
  border: '1px solid #c0c0c066',
  borderRadius: 3,
  boxShadow: '0 0 25px rgba(192,192,192,0.1)',
}}>
  <Box sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 2,
    pb: 1.5,
    borderBottom: '1px solid #c0c0c033',
  }}>
    <Typography sx={{
      fontWeight: 900,
      fontSize: '1.15rem',
      letterSpacing: 1,
      background: 'linear-gradient(90deg, #c0c0c0, #ffffff)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }}>
      📖 PERÍCIAS
    </Typography>
    <Chip
      label={`P.P: ${pontosPericiaRestantes}`}
      size="small"
      sx={{
        bgcolor: pontosPericiaRestantes > 0 ? '#c0c0c022' : '#ef444422',
        color: pontosPericiaRestantes > 0 ? '#e5e5e5' : '#ef4444',
        fontWeight: 'bold',
        border: `1px solid ${pontosPericiaRestantes > 0 ? '#c0c0c066' : '#ef444466'}`,
      }}
    />
  </Box>
              {Object.entries(ficha.pericias).map(([k, v]) => {
  const valorAtual = Number(v || 0);
  const xpAtual = periciasXP?.[k] || 0;
  const xpMaximo = 100;
  const xpPercent = Math.min(100, (xpAtual / xpMaximo) * 100);
  
  const coresPericias = {
    atletismo: '#ef4444', luta: '#ef4444', armaBranca: '#ef4444',
    armaDistancia: '#22c55e',
    furtividade: '#3b82f6',
    sobrevivencia: '#f97316',
    conhecimento: '#e5e5e5', medicina: '#e5e5e5', natureza: '#e5e5e5',
    percepcao: '#e5e5e5', investigacao: '#e5e5e5', labia: '#e5e5e5', performance: '#e5e5e5',
    intimidacao: '#facc15', aura: '#facc15',
  };
  
  const emojisPericias = {
    atletismo: '🏋️', luta: '🥊', armaBranca: '⚔️',
    armaDistancia: '🏹',
    furtividade: '🌫️',
    sobrevivencia: '🏕️',
    conhecimento: '📚', medicina: '💊', natureza: '🌿',
    percepcao: '👁️', investigacao: '🔍', labia: '🗣️', performance: '🎭',
    intimidacao: '😠', aura: '✨',
  };
  
  const corPericia = coresPericias[k] || '#00e0ff';
  const emojiPericia = emojisPericias[k] || '📖';
  
  return (
    <Box key={k} sx={{ mb: 1.5 }}>
      <Typography component="div" sx={{ fontSize: 14, display: 'flex', alignItems: 'center' }}>
        <span style={{ marginRight: 6 }}>{emojiPericia}</span>
        {LABEL_MAP[k] || k}
      </Typography>
<Slider
  value={valorAtual}
  min={0}
  max={5}
  step={1}
  marks={[
    { value: 0 },
    { value: 1 },
    { value: 2 },
    { value: 3 },
    { value: 4 },
    { value: 5 },
  ]}
  disabled={
    defeitosSelecionados.some(d => {
      const info = DEFEITOS_DISPONIVEIS.find(def => def.nome === d);
      return info?.bloqueia === k;
    }) || (pontosPericiaRestantes <= 0 && Number(v || 0) === 0)
  }
  onChange={(e, val) => {
    const atual = Number(v || 0);
    const diferenca = val - atual;
    if (diferenca < 0) {
      if (!isMestre && !ficha?.permitirRedistribuirPontos) return;
    }
    if (diferenca > 0 && pontosPericiaRestantes < diferenca) return;
    setSubCampo("pericias", k, val);
  }}
  valueLabelDisplay="auto"
  sx={{
    '& .MuiSlider-track': {
      background: corPericia,
      boxShadow: `0 0 6px ${corPericia}44`,
    },
    '& .MuiSlider-rail': { background: `${corPericia}44` },
    '& .MuiSlider-thumb': {
      bgcolor: corPericia,
      border: `2px solid ${corPericia}`,
      boxShadow: `0 0 8px ${corPericia}`,
      '&:hover': { boxShadow: `0 0 0 8px ${corPericia}33` },
      '&.Mui-active': { boxShadow: `0 0 0 14px ${corPericia}33` },
      '&.Mui-disabled': { bgcolor: `${corPericia}88`, border: `2px solid ${corPericia}44` }
    },
    '& .MuiSlider-mark': {
      bgcolor: `${corPericia}cc`,
      height: 12,
      width: 2,
      borderRadius: 1,
      opacity: 1,
    },
    '& .MuiSlider-markActive': {
      bgcolor: corPericia,
    },
  }}
/>
      <Box sx={{ position: 'relative', mt: 0.3 }}>
        <LinearProgress 
          variant="determinate" 
          value={xpPercent}
          sx={{ 
            height: 8, 
            borderRadius: 4, 
            backgroundColor: `${corPericia}22`,
            '& .MuiLinearProgress-bar': { 
              backgroundColor: corPericia,
              boxShadow: `0 0 6px ${corPericia}66`
            }
          }} 
        />
        <Typography 
          sx={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            fontSize: 8, 
            fontWeight: 700, 
            pointerEvents: 'none',
            color: '#fff',
            textShadow: '0 0 3px rgba(0,0,0,0.9)'
          }}
        >
          {xpAtual}/{xpMaximo} XP
        </Typography>
      </Box>
    </Box>
  );
})}
            </Box>
            {/* 🟢 NOVA SEÇÃO DE HABILIDADES - BOTÃO QUE ABRE MODAL */}
<Box mt={2} sx={{
  p: 2,
  background: `linear-gradient(180deg, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}20 0%, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}03 100%)`,
  border: `1px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}66`,
  borderRadius: 3,
  boxShadow: `0 0 25px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}33`,
}}>
  <Box sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 1.5,
  }}>
    <Typography sx={{
      fontWeight: 900,
      fontSize: '1.15rem',
      letterSpacing: 1,
      background: `linear-gradient(90deg, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}, #ffffff)`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }}>
      ⚡ HABILIDADES AURANAS
    </Typography>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {isMestre ? (
        <TextField
          select
          size="small"
          label="Tipo de Aura"
          value={ficha.tipoAura || ""}
          onChange={(e) =>
            confirmarTipoAura(e.target.value, "mestre")
          }
          SelectProps={{ native: true }}
          sx={{
            minWidth: 170,
            bgcolor: "#021319",
            borderRadius: 1,
            input: { color: "#fff" },
            "& .MuiInputLabel-root": { color: "#00e0ff" },
          }}
        >
          <option value=""></option>

          {TIPOS_AURA.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </TextField>
      ) : (
        <Chip
          label={
            ficha.tipoAura
              ? `✨ ${ficha.tipoAura}`
              : "✨ Aura não definida"
          }
          sx={{
            bgcolor: `${CORES_AURA[ficha.tipoAura] || "#00e0ff"}22`,
            color: CORES_AURA[ficha.tipoAura] || "#00e0ff",
            border: `1px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}88`,
            fontWeight: 900,
            boxShadow: `0 0 12px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}44`,
          }}
        />
      )}
    </Box>
  </Box>

{/* 🟣 DESPERTAR DA AURA — JOGADORES E MESTRE */}
{(isMestre || (!ficha.tipoAura || ficha.tipoAuraConfirmada === false)) && (
  <Box
    sx={{
      mt: 2,
      p: 2,
      borderRadius: 3,
      background: "linear-gradient(145deg, #111827, #090d19)",
      border: "1px solid #a855f766",
      boxShadow: "0 0 25px #a855f722",
    }}
  >
    <Typography
      sx={{
        color: "#c084fc",
        fontWeight: 900,
        fontSize: "1.1rem",
        textAlign: "center",
        mb: 1,
      }}
    >
      ✨ DESPERTAR DA AURA
    </Typography>

    <Typography
      sx={{
        color: "#94a3b8",
        textAlign: "center",
        fontSize: "0.85rem",
        mb: 2,
      }}
    >
      {isMestre
        ? "O Mestre pode escolher manualmente ou utilizar o sorteador."
        : "Escolha sua Aura ou permita que o destino decida. Após a confirmação, somente o Mestre poderá alterá-la."}
    </Typography>

    {/* RESULTADO / ANIMAÇÃO */}
    {(auraSorteioAtivo || auraSorteioFinalizado) && (
      <Box
        sx={{
          textAlign: "center",
          py: 3,
          mb: 2,
          borderRadius: 3,
          border: `2px solid ${CORES_AURA[auraPreview] || "#a855f7"}`,
          background: `${CORES_AURA[auraPreview] || "#a855f7"}15`,
          boxShadow: `0 0 30px ${CORES_AURA[auraPreview] || "#a855f7"}55`,
          animation: auraSorteioAtivo
            ? "pulse 0.4s infinite alternate"
            : "none",
        }}
      >
        <Typography sx={{ color: "#94a3b8", fontSize: 12 }}>
          {auraSorteioAtivo
            ? "O DESTINO ESTÁ DECIDINDO..."
            : "✨ A AURA FOI SORTEADA!"}
        </Typography>

        <Typography
          sx={{
            color: CORES_AURA[auraPreview] || "#fff",
            fontSize: "2rem",
            fontWeight: 1000,
            textShadow: `0 0 20px ${CORES_AURA[auraPreview] || "#fff"}`,
            mt: 1,
          }}
        >
          ✨ {auraPreview || "???"}
        </Typography>
      </Box>
    )}

    {/* ESCOLHA MANUAL */}
    {!auraSorteioAtivo && !auraSorteioFinalizado && (
      <>
        <Typography
          sx={{
            color: "#cbd5e1",
            fontWeight: 800,
            mb: 1,
            fontSize: 13,
          }}
        >
          {isMestre ? "CATEGORIAS DE AURA" : "ESCOLHA SUA AURA"}
        </Typography>

        {tiposAuraDisponiveis.length > 0 ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
              gap: 1,
            }}
          >
            {tiposAuraDisponiveis.map((tipo) => (
              <Button
                key={tipo}
                disabled={auraSalvando}
                onClick={() =>
                  confirmarTipoAura(
                    tipo,
                    isMestre ? "mestre" : "manual"
                  )
                }
                sx={{
                  minHeight: 65,
                  color: CORES_AURA[tipo],
                  border: `1px solid ${CORES_AURA[tipo]}88`,
                  bgcolor: `${CORES_AURA[tipo]}12`,
                  fontWeight: 900,
                  borderRadius: 2,
                  "&:hover": {
                    bgcolor: `${CORES_AURA[tipo]}30`,
                    boxShadow: `0 0 18px ${CORES_AURA[tipo]}66`,
                    transform: "translateY(-3px)",
                  },
                }}
              >
                ✨ {tipo}
              </Button>
            ))}
          </Box>
        ) : (
          <Typography
            sx={{
              color: "#f87171",
              textAlign: "center",
              p: 2,
              fontSize: "0.85rem",
            }}
          >
            Todas as categorias de Aura disponíveis já foram definidas pelo Mestre.
          </Typography>
        )}
      </>
    )}

    {/* BOTÃO DE SORTEIO / CONFIRMAÇÃO */}
    <Button
      fullWidth
      disabled={
        auraSalvando ||
        auraSorteioAtivo ||
        tiposAuraDisponiveis.length === 0
      }
      onClick={() => {
        if (auraSorteioFinalizado) {
          confirmarTipoAura(
            auraPreview,
            isMestre ? "sorteio-mestre" : "sorteio"
          );
          return;
        }

        setAuraPreview("");
        setAuraSorteioFinalizado(false);
        setAuraSorteioAtivo(true);
      }}
      sx={{
        mt: 2,
        py: 1.5,
        color: "#fff",
        fontWeight: 900,
        fontSize: "0.95rem",
        background: auraSorteioFinalizado
          ? "linear-gradient(90deg, #16a34a, #22c55e)"
          : "linear-gradient(90deg, #7e22ce, #a855f7)",
        boxShadow: auraSorteioFinalizado
          ? "0 0 20px #22c55e66"
          : "0 0 20px #a855f766",
        "&:hover": {
          filter: "brightness(1.2)",
        },
      }}
    >
      {auraSalvando
        ? "SALVANDO..."
        : auraSorteioAtivo
        ? "🎲 SORTEANDO..."
        : auraSorteioFinalizado
        ? "🔒 CONFIRMAR ESTA AURA"
        : "🎲 SORTEAR AURA"}
    </Button>

    {/* PERMITE REALIZAR OUTRO SORTEIO */}
    {auraSorteioFinalizado && (
      <Button
        fullWidth
        disabled={auraSalvando}
        onClick={() => {
          setAuraPreview("");
          setAuraSorteioFinalizado(false);
          setAuraSorteioAtivo(true);
        }}
        sx={{
          mt: 1,
          color: "#c084fc",
          border: "1px solid #a855f766",
          fontWeight: 800,
          "&:hover": {
            bgcolor: "#a855f722",
          },
        }}
      >
        🔄 SORTEAR NOVAMENTE
      </Button>
    )}
  </Box>
)}

<Button
  variant="contained"
  fullWidth
  onClick={() => setModalHabilidadesOpen(true)}
  sx={{
    background: `linear-gradient(135deg, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"} 0%, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}aa 100%)`,
    color: '#000',
    fontWeight: 900,
    py: 1.8,
    fontSize: '1rem',
    borderRadius: 2,
    letterSpacing: 0.5,
    textShadow: '0 1px 2px rgba(255,255,255,0.3)',
    boxShadow: `0 0 20px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}55`,
    border: `2px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}`,
    '&:hover': {
      background: `linear-gradient(135deg, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}dd 0%, ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}88 100%)`,
      boxShadow: `0 0 30px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}88`,
      transform: 'scale(1.01)',
    },
    transition: 'all 0.2s',
  }}
>
  ⚡ ABRIR HABILIDADES · {ficha.habilidades?.length || 0}/{limiteHabilidades}
</Button>
</Box>
<Box mt={2} sx={{
  p: 1.5,
  background: 'linear-gradient(180deg, rgba(139,69,19,0.18) 0%, rgba(139,69,19,0.02) 100%)',
  border: '1px solid #8B451366',
  borderRadius: 3,
  boxShadow: '0 0 25px rgba(139,69,19,0.2)',
}}>
  <Button
    variant="outlined"
    startIcon={<AddIcon />}
    fullWidth
    onClick={() => setModalComprarInventarioOpen(true)}
    sx={{ 
      color: '#4caf50', 
      borderColor: '#4caf50',
      mb: 1.5
    }}
  >
    + Comprar Inventário Secundário
  </Button>

  <Box sx={{ display: 'flex', gap: 1.5 }}>
    <Button
      variant="contained"
      startIcon={<span style={{ fontSize: '1.2rem' }}>🎒</span>}
      onClick={() => setModalInventarioOpen(true)}
      sx={{
        flex: 1,
        background: 'linear-gradient(135deg, #8B4513 0%, #654321 100%)',
        color: '#fff',
        py: 1.5,
        fontSize: '0.95rem',
        fontWeight: 'bold',
        borderRadius: 2,
        border: '1px solid #8B451366',
        boxShadow: '0 0 15px rgba(139,69,19,0.3)',
        '&:hover': {
          background: 'linear-gradient(135deg, #a0522d 0%, #8B4513 100%)',
          boxShadow: '0 0 25px rgba(139,69,19,0.5)',
        },
        transition: 'all 0.2s',
      }}
    >
      INVENTÁRIO ({pesoAtual}/{pesoMaximo})
    </Button>
    <Button
      variant="contained"
      startIcon={<span style={{ fontSize: '1.2rem' }}>💰</span>}
      onClick={() => setModalDinheiroOpen(true)}
      sx={{
        flex: 1,
        background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
        color: '#fff',
        py: 1.5,
        fontSize: '0.95rem',
        fontWeight: 'bold',
        borderRadius: 2,
        border: '1px solid #22c55e66',
        boxShadow: '0 0 15px rgba(34,197,94,0.3)',
        '&:hover': {
          background: 'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
          boxShadow: '0 0 25px rgba(34,197,94,0.5)',
        },
        transition: 'all 0.2s',
      }}
    >
      CARTEIRA
    </Button>
  </Box>

{/* 🟢 INVENTÁRIOS SECUNDÁRIOS */}
{inventariosSecundarios.map((inv, idx) => (
  <Box key={inv.id} mt={1} sx={{ position: 'relative' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Button
        variant="contained"
        fullWidth
        onClick={() => {
          setInventarioSecundarioAtivo(inv.id);
          setModalInventarioSecundarioOpen(true);
        }}
        sx={{ 
          bgcolor: '#5D3A1A', 
          '&:hover': { bgcolor: '#4A2E15' }, 
          py: 1,
          fontSize: '0.95rem',
          fontWeight: 'bold',
          textAlign: 'left',
          justifyContent: 'flex-start'
        }}
        startIcon={<span>📦</span>}
      >
        {inv.nome} ({inv.itens?.length || 0}/{inv.slots})
      </Button>
      {isMestre && (
        <IconButton 
          size="small" 
          onClick={() => setEditandoNomeInventario(inv.id)}
          sx={{ color: '#ff9800' }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
    
    {/* Modal rápido para editar nome */}
    {editandoNomeInventario === inv.id && (
      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
        <TextField
          size="small"
          value={inv.nome}
          onChange={(e) => {
            const novos = inventariosSecundarios.map(i => 
              i.id === inv.id ? { ...i, nome: e.target.value } : i
            );
            setInventariosSecundarios(novos);
          }}
          onBlur={async () => {
            setEditandoNomeInventario(null);
            const ref = doc(db, "fichas", fichaId);
            await setDoc(ref, { inventariosSecundarios }, { merge: true });
          }}
          autoFocus
          sx={{ flex: 1, bgcolor: '#0f172a' }}
          InputProps={{ style: { color: '#fff' } }}
        />
        <Button 
          size="small" 
          onClick={() => setEditandoNomeInventario(null)}
          sx={{ color: '#4caf50' }}
        >
          OK
        </Button>
      </Box>
    )}
  </Box>
))}
</Box>
{/* Background — botão único */}
<Box mt={2}>
  <Button 
    variant="outlined" 
    fullWidth
    startIcon={<span style={{ fontSize: '1.2rem' }}>📖</span>}
    onClick={() => setModalBackgroundOpen(true)}
    sx={{
      color: '#e9d5ff',
      borderColor: '#9c27b0',
      py: 1.2,
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, rgba(156,39,176,0.15), rgba(156,39,176,0.05))',
      borderWidth: 2,
      '&:hover': {
        borderColor: '#a855f7',
        background: 'linear-gradient(135deg, rgba(156,39,176,0.25), rgba(156,39,176,0.1))',
        boxShadow: '0 0 20px rgba(156,39,176,0.3)',
      },
    }}
  >
    📖 BACKGROUND & HISTÓRIA {ficha.backgroundTipo ? `· ${ficha.backgroundTipo}` : ''}
  </Button>
</Box>
            {/* Botões Galeria e Salvar */}
<Box mt={2} sx={{
  display: "flex",
  justifyContent: "space-between",
  gap: 1,
  flexWrap: 'wrap',
  p: 1.5,
  background: 'linear-gradient(180deg, rgba(0,224,255,0.12) 0%, rgba(0,224,255,0.02) 100%)',
  border: '1px solid #00e0ff44',
  borderRadius: 3,
  boxShadow: '0 0 20px rgba(0,224,255,0.15)',
}}>
<Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
  <Tooltip title="Galeria de Imagens" arrow>
    <Button
      variant="outlined"
      onClick={() => setModalGaleriaOpen(true)}
      sx={{ minWidth: 'auto', p: 1, fontSize: '1.2rem', borderColor: '#9c27b088', color: '#9c27b0', '&:hover': { borderColor: '#9c27b0', bgcolor: '#9c27b011' } }}
    >
      🖼️
    </Button>
  </Tooltip>

  <Tooltip title="Fazer Backup (baixar JSON da ficha)" arrow>
    <Button
      variant="outlined"
      onClick={handleBackup}
      sx={{ minWidth: 'auto', p: 1, fontSize: '1.2rem', borderColor: '#22c55e88', color: '#22c55e', '&:hover': { borderColor: '#22c55e', bgcolor: '#22c55e11' } }}
    >
      💾
    </Button>
  </Tooltip>

  {/* 🟢 TRAVA do Restaurar — apenas Mestre vê o cadeado */}
  {isMestre && (
    <Tooltip title={restauracaoLiberada ? "Bloquear restauração para o jogador" : "Liberar restauração para o jogador"} arrow>
      <Button
        onClick={async () => {
          const novoValor = !restauracaoLiberada;
          setRestauracaoLiberada(novoValor);
          await setDoc(doc(db, "fichas", fichaId), { restauracaoLiberada: novoValor }, { merge: true });
        }}
        variant="outlined"
        sx={{
          minWidth: 'auto', p: 1, fontSize: '1.2rem',
          borderColor: restauracaoLiberada ? '#4caf5088' : '#ef444488',
          color: restauracaoLiberada ? '#4caf50' : '#ef4444',
          '&:hover': {
            borderColor: restauracaoLiberada ? '#4caf50' : '#ef4444',
            bgcolor: restauracaoLiberada ? '#4caf5011' : '#ef444411',
          },
        }}
      >
        {restauracaoLiberada ? '🔓' : '🔒'}
      </Button>
    </Tooltip>
  )}

  {/* 🟢 Botão Restaurar — só aparece/ativa se Mestre liberou (ou se for o próprio Mestre) */}
  {isMestre || restauracaoLiberada ? (
    <Tooltip title="Restaurar a partir de arquivo JSON" arrow>
      <Button
        variant="outlined"
        onClick={handleRestore}
        sx={{ minWidth: 'auto', p: 1, fontSize: '1.2rem', borderColor: '#ff980088', color: '#ff9800', '&:hover': { borderColor: '#ff9800', bgcolor: '#ff980011' } }}
      >
        📂
      </Button>
    </Tooltip>
  ) : (
    <Tooltip title="🔒 Restauração bloqueada pelo Mestre" arrow>
      <span>
        <Button
          variant="outlined"
          disabled
          sx={{ minWidth: 'auto', p: 1, fontSize: '1.2rem', color: '#64748b', borderColor: '#334155' }}
        >
          🔒
        </Button>
      </span>
    </Tooltip>
  )}
</Box>
  <Button variant="contained" color="primary" onClick={salvarFicha} disabled={saving}>
    {saving ? "Salvando..." : "Salvar Ficha"}
  </Button>
</Box>
          </Grid>

          {/* Painel da imagem */}
          <Grid item xs={12} md={3}>
            <Paper
    sx={{
      p: 2,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 1,
      background: 'linear-gradient(180deg, rgba(156,39,176,0.15) 0%, rgba(156,39,176,0.02) 100%)',
      border: '1px solid #9c27b066',
      borderRadius: 3,
      boxShadow: '0 0 25px rgba(156,39,176,0.2)',
    }}
  >
    <Typography component="div" sx={{
      fontWeight: 900,
      fontSize: '1rem',
      letterSpacing: 1,
      background: 'linear-gradient(90deg, #9c27b0, #e9d5ff)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    }}>
      ⚜ PERSONAGEM
    </Typography>

    {/* IMAGEM PRINCIPAL */}
    {ficha.imagens?.length > 0 ? (
      <img
    src={ficha.imagens[ficha.imagemPrincipalIndex || 0]}
    onClick={() => {
      setZoom(1);
      setLightboxOpen(true);
    }}
    style={{
      width: "100%",
      borderRadius: 8,
      objectFit: "cover",
      cursor: "zoom-in",
    }}
  />
    ) : (
      <Box
        sx={{
          width: "100%",
          height: 180,
          bgcolor: "#021319",
          borderRadius: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography>Sem imagem</Typography>
      </Box>
    )}

    {/* MINIATURAS COM DRAG */}
    <Box
      sx={{
        display: "flex",
        gap: 1,
        flexWrap: "wrap",
        mt: 1,
      }}
    >
    {(ficha.imagens || []).map((url, index) => (
    <Box
      key={url}
      sx={{
        position: "relative",
        width: 70,
        height: 70,
      }}
    >
      <img
        src={url}
        draggable
        onClick={async () => {
    const novaFicha = {
      ...ficha,
      imagemPrincipalIndex: index,
      imagemPersonagem: ficha.imagens[index],
    };

    setFicha(novaFicha);

    const ref = doc(db, "fichas", fichaId);
    await setDoc(ref, {
      imagemPrincipalIndex: index,
      imagemPersonagem: ficha.imagens[index],
    }, { merge: true });
  }}
        onDragStart={(e) => {
          e.dataTransfer.setData("index", index);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          const from = Number(e.dataTransfer.getData("index"));
          const to = index;

          const novas = [...ficha.imagens];
          const [movida] = novas.splice(from, 1);
          novas.splice(to, 0, movida);

          const novaFicha = {
            ...ficha,
            imagens: novas,
            imagemPrincipalIndex: 0,
            imagemPersonagem: novas[0],
          };

          setFicha(novaFicha);

          const ref = doc(db, "fichas", fichaId);
          await setDoc(ref, novaFicha, { merge: true });
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: 6,
          cursor: "grab",
          border:
            index === (ficha.imagemPrincipalIndex || 0)
              ? "3px solid gold"
              : "1px solid #333",
        }}
      />

      {/* BOTÃO DEFINIR PRINCIPAL */}
      {index !== ficha.imagemPrincipalIndex && (
        <Button
          size="small"
          variant="contained"
          sx={{
            position: "absolute",
            bottom: 2,
            left: 2,
            fontSize: 10,
            minWidth: 0,
            px: 1,
          }}
          onClick={async () => {
            const novaFicha = {
              ...ficha,
              imagemPrincipalIndex: index,
              imagemPersonagem: ficha.imagens[index],
            };

            setFicha(novaFicha);

            const ref = doc(db, "fichas", fichaId);
            await setDoc(ref, {
              imagemPrincipalIndex: index,
              imagemPersonagem: ficha.imagens[index],
            }, { merge: true });
          }}
        >
          ⭐
        </Button>
      )}

      {/* BOTÃO REMOVER */}
      <IconButton
        size="small"
        color="error"
        sx={{
          position: "absolute",
          top: -10,
          right: -10,
          bgcolor: "#111",
        }}
        onClick={async () => {
          const novas = ficha.imagens.filter((_, i) => i !== index);

          const novoIndex =
            index === ficha.imagemPrincipalIndex ? 0 : ficha.imagemPrincipalIndex;

          const novaFicha = {
            ...ficha,
            imagens: novas,
            imagemPrincipalIndex: novas.length ? novoIndex : 0,
            imagemPersonagem: novas.length ? novas[novoIndex] : "",
          };

          setFicha(novaFicha);

          const ref = doc(db, "fichas", fichaId);
          await setDoc(ref, novaFicha, { merge: true });
        }}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Box>
  ))}
    </Box>

    <Button
      variant="outlined"
      component="label"
      sx={{ mt: 1, width: "100%" }}
    >
      Upload Imagem
      <input
        type="file"
        accept="image/*"
        hidden
        onChange={handleUploadImagem}
      />
    </Button>
  </Paper>
                  </Grid>
        </Grid>

        {lightboxOpen && (
  <Box
    onClick={() => setLightboxOpen(false)}
    sx={{
      position: "fixed",
      inset: 0,
      bgcolor: "rgba(0,0,0,0.85)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
    }}
  >
    <LightboxImage
      src={lightboxSrc || ficha.imagens?.[ficha.imagemPrincipalIndex || 0]}
      zoom={zoom}
      setZoom={setZoom}
    />
  </Box>
)}
      {/* Modal de Defeitos */}
      <Dialog 
        open={modalDefeitosOpen} 
        onClose={() => setModalDefeitosOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { bgcolor: '#0f172a', border: '1px solid #334155', borderRadius: 3 } }}
      >
        <DialogTitle sx={{ bgcolor: '#1a1a2e', color: '#fff', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <span style={{ fontSize: '1.5rem' }}>🎭</span>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Selecionar Defeitos</Typography>
          </Box>
          <Chip 
            label={`+${pontosPericiaExtras} P.P Extras`} 
            sx={{ bgcolor: 'rgba(0, 224, 255, 0.15)', color: '#00e0ff', fontWeight: 'bold', border: '1px solid #00e0ff44' }} 
          />
        </DialogTitle>
        
        <DialogContent sx={{ bgcolor: '#0f172a', color: '#fff', p: 3 }}>
          {[1, 2, 3].map(nivel => (
            <Box key={nivel} sx={{ mb: 4 }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: nivel === 1 ? '#4caf50' : nivel === 2 ? '#ff9800' : '#f44336',
                  fontWeight: 900,
                  mb: 2,
                  borderBottom: `2px solid ${nivel === 1 ? '#4caf50' : nivel === 2 ? '#ff9800' : '#f44336'}33`,
                  pb: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: nivel === 1 ? '#4caf50' : nivel === 2 ? '#ff9800' : '#f44336' }} />
                Nível {nivel} {nivel === 3 && '(Bloqueia Perícia)'}
              </Typography>
              
              <Grid container spacing={2}>
                {DEFEITOS_DISPONIVEIS.filter(d => d.nivel === nivel).map(defeito => {
                  const isSelected = defeitosSelecionados.includes(defeito.nome) || 
                                     defeitosSelecionados.some(d => d.startsWith(defeito.nome + " de ") || d.startsWith(defeito.nome + " em ") || d.startsWith(defeito.nome + " a "));
                  const isBlocked = defeito.bloqueia && 
                    defeitosSelecionados.some(d => {
                      const info = DEFEITOS_DISPONIVEIS.find(def => d.startsWith(def.nome));
                      return info?.bloqueia === defeito.bloqueia;
                    });
                  
                  // Calcula os pontos dinâmicos para ESTE card específico
                  const countVariacoes = defeito.variacoes 
                    ? defeito.variacoes.filter(v => defeitosSelecionados.includes(`${defeito.nome} de ${v}`)).length 
                    : (defeitosSelecionados.includes(defeito.nome) ? 1 : 0);
                  const pontosCalculados = countVariacoes > 0 ? defeito.pontos + (0.5 * (countVariacoes - 1)) : 0;
                  const pontosExibicao = Math.floor(pontosCalculados);

                  return (
                    <Grid item xs={12} key={defeito.nome}>
                      <Paper 
                        sx={{ 
                          p: 2, 
                          bgcolor: isSelected ? 'rgba(30, 58, 95, 0.45)' : 'rgba(15, 23, 42, 0.6)',
                          border: isSelected ? '1px solid #00e0ff' : '1px solid #334155',
                          borderRadius: 2,
                          transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                          boxShadow: isSelected ? '0 0 20px rgba(0, 224, 255, 0.2)' : 'none',
                          '&:hover': { 
                            bgcolor: isSelected ? 'rgba(30, 58, 95, 0.55)' : 'rgba(30, 41, 59, 0.85)', 
                            borderColor: '#00e0ff88',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 10px 24px rgba(0,224,255,0.18)',
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={isSelected}
                                disabled={isBlocked && !isSelected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    if (defeito.variacoes && defeito.variacoes.length > 0) {
                                      setDefeitosSelecionados([...defeitosSelecionados, `${defeito.nome} de ${defeito.variacoes[0]}`]);
                                    } else {
                                      setDefeitosSelecionados([...defeitosSelecionados, defeito.nome]);
                                    }
                                  } else {
                                    setDefeitosSelecionados(defeitosSelecionados.filter(d => !d.startsWith(defeito.nome)));
                                  }
                                }}
                                sx={{ color: '#00e0ff', '&.Mui-checked': { color: '#00e0ff' } }}
                              />
                            }
                            label={
                              <Box sx={{ ml: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 'bold', color: isSelected ? '#00e0ff' : '#fff', fontSize: '1.05rem' }}>
                                  {defeito.nome}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                                  +{defeito.pontos} P.P Base {defeito.bloqueia && `| Bloqueia: ${LABEL_MAP[defeito.bloqueia]}`}
                                </Typography>
                              </Box>
                            }
                          />
                          
                          {isSelected && (
                            <Chip 
                              label={`+${pontosExibicao} P.P`} 
                              size="small"
                              sx={{ bgcolor: '#22c55e', color: '#000', fontWeight: 'bold' }}
                            />
                          )}
                        </Box>
                        
                        {/* SELEÇÃO MÚLTIPLA DE VARIAÇÕES */}
                        {isSelected && defeito.variacoes && defeito.variacoes.length > 0 && (
                          <Box sx={{ mt: 2, pl: 5, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {defeito.variacoes.map(variacao => {
                              const nomeCompleto = `${defeito.nome} de ${variacao}`;
                              const isVariacaoSelecionada = defeitosSelecionados.includes(nomeCompleto);
                              
                              return (
                                <Chip
                                  key={variacao}
                                  label={variacao}
                                  size="small"
                                  onClick={() => {
                                    if (isVariacaoSelecionada) {
                                      setDefeitosSelecionados(prev => prev.filter(d => d !== nomeCompleto));
                                    } else {
                                      setDefeitosSelecionados(prev => [...prev, nomeCompleto]);
                                    }
                                  }}
                                  sx={{
                                    bgcolor: isVariacaoSelecionada ? '#00e0ff' : 'rgba(0, 224, 255, 0.1)',
                                    color: isVariacaoSelecionada ? '#000' : '#00e0ff',
                                    fontWeight: isVariacaoSelecionada ? 'bold' : 'normal',
                                    border: isVariacaoSelecionada ? '1px solid #00e0ff' : '1px solid #00e0ff44',
                                    cursor: 'pointer',
                                    transition: 'all 0.18s ease',
                                    animation: isVariacaoSelecionada ? 'chipPop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
                                    '&:hover': { 
                                      bgcolor: isVariacaoSelecionada ? '#00e0ff' : 'rgba(0, 224, 255, 0.22)',
                                      transform: 'translateY(-1px) scale(1.05)',
                                      boxShadow: '0 4px 12px rgba(0,224,255,0.3)',
                                    }
                                  }}
                                />
                              );
                            })}
                          </Box>
                        )}
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          ))}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid #334155', bgcolor: '#1a1a2e' }}>
          <Button 
            onClick={() => setDefeitosSelecionados([])} 
            sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}
          >
            Limpar Seleção
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button onClick={() => setModalDefeitosOpen(false)} sx={{ color: '#94a3b8' }}>
            Cancelar
          </Button>
          <Button 
            variant="contained"
            color="error"
            onClick={async () => {
              await salvarDefeitos([]);
              setModalDefeitosOpen(false);
            }}
            sx={{ fontWeight: 'bold' }}
          >
            LIMPAR TUDO
          </Button>
          <Button 
            variant="contained"
            onClick={async () => {
              await salvarDefeitos(defeitosSelecionados);
              setModalDefeitosOpen(false);
            }}
            sx={{ bgcolor: '#22c55e', color: '#000', fontWeight: 'bold', '&:hover': { bgcolor: '#16a34a' } }}
          >
            Salvar Defeitos
          </Button>
        </DialogActions>
      </Dialog>
      {/* Modal Calendário */}
      <Dialog 
        open={calendarioOpen} 
        onClose={() => setCalendarioOpen(false)} 
        maxWidth="xs" 
        fullWidth
        PaperProps={{ sx: { bgcolor: '#1a1a2e', border: '2px solid #00e0ff', borderRadius: 3, background: 'linear-gradient(145deg, #0f172a, #1a1a2e)' } }}
      >
        <DialogTitle sx={{ color: '#00e0ff', textAlign: 'center', borderBottom: '1px solid rgba(0,224,255,0.2)', pb: 2 }}>
          <span style={{ fontSize: '1.5rem', marginRight: 8 }}>📅</span>
          Data de Nascimento
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
            <TextField
              label="Dia"
              type="number"
              value={nascimentoDia}
              onChange={(e) => setNascimentoDia(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
              inputProps={{ min: 1, max: 100 }}
              fullWidth
              InputProps={{ 
                startAdornment: <InputAdornment position="start">☀️</InputAdornment>,
                sx: { bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 } 
              }}
              sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover fieldset': { borderColor: '#00e0ff' }, '&.Mui-focused fieldset': { borderColor: '#00e0ff' } } }}
            />
            
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#94a3b8' }}>Estação</InputLabel>
              <Select
                value={nascimentoEstacao}
                label="Estação"
                onChange={(e) => setNascimentoEstacao(e.target.value)}
                sx={{ bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2, '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#00e0ff' }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00e0ff' } }}
                MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff' } } }}
              >
                <MenuItem value={1}>🌸 Primavera (84 dias)</MenuItem>
                <MenuItem value={2}>☀️ Verão (100 dias)</MenuItem>
                <MenuItem value={3}>🍂 Outono (84 dias)</MenuItem>
                <MenuItem value={4}>❄️ Inverno (100 dias)</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Ano"
              type="number"
              value={nascimentoAno}
              onChange={(e) => setNascimentoAno(Math.min(hud?.world?.year || 879, Math.max(1, parseInt(e.target.value) || 1)))}
              inputProps={{ min: 1, max: hud?.world?.year || 879 }}
              fullWidth
              InputProps={{ 
                startAdornment: <InputAdornment position="start">⏳</InputAdornment>,
                sx: { bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2 } 
              }}
              sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' }, '&:hover fieldset': { borderColor: '#00e0ff' }, '&.Mui-focused fieldset': { borderColor: '#00e0ff' } } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(0,224,255,0.2)' }}>
          <Button onClick={() => setCalendarioOpen(false)} sx={{ color: '#94a3b8' }}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              setCampo("idade", `${nascimentoDia}/${nascimentoEstacao}/${nascimentoAno}`);
              setCalendarioOpen(false);
            }}
            sx={{ bgcolor: '#00e0ff', color: '#000', fontWeight: 'bold', '&:hover': { bgcolor: '#00bcd4' } }}
          >
            Confirmar Data
          </Button>
        </DialogActions>
      </Dialog>
      {/* Modal Dinheiro */}
      <Dialog 
        open={modalDinheiroOpen} 
        onClose={() => setModalDinheiroOpen(false)} 
        maxWidth="md" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: 'rgba(15, 23, 42, 0.95)', 
            backdropFilter: 'blur(12px)',
            borderRadius: 4, 
            border: '1px solid rgba(34, 197, 94, 0.3)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5), inset 0 0 30px rgba(34,197,94,0.05)',
            backgroundImage: 'radial-gradient(circle at top right, rgba(34, 197, 94, 0.1), transparent 40%)'
          } 
        }}
      >
        <DialogTitle sx={{ 
          color: '#fff', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          pb: 2
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ 
              width: 40, height: 40, borderRadius: 2, 
              bgcolor: 'rgba(34, 197, 94, 0.15)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(34, 197, 94, 0.3)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>💳</span>
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: 0.5 }}>Minhas Carteiras</Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>Gerencie seus fundos e transferências</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="outlined" 
              size="small" 
              startIcon={<span>🔄</span>}
              onClick={() => { 
                const carregar = async () => {
                  const col = collection(db, "fichas"); const snapshot = await getDocs(col); const jogadores = [];
                  const fichaAtual = await getDoc(doc(db, "fichas", fichaId));
                  if (fichaAtual.exists()) jogadores.push({ id: fichaId, nome: fichaAtual.data().nome || "Você mesmo", carteiras: fichaAtual.data().carteiras || [] });
                  snapshot.forEach((doc) => { if (doc.id !== fichaId) jogadores.push({ id: doc.id, nome: doc.data().nome || doc.id, carteiras: doc.data().carteiras || [] }); });
                  setListaJogadores(jogadores); setModalTransferenciaOpen(true);
                }; carregar();
              }} 
              sx={{ borderColor: '#3b82f6', color: '#3b82f6', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}
            >
              Transferir
            </Button>
            <Button 
              variant="outlined" 
              size="small" 
              startIcon={<span>💸</span>}
              onClick={() => setModalPagamentoOpen(true)} 
              sx={{ borderColor: '#ff9800', color: '#ff9800', '&:hover': { bgcolor: 'rgba(255, 152, 0, 0.1)' } }}
            >
              Pagar
            </Button>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          {/* TOTAL GERAL */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 4,
            p: 3,
            bgcolor: 'rgba(0,0,0,0.4)',
            borderRadius: 3,
            border: '1px solid rgba(34, 197, 94, 0.2)',
            background: 'linear-gradient(90deg, rgba(34,197,94,0.1) 0%, transparent 100%)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Box sx={{ position: 'absolute', right: -20, top: -20, fontSize: '8rem', opacity: 0.03 }}>$</Box>
            <Box>
              <Typography variant="overline" sx={{ color: '#94a3b8', letterSpacing: 2, fontWeight: 700 }}>Saldo Total Acumulado</Typography>
              <Typography variant="h3" sx={{ color: '#4caf50', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1 }}>
                <span style={{ fontSize: '1.5rem', color: '#22c55e' }}>$</span>
                {(carteiras || []).reduce((total, c) => total + (Number(c.valor) || 0), 0).toLocaleString('pt-BR')}
              </Typography>
            </Box>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={() => { setNovaCarteiraNome(""); setNovoCarteiraIcone("👛"); setModalNovaCarteiraOpen(true); }} 
              sx={{ 
                bgcolor: '#22c55e', 
                color: '#000', 
                fontWeight: 'bold',
                borderRadius: 2,
                boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)',
                '&:hover': { bgcolor: '#16a34a', transform: 'translateY(-2px)', boxShadow: '0 6px 20px rgba(34, 197, 94, 0.6)' },
                transition: 'all 0.2s'
              }}
            >
              Nova Carteira
            </Button>
          </Box>

          {/* LISTA DE CARTEIRAS (ESTILO CARTÃO) */}
          <Grid container spacing={3}>
            {(Array.isArray(carteiras) ? carteiras : []).map((c, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Paper sx={{ 
                  position: 'relative',
                  p: 3, 
                  bgcolor: '#0f172a', 
                  borderRadius: 4, 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                  '&:hover': { 
                    borderColor: '#22c55e', 
                    transform: 'translateY(-4px)', 
                    boxShadow: '0 10px 30px rgba(34,197,94,0.15)',
                    '& .action-buttons': { opacity: 1, transform: 'translateY(0)' }
                  } 
                }}>
                  {/* Linha Decorativa */}
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #22c55e, #00e0ff)' }} />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ 
                      fontSize: '2.5rem', 
                      lineHeight: 1, 
                      p: 1.5,
                      bgcolor: 'rgba(255,255,255,0.03)',
                      borderRadius: 3,
                      border: '1px solid rgba(255,255,255,0.05)'
                    }}>
                      {c.icone || '👛'}
                    </Box>
                    
                    {/* Botões de Ação no Hover */}
                    <Box className="action-buttons" sx={{ 
                      display: 'flex', 
                      gap: 1, 
                      opacity: 0, 
                      transform: 'translateY(-10px)',
                      transition: 'all 0.2s ease'
                    }}>
                      <IconButton 
                        size="small" 
                        onClick={() => setEditandoCarteira({ index, icone: c.icone || '👛', nome: c.nome, valor: c.valor })} 
                        sx={{ color: '#00e0ff', bgcolor: 'rgba(0, 224, 255, 0.1)', '&:hover': { bgcolor: 'rgba(0, 224, 255, 0.2)' } }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        onClick={() => {
                          const carteiraParaExcluir = carteiras[index];
                          if (carteiraParaExcluir.nome === "Bolso") { alert("🔒 A carteira 'Bolso' é permanente!"); return; }
                          const outrasCarteiras = carteiras.filter((_, i) => i !== index);
                          if (carteiraParaExcluir.valor > 0 && outrasCarteiras.length > 0) {
                            const destino = prompt(`⚠️ A carteira "${carteiraParaExcluir.nome}" tem $ ${carteiraParaExcluir.valor}.\nDigite o nome da carteira para transferir o saldo:\nOpções: ${outrasCarteiras.map(c => c.nome).join(', ')}`);
                            if (destino) {
                              const carteiraDestino = outrasCarteiras.find(c => c.nome.toLowerCase() === destino.toLowerCase());
                              if (carteiraDestino) {
                                const novasCarteiras = outrasCarteiras.map(c => c.nome === carteiraDestino.nome ? { ...c, valor: Number(c.valor || 0) + Number(carteiraParaExcluir.valor) } : c);
                                setCarteiras(novasCarteiras);
                              } else { alert('❌ Carteira não encontrada!'); return; }
                            } else { return; }
                          } else if (carteiraParaExcluir.valor > 0 && outrasCarteiras.length === 0) {
                            alert('❌ Não é possível excluir a última carteira com dinheiro!'); return;
                          } else { setCarteiras(outrasCarteiras); }
                        }} 
                        sx={{ color: '#ef4444', bgcolor: 'rgba(239, 68, 68, 0.1)', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.2)' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  <Box sx={{ mt: 1 }}>
                    <Typography sx={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                      {c.nome}
                    </Typography>
                    <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: '1.8rem', display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                      <span style={{ color: '#4caf50', fontSize: '1.2rem' }}>$</span>
                      {Number(c.valor || 0).toLocaleString('pt-BR')}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255,255,255,0.05)', bgcolor: 'rgba(0,0,0,0.2)' }}>
          <Button onClick={() => setModalDinheiroOpen(false)} sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}>
            Fechar
          </Button>
          <Button 
            variant="contained" 
            onClick={async () => {
              const carteirasFinal = Array.isArray(carteiras) 
                ? carteiras.some((c) => c.nome === "Bolso") 
                  ? carteiras.map(c => ({ ...c, icone: c.icone || "👛" }))
                  : [{ nome: "Bolso", valor: 0, icone: "👛" }, ...carteiras.map(c => ({ ...c, icone: c.icone || "👛" }))]
                : [{ nome: "Bolso", valor: 0, icone: "👛" }];

              const ref = doc(db, "fichas", fichaId);
              await setDoc(ref, { carteiras: carteirasFinal }, { merge: true });
              setFicha(p => ({ ...p, carteiras: carteirasFinal }));
              setCarteiras(carteirasFinal);
              setModalDinheiroOpen(false);
            }} 
            sx={{ 
              bgcolor: '#22c55e', 
              color: '#000', 
              fontWeight: 'bold',
              px: 4,
              borderRadius: 2,
              boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
              '&:hover': { bgcolor: '#16a34a', transform: 'translateY(-2px)' },
              transition: 'all 0.2s'
            }}
          >
            💾 Salvar e Fechar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Nova Carteira / Editar Carteira */}
      <Dialog 
        open={modalNovaCarteiraOpen || editandoCarteira !== null} 
        onClose={() => { setModalNovaCarteiraOpen(false); setEditandoCarteira(null); }} 
        maxWidth="xs" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: '#0f172a', 
            borderRadius: 4, 
            border: '1px solid rgba(34, 197, 94, 0.4)',
            backgroundImage: 'linear-gradient(180deg, rgba(34, 197, 94, 0.05) 0%, transparent 100%)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          } 
        }}
      >
        <DialogTitle sx={{ color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 1 }}>
          {editandoCarteira ? <EditIcon sx={{ color: '#00e0ff' }} /> : <AddIcon sx={{ color: '#22c55e' }} />}
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            {editandoCarteira ? 'Editar Carteira' : 'Nova Carteira'}
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3 }}>
          <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            Escolha um Ícone
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            gap: 1, 
            flexWrap: 'wrap', 
            mb: 3, 
            p: 1.5, 
            bgcolor: 'rgba(0,0,0,0.3)', 
            borderRadius: 3, 
            border: '1px solid rgba(255,255,255,0.05)' 
          }}>
            {EMOJIS_CARTEIRA.map(e => (
              <IconButton 
                key={e} 
                onClick={() => editandoCarteira ? setEditandoCarteira(prev => ({ ...prev, icone: e })) : setNovoCarteiraIcone(e)} 
                sx={{ 
                  fontSize: '1.5rem', 
                  border: (editandoCarteira?.icone === e || (!editandoCarteira && novoCarteiraIcone === e)) ? '2px solid #22c55e' : '2px solid transparent', 
                  borderRadius: 2,
                  bgcolor: (editandoCarteira?.icone === e || (!editandoCarteira && novoCarteiraIcone === e)) ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
                  transition: 'all 0.2s',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                }}
              >
                {e}
              </IconButton>
            ))}
          </Box>
          
          <TextField 
            label="Nome da Carteira" 
            fullWidth 
            value={editandoCarteira ? editandoCarteira.nome : novaCarteiraNome} 
            onChange={e => editandoCarteira ? setEditandoCarteira(prev => ({ ...prev, nome: e.target.value })) : setNovaCarteiraNome(e.target.value)} 
            sx={{ 
              mb: 2, 
              '& .MuiOutlinedInput-root': {
                bgcolor: 'rgba(0,0,0,0.2)',
                '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                '&:hover fieldset': { borderColor: '#22c55e' },
                '&.Mui-focused fieldset': { borderColor: '#22c55e' },
              },
              input: { color: '#fff', fontWeight: 'bold' } 
            }} 
            InputLabelProps={{ sx: { color: '#94a3b8' } }} 
          />
          
          {editandoCarteira && (
            <TextField 
              label="Valor" 
              type="number" 
              fullWidth 
              value={editandoCarteira.valor} 
              onChange={e => setEditandoCarteira(prev => ({ ...prev, valor: Number(e.target.value) }))} 
              disabled={!isMestre} 
              InputProps={{ 
                startAdornment: <InputAdornment position="start" sx={{ color: '#4caf50', fontWeight: 'bold' }}>$</InputAdornment>
              }}
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(0,0,0,0.2)',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover fieldset': { borderColor: '#22c55e' },
                  '&.Mui-focused fieldset': { borderColor: '#22c55e' },
                },
                input: { color: '#4caf50', fontWeight: 'bold', fontSize: '1.1rem' } 
              }} 
              InputLabelProps={{ sx: { color: '#94a3b8' } }} 
            />
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Button onClick={() => { setModalNovaCarteiraOpen(false); setEditandoCarteira(null); }} sx={{ color: '#94a3b8' }}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            onClick={() => {
              if (editandoCarteira) {
                const novas = [...carteiras];
                novas[editandoCarteira.index] = { icone: editandoCarteira.icone, nome: editandoCarteira.nome, valor: editandoCarteira.valor };
                setCarteiras(novas);
                setEditandoCarteira(null);
              } else {
                if (!novaCarteiraNome.trim()) return alert("Digite um nome!");
                if (carteiras.some(c => c.nome === novaCarteiraNome && novaCarteiraNome === "Bolso")) return alert("Nome reservado!");
                setCarteiras([...carteiras, { icone: novoCarteiraIcone, nome: novaCarteiraNome, valor: 0 }]);
                setNovaCarteiraNome("");
                setModalNovaCarteiraOpen(false);
              }
            }}
            sx={{ 
              bgcolor: '#22c55e', 
              color: '#000', 
              fontWeight: 'bold',
              px: 3,
              '&:hover': { bgcolor: '#16a34a' }
            }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
      {/* Modal Transferência */}
<Dialog open={modalTransferenciaOpen} onClose={() => setModalTransferenciaOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>🔄 Transferir Dinheiro 💸</DialogTitle>
  <DialogContent sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>👤 Jogador Destino</InputLabel>
                <Select
          value={jogadorSelecionado}
          label="👤 Jogador Destino"
          onChange={(e) => setJogadorSelecionado(e.target.value)}
          sx={{ color: '#fff' }}
          MenuProps={{ PaperProps: { sx: { bgcolor: "#0f172a", color: "#fff", maxHeight: 400 } } }}
        >
          <MenuItem value="">-- 👇 Selecione o destino --</MenuItem>
          <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #4caf50', mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
              ── 👤 PERSONAGENS DO JOGADOR ──
            </Typography>
          </MenuItem>
          {listaJogadores.filter(j => (j.tipoFicha || "PJ") === "PJ").map(jogador => (
            <MenuItem key={jogador.id} value={jogador.id} sx={{ pl: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#4caf50') : '#4caf50' }} />
                <Typography sx={{ color: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#fff') : '#fff', fontSize: '0.85rem' }}>
                  {jogador.nome}
                </Typography>
              </Box>
            </MenuItem>
          ))}
          {listaJogadores.some(j => j.tipoFicha === "PM") && (
            <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #ff9800', mt: 1 }}>
              <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                ── 👑 PERSONAGENS DO MESTRE ──
              </Typography>
            </MenuItem>
          )}
          {listaJogadores.filter(j => j.tipoFicha === "PM").map(jogador => (
            <MenuItem key={jogador.id} value={jogador.id} sx={{ pl: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#ff9800') : '#ff9800' }} />
                <Typography sx={{ color: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#fff') : '#fff', fontSize: '0.85rem' }}>
                  {jogador.nome}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>📤 Sua Carteira (Origem)</InputLabel>
        <Select
          value={carteiraOrigem}
          label="📤 Sua Carteira (Origem)"
          onChange={(e) => setCarteiraOrigem(e.target.value)}
          sx={{ color: '#fff' }}
        >
                                {(Array.isArray(carteiras) ? carteiras : []).map((c, index) => (
            <MenuItem key={c.nome} value={c.nome}>👛 {c.nome} (Saldo: 💰 {c.valor})</MenuItem>
          ))}
        </Select>
      </FormControl>
      
      {jogadorSelecionado && (
        <FormControl fullWidth>
          <InputLabel sx={{ color: '#fff' }}>📥 Carteira Destino</InputLabel>
          <Select
            value={carteiraDestino}
            label="📥 Carteira Destino"
            onChange={(e) => setCarteiraDestino(e.target.value)}
            sx={{ color: '#fff' }}
          >
            {listaJogadores.find(j => j.id === jogadorSelecionado)?.carteiras.map(c => (
              <MenuItem key={c.nome} value={c.nome}>👛 {c.nome}</MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      
      <TextField
        label="💵 Valor da Transferência"
        type="text"
        value={valorTransferencia}
        onChange={(e) => {
          const valor = Number(e.target.value);
          const maximo = carteiraOrigem ? carteiras.find(c => c.nome === carteiraOrigem)?.valor || 0 : 0;
          if (valor <= maximo) {
            setValorTransferencia(valor);
          }
        }}
        InputProps={{ 
          startAdornment: <InputAdornment position="start">💰</InputAdornment>,
          endAdornment: carteiraOrigem && (
            <InputAdornment position="end">
              <Button 
                size="small" 
                onClick={() => {
                  const maximo = carteiras.find(c => c.nome === carteiraOrigem)?.valor || 0;
                  setValorTransferencia(maximo);
                }}
                sx={{ minWidth: 'auto', p: 0.5 }}
              >
                MAX
              </Button>
            </InputAdornment>
          )
        }}
        sx={{ input: { color: '#fff' } }}
        helperText={carteiraOrigem ? `💰 Máximo disponível: ${carteiras.find(c => c.nome === carteiraOrigem)?.valor || 0}` : "👉 Selecione uma carteira de origem"}
        FormHelperTextProps={{ sx: { color: '#aaa' } }}
      />
    </Box>
  </DialogContent>
  <DialogActions sx={{ bgcolor: '#1a1a2e' }}>
    <Button onClick={() => setModalTransferenciaOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
    <Button variant="contained" onClick={realizarTransferencia} sx={{ bgcolor: '#1976d2', fontWeight: 'bold' }}>🚀 Transferir Agora</Button>
  </DialogActions>
</Dialog>

      {/* Modal Pagamento */}
      <Dialog open={modalPagamentoOpen} onClose={() => setModalPagamentoOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>💳 Realizar Pagamento 💸</DialogTitle>
        <DialogContent sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#fff' }}>👛 Carteira</InputLabel>
              <Select
                value={carteiraPagamento}
                label="👛 Carteira"
                onChange={(e) => setCarteiraPagamento(e.target.value)}
                sx={{ color: '#fff' }}
              >
                                      {(Array.isArray(carteiras) ? carteiras : []).map((c, index) => (
                  <MenuItem key={c.nome} value={c.nome}>👛 {c.nome} (Saldo: 💰 {c.valor})</MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
  label="💵 Valor do Pagamento"
  type="number"
  value={valorPagamento}
  onChange={(e) => {
    const valor = Number(e.target.value);
    const maximo = carteiraPagamento ? carteiras.find(c => c.nome === carteiraPagamento)?.valor || 0 : 0;
    if (valor <= maximo) {
      setValorPagamento(valor);
    }
  }}
  InputProps={{ 
    startAdornment: <InputAdornment position="start">💰</InputAdornment>,
    endAdornment: carteiraPagamento && (
      <InputAdornment position="end">
        <Button 
          size="small" 
          onClick={() => {
            const maximo = carteiras.find(c => c.nome === carteiraPagamento)?.valor || 0;
            setValorPagamento(maximo);
          }}
          sx={{ minWidth: 'auto', p: 0.5 }}
        >
          MAX
        </Button>
      </InputAdornment>
    )
  }}
  sx={{ input: { color: '#fff' } }}
  helperText={carteiraPagamento ? `💰 Máximo disponível: ${carteiras.find(c => c.nome === carteiraPagamento)?.valor || 0}` : "👉 Selecione uma carteira"}
  FormHelperTextProps={{ sx: { color: '#aaa' } }}
/>
          </Box>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#1a1a2e' }}>
          <Button onClick={() => setModalPagamentoOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
          <Button variant="contained" onClick={realizarPagamento} sx={{ bgcolor: '#ff9800', fontWeight: 'bold' }}>💸 Pagar Agora</Button>
        </DialogActions>
      </Dialog>
{/* 🟢 MODAL NÍVEL 6 DE ATRIBUTO */}
<Dialog 
  open={modalAtributoNivel6Open} 
  onClose={() => setModalAtributoNivel6Open(false)}
  maxWidth="xs"
  fullWidth
  PaperProps={{ sx: { bgcolor: '#1a1a2e', color: '#fff', border: '2px solid #ffd700' } }}
>
  <DialogTitle sx={{ textAlign: 'center', color: '#ffd700' }}>
    ⭐ Despertar Potencial Divino ⭐
  </DialogTitle>
  <DialogContent>
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <Typography variant="h2" sx={{ mb: 2 }}>✨</Typography>
      <Typography sx={{ mb: 2 }}>
        Alcançar o <strong style={{ color: '#ffd700' }}>Nível 6</strong> em <strong>{LABEL_MAP[atributoParaNivel6] || atributoParaNivel6}</strong>?
      </Typography>
<Typography sx={{ color: '#ffd700', fontWeight: 'bold', mb: 1 }}>
  Custo: 2 Pontos de Atributo + 3 Pontos de Perícia
</Typography>
<Typography variant="caption" sx={{ color: '#94a3b8' }}>
  P.A: {pontosAtributoRestantes} | P.P: {pontosPericiaRestantes}
</Typography>
{(pontosAtributoRestantes < 2 || pontosPericiaRestantes < 3) && (
        <Typography sx={{ color: '#f44336', mt: 1 }}>
          ⚠️ Pontos insuficientes!
        </Typography>
      )}
    </Box>
  </DialogContent>
  <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
    <Button onClick={() => setModalAtributoNivel6Open(false)} sx={{ color: '#94a3b8' }}>
      Cancelar
    </Button>
<Button 
  variant="contained"
  disabled={pontosAtributoRestantes < 2 || pontosPericiaRestantes < 3}
  onClick={() => {
    if (pontosAtributoRestantes >= 2 && pontosPericiaRestantes >= 3 && atributoParaNivel6) {
      setSubCampo("atributos", atributoParaNivel6, 6);
      // Desconta 3 P.P das perícias
      let restante = 3;
      const novasPericias = { ...ficha.pericias };
      for (const [k, v] of Object.entries(novasPericias)) {
        if (restante <= 0) break;
        if (v >= restante) { novasPericias[k] = v - restante; restante = 0; }
        else { restante -= v; novasPericias[k] = 0; }
      }
      setFicha(prev => ({ ...prev, pericias: novasPericias }));
    }
        setModalAtributoNivel6Open(false);
        setAtributoParaNivel6(null);
      }}
      sx={{ bgcolor: '#ffd700', color: '#000', fontWeight: 'bold' }}
    >
      SIM!
    </Button>
  </DialogActions>
</Dialog>
{/* Modal de Talentos */}
<Dialog 
  open={modalTalentosOpen} 
  onClose={() => setModalTalentosOpen(false)}
  maxWidth="lg"
  fullWidth
>
  <DialogTitle sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>
    Selecionar Talentos
  </DialogTitle>
  <DialogContent sx={{ bgcolor: '#1a1a2e', color: '#fff' }}>
    <Box sx={{ mb: 3, p: 2, bgcolor: '#16213e', borderRadius: 2 }}>
      <Typography variant="h6" sx={{ color: '#9c27b0' }}>
        Pontos de Atributo Disponíveis: {pontosAtributoRestantes}
      </Typography>
    </Box>
    
    {Object.entries(TALENTOS_POR_ATRIBUTO).map(([atributo, talentos]) => {
      const nivelAtributo = ficha.atributos?.[atributo] || 1;
      const liberado = nivelAtributo >= 5;
      
      return (
        <Box key={atributo} sx={{ mb: 3, opacity: liberado ? 1 : 0.5 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#9c27b0',
              fontWeight: 'bold',
              mb: 1,
              borderBottom: '2px solid #9c27b0',
              pb: 1
            }}
          >
            {LABEL_MAP[atributo]} {!liberado && '(Nível 5 necessário)'}
          </Typography>
          
          <Grid container spacing={1}>
            {talentos.map(talento => {
              const isSelected = talentosSelecionados.includes(talento.nome);
              const podeComprar = liberado && (isSelected || pontosAtributoRestantes >= talento.custo);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={talento.nome}>
                  <Paper 
                    sx={{ 
                      p: 1.5, 
                      bgcolor: isSelected ? '#2d1b4e' : '#0f172a',
                      border: isSelected ? '2px solid #9c27b0' : '1px solid #333',
                      borderRadius: 1,
                      transition: 'all 0.2s',
                      '&:hover': { bgcolor: '#1e293b' }
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={isSelected}
                          disabled={!podeComprar}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setTalentosSelecionados([...talentosSelecionados, talento.nome]);
                            } else {
                              setTalentosSelecionados(talentosSelecionados.filter(t => t !== talento.nome));
                            }
                          }}
                          sx={{ color: '#9c27b0' }}
                        />
                      }
                      label={
                        <Box sx={{ ml: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#fff' }}>
                            {talento.nome}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#9c27b0' }}>
                            Custo: {talento.custo} P.A
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#aaa', display: 'block', mt: 0.5 }}>
                            {talento.descricao}
                          </Typography>
                        </Box>
                      }
                    />
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
          
          <Divider sx={{ mt: 2, bgcolor: '#333' }} />
        </Box>
      );
    })}
  </DialogContent>
  <DialogActions sx={{ bgcolor: '#1a1a2e' }}>
    <Button onClick={() => setTalentosSelecionados([])} sx={{ color: '#fff' }}>
      Limpar Seleção
    </Button>
    <Button onClick={() => setModalTalentosOpen(false)} sx={{ color: '#fff' }}>
      Cancelar
    </Button>
    <Button 
      variant="contained"
      color="error"
      onClick={async () => {
        await salvarTalentos([]);
        setModalTalentosOpen(false);
      }}
    >
      LIMPAR TUDO
    </Button>
    <Button 
      variant="contained"
      sx={{ bgcolor: '#9c27b0', '&:hover': { bgcolor: '#7b1fa2' } }}
      onClick={async () => {
        await salvarTalentos(talentosSelecionados);
        setModalTalentosOpen(false);
      }}
    >
      Salvar Talentos
    </Button>
  </DialogActions>
</Dialog>
{/* 🖼️ GALERIA DE IMAGENS — DESKTOP INTERATIVO */}
<Dialog
  open={modalGaleriaOpen}
  onClose={() => setModalGaleriaOpen(false)}
  maxWidth="lg"
  fullWidth
  PaperProps={{
    sx: {
      bgcolor: "#080d18",
      color: "#fff",
      border: "1px solid #a855f7",
      borderRadius: 3,
      boxShadow: "0 0 45px #a855f744",
      minHeight: "75vh",
    },
  }}
>
  <DialogTitle
    sx={{
      background: "linear-gradient(90deg, #17112b, #101827)",
      borderBottom: "1px solid #a855f766",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 2,
    }}
  >
    <Box>
      <Typography
        sx={{
          fontWeight: 1000,
          fontSize: "1.25rem",
          color: "#c084fc",
          letterSpacing: 1,
        }}
      >
        🖼️ GALERIA DE IMAGENS
      </Typography>

      <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
        Arraste, organize, personalize e compartilhe suas imagens.
      </Typography>
    </Box>

    <Chip
      label={`${(ficha.imagens || []).length} IMAGENS`}
      sx={{
        bgcolor: "#a855f722",
        color: "#c084fc",
        border: "1px solid #a855f766",
        fontWeight: 900,
      }}
    />
  </DialogTitle>

  <DialogContent
    sx={{
      p: 2,
      background:
        "radial-gradient(circle at top, #1e1b3a 0%, #080d18 65%)",
    }}
  >
    {/* BARRA DE FERRAMENTAS */}
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
        mb: 2,
        p: 1.5,
        borderRadius: 2,
        bgcolor: "#111827",
        border: "1px solid #334155",
      }}
    >
      <Typography sx={{ color: "#94a3b8", fontSize: 12 }}>
        🖱️ Arraste as imagens para reorganizar os espaços.
      </Typography>

      <Button
        variant="contained"
        component="label"
        sx={{
          background: "linear-gradient(90deg, #7e22ce, #a855f7)",
          fontWeight: 900,
          "&:hover": {
            boxShadow: "0 0 20px #a855f788",
          },
        }}
      >
        📤 ADICIONAR IMAGENS

        <input
          type="file"
          accept="image/*"
          hidden
          multiple
          onChange={async (e) => {
            const arquivos = Array.from(e.target.files || []);

            let imagensAtuais = [...(ficha.imagens || [])];
            let configAtual = [...(ficha.galeriaConfig || [])];

            const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";

            for (const arquivo of arquivos) {
              const fd = new FormData();
              fd.append("image", arquivo);

              try {
                const resposta = await fetch(
                  `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
                  {
                    method: "POST",
                    body: fd,
                  }
                );

                const data = await resposta.json();

                if (!data?.success) continue;

                const url = data.data.url;

                const ordem = imagensAtuais.length;

                imagensAtuais.push(url);

                configAtual.push({
                  url,
                  nome: arquivo.name.replace(/\.[^/.]+$/, ""),
                  ordem,
                });

                setFicha((prev) => ({
                  ...prev,
                  imagens: imagensAtuais,
                  galeriaConfig: configAtual,
                }));

                await setDoc(
                  doc(db, "fichas", fichaId),
                  {
                    imagens: imagensAtuais,
                    galeriaConfig: configAtual,
                  },
                  { merge: true }
                );
              } catch (erro) {
                console.error("Erro no upload:", erro);
                alert(`Erro ao enviar ${arquivo.name}.`);
              }
            }

            e.target.value = "";
          }}
        />
      </Button>
    </Box>

    {/* ÁREA DE ORGANIZAÇÃO DAS IMAGENS */}
    <Box
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();

        const urlOrigem = e.dataTransfer.getData("text/plain");
        if (!urlOrigem) return;

        const rect = e.currentTarget.getBoundingClientRect();

        const larguraCelula = 150;
        const alturaCelula = 185;

        const colunas = Math.max(
          1,
          Math.floor(rect.width / larguraCelula)
        );

        const coluna = Math.floor(
          (e.clientX - rect.left) / larguraCelula
        );

        const linha = Math.floor(
          (e.clientY - rect.top) / alturaCelula
        );

        const indiceDestino = Math.min(
          obterGaleriaOrdenada().length - 1,
          Math.max(0, linha * colunas + coluna)
        );

        const destino =
          obterGaleriaOrdenada()[indiceDestino];

        if (destino) {
          reordenarGaleria(urlOrigem, destino);
        }
      }}
      sx={{
        minHeight: 420,
        p: 2,
        borderRadius: 3,
        border: "1px dashed #64748b88",
        background:
          "linear-gradient(135deg, #0f172a, #111827)",
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fill, minmax(135px, 1fr))",
        alignContent: "start",
        gap: 2,
      }}
    >
      {obterGaleriaOrdenada().map((url, index) => {
        const config = (ficha.galeriaConfig || []).find(
          (item) => item.url === url
        );

        const nome = config?.nome || `Imagem ${index + 1}`;

        return (
          <Box
            key={url}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", url);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();

              const origem = e.dataTransfer.getData("text/plain");

              reordenarGaleria(origem, url);
            }}
            sx={{
              minWidth: 0,
              p: 1,
              borderRadius: 2,
              background:
                "linear-gradient(145deg, #1e293b, #0f172a)",
              border: "1px solid #a855f766",
              boxShadow: "0 0 12px #a855f722",
              cursor: "grab",
              transition: "all 0.2s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                borderColor: "#c084fc",
                boxShadow: "0 0 22px #a855f766",
              },
            }}
          >
            {/* IMAGEM QUADRADA */}
            <Box
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: "1 / 1",
                borderRadius: 2,
                overflow: "hidden",
                border: "2px solid #a855f7",
                boxShadow: "0 0 15px #a855f766",
                bgcolor: "#020617",
              }}
            >
              <img
                src={url}
                alt={nome}
                draggable={false}
                onClick={() => {
                  setZoom(1);
                  setLightboxSrc(url);
                  setLightboxOpen(true);
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  cursor: "zoom-in",
                }}
              />

              {/* INDICADOR DE ARRASTAR */}
              <Box
                sx={{
                  position: "absolute",
                  top: 5,
                  left: 5,
                  bgcolor: "#020617dd",
                  borderRadius: 1,
                  px: 0.7,
                  py: 0.2,
                  color: "#c084fc",
                  fontSize: 11,
                }}
              >
                ⠿
              </Box>

              {/* EXCLUIR */}
              <IconButton
                size="small"
                onClick={() => removerImagemGaleria(url)}
                sx={{
                  position: "absolute",
                  top: 3,
                  right: 3,
                  bgcolor: "#7f1d1ddd",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "#ef4444",
                  },
                }}
              >
                🗑️
              </IconButton>
            </Box>

            {/* NOME PERSONALIZÁVEL */}
            <TextField
              key={`${url}-${nome}`}
              fullWidth
              size="small"
              defaultValue={nome}
              placeholder="Nome da imagem"
              onBlur={(e) =>
                salvarNomeGaleria(url, e.target.value)
              }
              onClick={(e) => e.stopPropagation()}
              sx={{
                mt: 1,
                "& .MuiInputBase-root": {
                  color: "#fff",
                  fontSize: 11,
                  bgcolor: "#020617",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#475569",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#a855f7",
                },
              }}
            />

            {/* ENVIAR PARA O CHAT */}
            <Button
              fullWidth
              size="small"
              onClick={() => enviarImagemGaleria(url, nome)}
              sx={{
                mt: 1,
                color: "#00e0ff",
                fontWeight: 900,
                fontSize: 10,
                border: "1px solid #00e0ff77",
                bgcolor: "#00e0ff11",
                "&:hover": {
                  bgcolor: "#00e0ff22",
                  boxShadow: "0 0 12px #00e0ff66",
                },
              }}
            >
              💬 ENVIAR AO CHAT
            </Button>
          </Box>
        );
      })}

      {(ficha.imagens || []).length === 0 && (
        <Box
          sx={{
            gridColumn: "1 / -1",
            textAlign: "center",
            py: 10,
            color: "#64748b",
          }}
        >
          <Typography sx={{ fontSize: 45 }}>🖼️</Typography>

          <Typography sx={{ fontWeight: 800 }}>
            SUA GALERIA ESTÁ VAZIA
          </Typography>

          <Typography sx={{ fontSize: 12 }}>
            Adicione imagens para começar a organizar sua coleção.
          </Typography>
        </Box>
      )}
    </Box>
  </DialogContent>

  <DialogActions
    sx={{
      bgcolor: "#111827",
      borderTop: "1px solid #a855f744",
      p: 2,
    }}
  >
    <Button
      onClick={() => setModalGaleriaOpen(false)}
      sx={{
        color: "#c084fc",
        fontWeight: 900,
      }}
    >
      FECHAR GALERIA
    </Button>
  </DialogActions>
</Dialog>
      {/* 🟢 ADICIONE AQUI - Modal Inventário */}
      <Dialog 
        open={modalInventarioOpen} 
        onClose={() => setModalInventarioOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 2,
            minHeight: "70vh"
          }
        }}
      >
        <DialogTitle sx={{ 
          bgcolor: '#1a1a2e', 
          color: '#fff', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid #1e293b'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: '1.5rem' }}>🎒</span>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              INVENTÁRIO
            </Typography>
            <Typography
              sx={{
                fontWeight: "bold",
                color: ficha?.ignorarLimitePeso ? "#00ffff" : sobrecarregado ? "#ff4444" : "#ffaa00",
                fontSize: 16,
                ml: 2
              }}
            >
              🏋️ {pesoAtual} / {pesoMaximo}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              variant="contained"
              size="small"
              onClick={async () => {
                const col = collection(db, "fichas");
                const snapshot = await getDocs(col);
                const jogadores = [];
                
                const fichaAtual = await getDoc(doc(db, "fichas", fichaId));
                if (fichaAtual.exists()) {
                  jogadores.push({
                    id: fichaId,
                    nome: fichaAtual.data().nome || "Você mesmo",
                    equipamentos: fichaAtual.data().equipamentos || [],
                    vestes: fichaAtual.data().vestes || [],
                    diversos: fichaAtual.data().diversos || []
                  });
                }
                
                snapshot.forEach((doc) => {
                  if (doc.id !== fichaId) {
                    jogadores.push({
                      id: doc.id,
                      nome: doc.data().nome || doc.id,
                      equipamentos: doc.data().equipamentos || [],
                      vestes: doc.data().vestes || [],
                      diversos: doc.data().diversos || []
                    });
                  }
                });
                
                setListaJogadores(jogadores);
                setModalTransferirItemOpen(true);
              }}
              sx={{ mr: 1, bgcolor: '#1976d2', '&:hover': { bgcolor: '#115293' } }}
            >
              🔄 Transferir
            </Button>
            {temTalentoCraft && (
              <Button
                variant="contained"
                size="small"
                onClick={() => { setCraftCategoriaSelecionada(null); setModalCraftOpen(true); carregarImagensLoja(); }}
                sx={{ mr: 1, bgcolor: '#9c27b0', '&:hover': { bgcolor: '#7b1fa2' } }}
              >
                ⚗️ Craft
              </Button>
            )}
            <Button
              variant="contained"
              size="small"
              onClick={() => {
                if (inventariosSecundarios.length === 0) {
                  alert("Nenhum inventário secundário! Compre um primeiro no botão '+ Comprar Inventário Secundário'.");
                  return;
                }
                setModalTransferirParaSecundarioOpen(true);
              }}
              sx={{ mr: 1, bgcolor: '#9c27b0', '&:hover': { bgcolor: '#7b1fa2' } }}
            >
              📦→📦 Secundário
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => setModalDroparItemOpen(true)}
              sx={{ mr: 1, bgcolor: '#ff9800', '&:hover': { bgcolor: '#f57c00' } }}
            >
              🗑️ Dropar
            </Button>
            
            {isMestre && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={ficha.ignorarLimitePeso || false}
                    onChange={async (e) => {
                      const novoValor = e.target.checked;
                      setFicha((prev) => ({ ...prev, ignorarLimitePeso: novoValor }));
                      const ref = doc(db, "fichas", fichaId);
                      await setDoc(ref, { ignorarLimitePeso: novoValor }, { merge: true });
                    }}
                    size="small"
                    sx={{ color: '#fff' }}
                  />
                }
                label="Ignorar limite"
              />
            )}
            <IconButton onClick={() => setModalInventarioOpen(false)} sx={{ color: '#94a3b8' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
<DialogContent sx={{
  p: 3,
  position: 'relative',
  overflowY: 'auto',
  overflowX: 'visible'
}}>

          {/* 🟢 ABAS NORMAIS (ITENS) */}
          {(abaAtiva === 'equipamentos' || abaAtiva === 'vestes' || abaAtiva === 'diversos') && (
            <>
              <Box sx={{ display: 'flex', gap: 1, mb: 3, p: 1, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 3, border: '1px solid rgba(255,255,255,0.05)' }}>
                {[
                  { id: 'equipamentos', label: '⚔️ Equipamentos', desc: 'Armas, ferramentas' },
                  { id: 'vestes', label: '👕 Vestimentas', desc: 'Roupas, armaduras' },
                  { id: 'diversos', label: '📦 Diversos', desc: 'Itens gerais' }
                ].map((aba) => {
                  const ativo = abaAtiva === aba.id;
                  return (
                    <Button
                      key={aba.id}
                      onClick={() => setAbaAtiva(aba.id)}
                      sx={{
                        flex: 1, py: 1.5, borderRadius: 2,
                        color: ativo ? '#000' : '#94a3b8',
                        bgcolor: ativo ? 'linear-gradient(135deg, #00e0ff, #00bcd4)' : 'transparent',
                        boxShadow: ativo ? '0 4px 15px rgba(0,224,255,0.3)' : 'none',
                        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        border: ativo ? '1px solid #00e0ff' : '1px solid transparent',
                        '&:hover': {
                          bgcolor: ativo ? 'linear-gradient(135deg, #22d3ee, #00e0ff)' : 'rgba(255,255,255,0.05)',
                          color: ativo ? '#000' : '#fff',
                          transform: 'translateY(-2px)',
                        }
                      }}
                    >
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                          {aba.label}
                        </Typography>
                        <Typography sx={{ fontSize: '0.65rem', opacity: ativo ? 0.8 : 0.5, fontWeight: 600 }}>
                          {aba.desc}
                        </Typography>
                      </Box>
                    </Button>
                  );
                })}
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ color: '#94a3b8', mb: 1 }}>
                  {ficha[abaAtiva]?.length || 0} itens • Clique na imagem para ampliar
                </Typography>   
                {ficha[abaAtiva]?.map((item, index) => {
                  const chave = `${abaAtiva}-${index}`;
                  return (
                    <ItemCard
                      key={chave}
                      item={item}
                      categoria={abaAtiva}
                      index={index}
                      isMestre={isMestre}
                      expandido={itemExpandido === chave}
                      onToggle={() => setItemExpandido(prev => prev === chave ? null : chave)}
                      onAtualizarItem={atualizarItem}
                      onRemoverItem={removerItem}
                      onMoverItem={moverItem}
                      onMoverCategoria={moverItemCategoria}
                      onAbrirImagem={(src) => { setLightboxSrc(src); setZoom(1); setLightboxOpen(true); }}
                      onAbrirEditar={(cat, idx, it) => { setItemEditando({ categoria: cat, index: idx, item: it }); setModalEditarItemOpen(true); }}
                      onConsumirItem={consumirItem}
                      onAplicarInsumivel={(cat, idx, it) => {
                        setInsumivelSelecionado({ item: it, index: idx, tipo: cat });
                        setModalInsumivelOpen(true);
                      }}
                      onUploadImagemItem={async (cat, idx, file) => {
                        const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";
                        const fd = new FormData();
                        fd.append("image", file);
                        try {
                          const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
                          const data = await res.json();
                          if (data?.success) {
                            atualizarItem(cat, idx, "imagem", data.data.url);
                            await setDoc(doc(db, "fichas", fichaId), { [cat]: ficha[cat].map((it, i) => i === idx ? { ...it, imagem: data.data.url } : it) }, { merge: true });
                          }
                        } catch (err) { alert("Erro no upload da imagem."); }
                      }}
                      TIPOS_DANO={TIPOS_DANO}
                      TIPOS_CONSUMIVEL={TIPOS_CONSUMIVEL}
                      TIPOS_INSUMIVEL={TIPOS_INSUMIVEL}
                    />
                  );
                })}
              </Box>

              <Button
                startIcon={<AddIcon />}
                variant="outlined"
                fullWidth
                disabled={!ficha?.ignorarLimitePeso && pesoAtual >= pesoMaximo}
                onClick={() => {
                  if (!ficha?.ignorarLimitePeso && pesoAtual >= pesoMaximo) {
                    alert("Peso máximo atingido");
                    return;
                  }
                  adicionarItem(abaAtiva);
                }}
                sx={{ 
                  color: '#00e0ff', borderColor: '#334155',
                  '&:hover': { borderColor: '#00e0ff', bgcolor: 'rgba(0, 224, 255, 0.1)' }
                }}
              >
                Adicionar {LABEL_MAP[abaAtiva] || abaAtiva}
              </Button>
            </>
          )}

{/* GARAGEM DE VEÍCULOS */}
{abaAtiva === 'veiculos' && (
  <Box sx={{ width: '100%' }}>

    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      mb: 3,
      gap: 2,
      flexWrap: 'wrap'
    }}>

      <IconButton
        onClick={() => setAbaAtiva('equipamentos')}
        sx={{ color: '#00e0ff', bgcolor: '#00e0ff22' }}
        title="Voltar ao inventário"
      >
        <ArrowBackIcon />
      </IconButton>

      <Typography sx={{
        color: '#00e0ff',
        fontWeight: 800,
        fontSize: '1.2rem'
      }}>
        GARAGEM DE VEÍCULOS
      </Typography>

      <Button
        variant="contained"
        size="small"
        onClick={async () => {
const novo = {
  _uid: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
  situacao: "proprio",

  economia: {
    custo: 0,
    rendimento: 0,
    periodicidade: "mensal",
    descricaoCusto: "",
    descricaoRendimento: "",
    ativo: false
  },

  nome: "Novo Veículo",
  descricao: "",
  valor: 0,
  durabilidade: 100,
  combustivel: 100,
  categoriaVeiculo: "Futurista",
  imagemPrincipal: "",
  partes: []
};
          const lista = [
            ...(ficha?.veiculos || []),
            novo
          ];

          await salvarListaEspecial("veiculos", lista);
        }}
        sx={{
          bgcolor: '#00e0ff',
          color: '#000',
          ml: 'auto'
        }}
      >
        + Adicionar Veículo
      </Button>

    </Box>

    <Typography sx={{
      color: '#94a3b8',
      fontSize: '0.8rem',
      mb: 2
    }}>
      {(ficha?.veiculos || []).length} veículos cadastrados
    </Typography>

    {(ficha?.veiculos || []).map((veiculo, idx) => (
      <ItemEspecialCard
        key={veiculo.id || idx}
        item={veiculo}
        tipo="veiculo"
        isMestre={isMestre}
        onUploadImagem={enviarImagemEspecial}
onAbrirImagem={(src) => {
  setLightboxSrc(src);
  setZoom(1);
  setLightboxOpen(true);
}}
        onAtualizar={(campo, valor) =>
          atualizarItemEspecial(
            "veiculos",
            idx,
            campo,
            valor
          )
        }

        onRemover={async () => {
          const lista = (ficha?.veiculos || []).filter(
            (_, i) => i !== idx
          );

          await salvarListaEspecial("veiculos", lista);
        }}
      />
    ))}

    {(!ficha?.veiculos || ficha.veiculos.length === 0) && (
      <Typography sx={{
        color: '#94a3b8',
        textAlign: 'center',
        mt: 4
      }}>
        Nenhum veículo na garagem.
        Adicione seu primeiro veículo!
      </Typography>
    )}

  </Box>
)}

{/* PORTFÓLIO DE IMÓVEIS */}
{abaAtiva === 'imoveis' && (
  <Box sx={{ width: '100%' }}>

    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      mb: 3,
      gap: 2,
      flexWrap: 'wrap'
    }}>

      <IconButton
        onClick={() => setAbaAtiva('equipamentos')}
        sx={{ color: '#a855f7', bgcolor: '#a855f722' }}
        title="Voltar ao inventário"
      >
        <ArrowBackIcon />
      </IconButton>

      <Typography sx={{
        color: '#a855f7',
        fontWeight: 800,
        fontSize: '1.2rem'
      }}>
        PORTFÓLIO DE IMÓVEIS
      </Typography>

      <Button
        variant="contained"
        size="small"
        onClick={async () => {
const novo = {
  _uid: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
  situacao: "proprio",

  economia: {
    custo: 0,
    rendimento: 0,
    periodicidade: "mensal",
    descricaoCusto: "",
    descricaoRendimento: "",
    ativo: false
  },

  nome: "Novo Imóvel",
  descricao: "",
  valor: 0,
  durabilidade: 100,
  imagemPrincipal: "",
  partes: []
};
          const lista = [
            ...(ficha?.imoveis || []),
            novo
          ];

          await salvarListaEspecial("imoveis", lista);
        }}
        sx={{
          bgcolor: '#a855f7',
          color: '#fff',
          ml: 'auto'
        }}
      >
        + Adicionar Imóvel
      </Button>

    </Box>

    <Typography sx={{
      color: '#94a3b8',
      fontSize: '0.8rem',
      mb: 2
    }}>
      {(ficha?.imoveis || []).length} imóveis cadastrados
    </Typography>

    {(ficha?.imoveis || []).map((imovel, idx) => (
      <ItemEspecialCard
        key={imovel.id || idx}
        item={imovel}
        tipo="imovel"
        isMestre={isMestre}
        onUploadImagem={enviarImagemEspecial}
onAbrirImagem={(src) => {
  setLightboxSrc(src);
  setZoom(1);
  setLightboxOpen(true);
}}
        onAtualizar={(campo, valor) =>
          atualizarItemEspecial(
            "imoveis",
            idx,
            campo,
            valor
          )
        }

        onRemover={async () => {
          const lista = (ficha?.imoveis || []).filter(
            (_, i) => i !== idx
          );

          await salvarListaEspecial("imoveis", lista);
        }}
      />
    ))}

    {(!ficha?.imoveis || ficha.imoveis.length === 0) && (
      <Typography sx={{
        color: '#94a3b8',
        textAlign: 'center',
        mt: 4
      }}>
        Nenhum imóvel cadastrado.
        Adicione sua primeira propriedade!
      </Typography>
    )}

  </Box>
)}

        </DialogContent>

        <DialogActions sx={{ p: 2, borderTop: '1px solid #1e293b' }}>
          <Button 
            onClick={async () => {
              await salvarFicha();
              setModalInventarioOpen(false);
            }}
            variant="contained"
            sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
          >
            Salvar e Fechar
          </Button>
        </DialogActions>
      </Dialog>

      {/* BOTÕES LATERAIS FORA DO MODAL DE INVENTÁRIO */}
      {modalInventarioOpen && (
        <Box sx={{
          position: 'fixed',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 1500,
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}>
          <Tooltip title="Veículos — Garagem" placement="right" arrow>
            <IconButton
              onClick={() => setAbaAtiva('veiculos')}
              sx={{
                bgcolor: abaAtiva === 'veiculos' ? '#00e0ff' : '#1a1a2e',
                color: abaAtiva === 'veiculos' ? '#000' : '#00e0ff',
                border: '2px solid #00e0ff',
                width: 50,
                height: 50,
                '&:hover': { bgcolor: '#00e0ff', color: '#000' }
              }}
            >
              <DirectionsCarIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Imóveis — Propriedades" placement="right" arrow>
            <IconButton
              onClick={() => setAbaAtiva('imoveis')}
              sx={{
                bgcolor: abaAtiva === 'imoveis' ? '#a855f7' : '#1a1a2e',
                color: '#fff',
                border: '2px solid #a855f7',
                width: 50,
                height: 50,
                '&:hover': { bgcolor: '#9333ea' }
              }}
            >
              <HomeWorkIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {/* 🟢🟢🟢 MODAL DE CRAFT 🟢🟢🟢 */}
      <Dialog
        open={modalCraftOpen}
        onClose={() => setModalCraftOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0f172a",
            border: "2px solid #9c27b0",
            borderRadius: 3,
            minHeight: "80vh",
            maxHeight: "90vh",
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#fff', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid #9c27b044',
          bgcolor: '#1a1a2e',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: '2rem' }}>⚗️</span>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#9c27b0' }}>
                CRAFT
              </Typography>
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                Combine itens do inventário para criar novos itens
              </Typography>
            </Box>
            {isMestre && (
              <Button
                size="small"
                variant="outlined"
                onClick={async () => {
                  await carregarItensComercioParaCraft();
                  setModalEditarCraftOpen(true);
                }}
                sx={{ color: '#ff9800', borderColor: '#ff9800', ml: 1 }}
              >
                ✏️ Editar Craft
              </Button>
            )}
          </Box>
          <IconButton onClick={() => setModalCraftOpen(false)} sx={{ color: '#94a3b8' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          {/* Seleção de categoria */}
          {!craftCategoriaSelecionada ? (
            <Box>
              <Typography variant="subtitle1" sx={{ color: '#fff', mb: 2, textAlign: 'center' }}>
                Escolha uma categoria de craft
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(RECEITAS_CRAFT).map(([key, cat]) => {
                  const desbloqueada = temTalentoCraftCategoria(key);
                  return (
                    <Grid item xs={12} sm={6} md={4} key={key}>
                      <Paper
                        onClick={() => { if (desbloqueada) setCraftCategoriaSelecionada(key); }}
                        sx={{
                          p: 2,
                          bgcolor: desbloqueada ? `${cat.cor}22` : '#1a1a2e',
                          border: desbloqueada ? `2px solid ${cat.cor}` : '1px solid #334155',
                          borderRadius: 2,
                          cursor: desbloqueada ? 'pointer' : 'not-allowed',
                          opacity: desbloqueada ? 1 : 0.4,
                          transition: 'all 0.2s',
                          '&:hover': desbloqueada ? { transform: 'scale(1.03)', boxShadow: `0 0 20px ${cat.cor}44` } : {},
                        }}
                      >
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography sx={{ fontSize: '2.5rem' }}>{cat.icone}</Typography>
                          <Typography variant="subtitle1" sx={{ color: desbloqueada ? cat.cor : '#64748b', fontWeight: 'bold' }}>
                            {cat.nome}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mt: 0.5 }}>
                            {cat.talento}
                          </Typography>
                          {!desbloqueada && (
                            <Typography variant="caption" sx={{ color: '#ef4444', display: 'block', mt: 0.5 }}>
                              🔒 Talent não adquirido
                            </Typography>
                          )}
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          ) : (
            <Box>
              {/* Cabeçalho da categoria */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Button
                  size="small"
                  onClick={() => setCraftCategoriaSelecionada(null)}
                  sx={{ color: '#94a3b8' }}
                >
                  ← Voltar
                </Button>
                <Typography variant="h6" sx={{ color: RECEITAS_CRAFT[craftCategoriaSelecionada].cor, fontWeight: 'bold' }}>
                  {RECEITAS_CRAFT[craftCategoriaSelecionada].icone} {RECEITAS_CRAFT[craftCategoriaSelecionada].nome}
                </Typography>
              </Box>

              {/* Lista de receitas */}
              <Grid container spacing={2}>
                                {[
                  ...RECEITAS_CRAFT[craftCategoriaSelecionada].receitas,
                  ...(receitasCustomizadas[craftCategoriaSelecionada] || []),
                ].map((receita, idx) => {
                  const { podeCraftar, faltando } = verificarReceita(receita);
                  const corResultado = podeCraftar ? '#4caf50' : '#ef4444';
                  return (
                    <Grid item xs={12} key={idx}>
                      <Paper
                        sx={{
                          p: 2,
                          bgcolor: '#1a1a2e',
                          border: podeCraftar ? '1px solid #4caf50' : '1px solid #ef4444',
                          borderRadius: 2,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                         {/* Ingredientes */}
                          {receita.ingredientes.map((nomeIng, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Tooltip title={nomeIng} placement="top" arrow>
                                                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                                  <Box 
                                    onClick={() => {
                                      if (imagensItensLoja[nomeIng]) {
                                        setLightboxSrc(imagensItensLoja[nomeIng]);
                                        setZoom(1);
                                        setLightboxOpen(true);
                                      }
                                    }}
                                    sx={{
                                    width: 70,
                                    height: 70,
                                    bgcolor: '#0f172a',
                                    borderRadius: 2,
                                    border: '1px solid #334155',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden',
                                    cursor: imagensItensLoja[nomeIng] ? 'pointer' : 'default',
                                  }}>
                                    {imagensItensLoja[nomeIng] ? (
                                      <img src={imagensItensLoja[nomeIng]} alt={nomeIng} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} />
                                    ) : (
                                      <span style={{ fontSize: '1.8rem' }}>📦</span>
                                    )}
                                  </Box>
                                  <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.55rem', textAlign: 'center', lineHeight: 1.1, maxWidth: 70 }}>
                                    {nomeIng}
                                  </Typography>
                                </Box>
                              </Tooltip>
                              {i < receita.ingredientes.length - 1 && (
                                <Typography sx={{ color: '#94a3b8', fontSize: '1.2rem' }}>+</Typography>
                              )}
                            </Box>
                          ))}

                          {/* Seta */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mx: 1 }}>
                            <Typography sx={{ color: '#94a3b8', fontSize: '1.5rem' }}>→</Typography>
                          </Box>

                          {/* Resultado */}
                                                    <Tooltip title={receita.resultado.nome} placement="top" arrow>
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                              <Box 
                                onClick={() => {
                                  if (imagensItensLoja[receita.resultado.nome]) {
                                    setLightboxSrc(imagensItensLoja[receita.resultado.nome]);
                                    setZoom(1);
                                    setLightboxOpen(true);
                                  }
                                }}
                                sx={{
                                width: 90,
                                height: 90,
                                bgcolor: `${corResultado}22`,
                                borderRadius: 2,
                                border: `2px solid ${corResultado}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: podeCraftar ? `0 0 12px ${corResultado}44` : 'none',
                                overflow: 'hidden',
                                cursor: imagensItensLoja[receita.resultado.nome] ? 'pointer' : 'default',
                              }}>
                                {imagensItensLoja[receita.resultado.nome] ? (
                                  <img src={imagensItensLoja[receita.resultado.nome]} alt={receita.resultado.nome} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} />
                                ) : (
                                  <span style={{ fontSize: '2rem' }}>✨</span>
                                )}
                              </Box>
                              <Typography variant="caption" sx={{ color: '#fff', fontSize: '0.6rem', textAlign: 'center', lineHeight: 1.1, fontWeight: 'bold', maxWidth: 90 }}>
                                {receita.resultado.nome}
                              </Typography>
                            </Box>
                          </Tooltip>

                          {/* Ações */}
                          <Box sx={{ ml: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                            {podeCraftar ? (
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => craftarItem(craftCategoriaSelecionada, receita)}
                                sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#388e3c' } }}
                              >
                                ⚗️ Craftar
                              </Button>
                            ) : (
                              <Box>
                                <Typography variant="caption" sx={{ color: '#ef4444', display: 'block', textAlign: 'right' }}>
                                  Faltando:
                                </Typography>
                                {faltando.map(f => (
                                  <Typography key={f.nome} variant="caption" sx={{ color: '#ef4444', display: 'block', textAlign: 'right' }}>
                                    {f.nome} (x{f.quantidade})
                                  </Typography>
                                ))}
                              </Box>
                            )}
                          </Box>
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, borderTop: '1px solid #334155', bgcolor: '#1a1a2e' }}>
          <Button onClick={() => setModalCraftOpen(false)} sx={{ color: '#94a3b8' }}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
                  {/* 🟢 MODAL DE EDIÇÃO DE CRAFT (MESTRE) */}
      <Dialog
        open={modalEditarCraftOpen}
        onClose={() => setModalEditarCraftOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { bgcolor: '#0f172a', border: '1px solid #9c27b0', borderRadius: 2, minHeight: '70vh' } }}
      >
        <DialogTitle sx={{ color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#1a1a2e' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span>✏️</span>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#9c27b0' }}>
              {categoriaEditando ? `Editar ${RECEITAS_CRAFT[categoriaEditando]?.nome || categoriaEditando}` : 'Editar Receitas de Craft'}
            </Typography>
          </Box>
          <IconButton onClick={() => { setModalEditarCraftOpen(false); setCategoriaEditando(null); }} sx={{ color: '#94a3b8' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          {!categoriaEditando ? (
            <>
              <Typography variant="body2" sx={{ color: '#94a3b8', mb: 2 }}>
                Itens do Comércio carregados: <strong style={{ color: '#fff' }}>{itensComercioParaCraft.length}</strong>
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(RECEITAS_CRAFT).map(([key, cat]) => (
                  <Grid item xs={12} sm={6} md={4} key={key}>
                    <Paper sx={{ p: 1.5, bgcolor: '#1a1a2e', border: `1px solid ${cat.cor}`, borderRadius: 2 }}>
                      <Typography variant="subtitle1" sx={{ color: cat.cor, fontWeight: 'bold', mb: 1 }}>
                        {cat.icone} {cat.nome}
                      </Typography>
                      <Divider sx={{ mb: 1, bgcolor: '#334155' }} />
                      <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 1 }}>
                        {cat.receitas.length + (receitasCustomizadas[key]?.length || 0)} receitas
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        fullWidth
                        onClick={() => { setCategoriaEditando(key); setNovaReceita({ resultado: "", ingredientes: [] }); }}
                        sx={{ bgcolor: cat.cor, color: '#000', fontWeight: 'bold', '&:hover': { opacity: 0.8 } }}
                      >
                        Gerenciar
                      </Button>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </>
          ) : (
            <>
              {/* Lista de receitas existentes */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ color: RECEITAS_CRAFT[categoriaEditando]?.cor || '#9c27b0', fontWeight: 'bold', mb: 1 }}>
                  Receitas de {RECEITAS_CRAFT[categoriaEditando]?.nome || categoriaEditando}
                </Typography>
                <Button size="small" onClick={() => setCategoriaEditando(null)} sx={{ color: '#94a3b8', mb: 1 }}>
                  ← Voltar
                </Button>
                {(receitasCustomizadas[categoriaEditando] || []).map(receita => (
                  <Paper key={receita.id} sx={{ p: 1.5, mb: 1, bgcolor: '#1a1a2e', border: '1px solid #334155' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#fff', fontWeight: 'bold' }}>
                        {receita.resultado.nome}
                      </Typography>
                      <IconButton size="small" onClick={() => removerReceitaCustomizada(categoriaEditando, receita.id)} sx={{ color: '#ef4444' }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                      Ingredientes: {receita.ingredientes.join(' + ')}
                    </Typography>
                  </Paper>
                ))}
              </Box>

              {/* Formulário de nova receita */}
              <Paper sx={{ p: 2, bgcolor: '#1a1a2e', border: `1px solid ${RECEITAS_CRAFT[categoriaEditando]?.cor || '#9c27b0'}`, borderRadius: 2 }}>
                <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 'bold', mb: 1 }}>
                  ➕ Nova Receita
                </Typography>
                <FormControl fullWidth size="small" sx={{ mb: 1 }}>
                  <InputLabel sx={{ color: '#94a3b8' }}>Item Resultado</InputLabel>
                  <Select
                    value={novaReceita.resultado}
                    onChange={(e) => setNovaReceita(prev => ({ ...prev, resultado: e.target.value }))}
                    sx={{ color: '#fff', bgcolor: '#0f172a' }}
                    label="Item Resultado"
                  >
                    {itensComercioParaCraft.map(item => (
                      <MenuItem key={item.nome} value={item.nome}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {item.imagem && <img src={item.imagem} alt={item.nome} style={{ width: 20, height: 20, borderRadius: 4 }} />}
                          {item.nome}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 1 }}>
                  Ingredientes ({novaReceita.ingredientes.length}/3)
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94a3b8' }}>Ingrediente 1</InputLabel>
                    <Select
                      value={novaReceita.ingredientes[0] || ""}
                      onChange={(e) => setNovaReceita(prev => ({ ...prev, ingredientes: [e.target.value, ...prev.ingredientes.slice(1)] }))}
                      sx={{ color: '#fff', bgcolor: '#0f172a' }}
                      label="Ingrediente 1"
                    >
                      {itensComercioParaCraft.map(item => (
                        <MenuItem key={item.nome} value={item.nome}>{item.nome}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94a3b8' }}>Ingrediente 2</InputLabel>
                    <Select
                      value={novaReceita.ingredientes[1] || ""}
                      onChange={(e) => setNovaReceita(prev => ({ ...prev, ingredientes: [...prev.ingredientes.slice(0, 1), e.target.value, ...prev.ingredientes.slice(2)] }))}
                      sx={{ color: '#fff', bgcolor: '#0f172a' }}
                      label="Ingrediente 2"
                    >
                      {itensComercioParaCraft.map(item => (
                        <MenuItem key={item.nome} value={item.nome}>{item.nome}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94a3b8' }}>Ingrediente 3</InputLabel>
                    <Select
                      value={novaReceita.ingredientes[2] || ""}
                      onChange={(e) => setNovaReceita(prev => ({ ...prev, ingredientes: [...prev.ingredientes.slice(0, 2), e.target.value] }))}
                      sx={{ color: '#fff', bgcolor: '#0f172a' }}
                      label="Ingrediente 3"
                    >
                      {itensComercioParaCraft.map(item => (
                        <MenuItem key={item.nome} value={item.nome}>{item.nome}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => adicionarReceitaCustomizada(categoriaEditando)}
                  sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#388e3c' }, mt: 1 }}
                >
                  ✅ Salvar Receita
                </Button>
              </Paper>
            </>
          )}
        </DialogContent>
      </Dialog>
      {/* 🟢 Modal Transferir Item - ATUALIZADO */}
<Dialog
  open={modalTransferirItemOpen}
  onClose={() => setModalTransferirItemOpen(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    sx: {
      bgcolor: "#0f172a",
      border: "1px solid #1e293b",
      borderRadius: 2
    }
  }}
>
  <DialogTitle sx={{ color: '#fff' }}>
    🔄 Transferir Item
  </DialogTitle>
  <DialogContent>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
      {/* Selecionar Item */}
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>Item para Transferir</InputLabel>
        <Select
          value={itemParaTransferir?.index || ''}
          onChange={(e) => {
            const idx = e.target.value;
            setItemParaTransferir({
              index: idx,
              item: ficha[abaAtiva][idx],
              quantidade: ficha[abaAtiva][idx].quantidade
            });
            setQuantidadeTransferir(1);
          }}
          sx={{ color: '#fff' }}
        >
          {ficha[abaAtiva]?.map((item, idx) => (
            <MenuItem key={idx} value={idx}>
              {item.quantidade}x {item.nome || 'Sem nome'}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      {/* Quantidade */}
      {itemParaTransferir && (
        <TextField
          label="Quantidade"
          type="number"
          fullWidth
          value={quantidadeTransferir}
          onChange={(e) => {
            const val = Math.min(itemParaTransferir.quantidade, Math.max(1, Number(e.target.value) || 1));
            setQuantidadeTransferir(val);
          }}
          InputProps={{ 
            inputProps: { min: 1, max: itemParaTransferir.quantidade },
            sx: { color: '#fff' }
          }}
          helperText={`Máximo: ${itemParaTransferir.quantidade}`}
          FormHelperTextProps={{ sx: { color: '#aaa' } }}
        />
      )}
      
      {/* Jogador Destino (incluindo SI MESMO) */}
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>Jogador Destino</InputLabel>
                <Select
          value={jogadorDestinoItem}
          onChange={(e) => setJogadorDestinoItem(e.target.value)}
          sx={{ color: '#fff' }}
          MenuProps={{ PaperProps: { sx: { bgcolor: "#0f172a", color: "#fff", maxHeight: 400 } } }}
        >
          <MenuItem value={fichaId}>🔄 Você mesmo (mover para outra categoria)</MenuItem>
          <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #4caf50', mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
              ── PERSONAGENS DO JOGADOR ──
            </Typography>
          </MenuItem>
          {listaJogadores.filter(j => j.id !== fichaId && (j.tipoFicha || "PJ") === "PJ").map(jogador => (
            <MenuItem key={jogador.id} value={jogador.id} sx={{ pl: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#4caf50') : '#4caf50' }} />
                <Typography sx={{ color: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#fff') : '#fff', fontSize: '0.85rem' }}>
                  {jogador.nome}
                </Typography>
              </Box>
            </MenuItem>
          ))}
          {listaJogadores.some(j => j.id !== fichaId && j.tipoFicha === "PM") && (
            <MenuItem disabled sx={{ opacity: 1, borderBottom: '1px solid #ff9800', mt: 1 }}>
              <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                ── PERSONAGENS DO MESTRE ──
              </Typography>
            </MenuItem>
          )}
          {listaJogadores.filter(j => j.id !== fichaId && j.tipoFicha === "PM").map(jogador => (
            <MenuItem key={jogador.id} value={jogador.id} sx={{ pl: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#ff9800') : '#ff9800' }} />
                <Typography sx={{ color: jogador.tipoAura ? (CORES_AURA[jogador.tipoAura] || '#fff') : '#fff', fontSize: '0.85rem' }}>
                  {jogador.nome}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      {/* 🟢 Se for para SI MESMO, mostra seleção de categoria */}
      {jogadorDestinoItem === fichaId && (
        <FormControl fullWidth>
          <InputLabel sx={{ color: '#fff' }}>Categoria Destino</InputLabel>
          <Select
            value={categoriaDestino}
            onChange={(e) => setCategoriaDestino(e.target.value)}
            sx={{ color: '#fff' }}
          >
            <MenuItem value="equipamentos">⚔️ Equipamentos</MenuItem>
            <MenuItem value="vestes">👕 Vestimentas</MenuItem>
            <MenuItem value="diversos">📦 Diversos</MenuItem>
          </Select>
        </FormControl>
      )}
    </Box>
  </DialogContent>
  <DialogActions sx={{ p: 2 }}>
    <Button onClick={() => setModalTransferirItemOpen(false)} sx={{ color: '#94a3b8' }}>
      Cancelar
    </Button>
    <Button 
      variant="contained"
      onClick={transferirItem}
      sx={{ bgcolor: '#1976d2' }}
    >
      {jogadorDestinoItem === fichaId ? 'Mover' : 'Transferir'}
    </Button>
  </DialogActions>
</Dialog>

      {/* 🟢 Modal Dropar Item */}
      <Dialog
        open={modalDroparItemOpen}
        onClose={() => setModalDroparItemOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 2
          }
        }}
      >
        <DialogTitle sx={{ color: '#fff' }}>
          🗑️ Dropar Item
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#fff' }}>Item para Dropar</InputLabel>
              <Select
                value={itemParaDropar?.index || ''}
                onChange={(e) => {
                  const idx = e.target.value;
                  setItemParaDropar({
                    index: idx,
                    item: ficha[abaAtiva][idx],
                    quantidade: ficha[abaAtiva][idx].quantidade
                  });
                  setQuantidadeDropar(1);
                }}
                sx={{ color: '#fff' }}
              >
                {ficha[abaAtiva]?.map((item, idx) => (
                  <MenuItem key={idx} value={idx}>
                    {item.quantidade}x {item.nome || 'Sem nome'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {itemParaDropar && (
              <TextField
                label="Quantidade"
                type="number"
                fullWidth
                value={quantidadeDropar}
                onChange={(e) => {
                  const val = Math.min(itemParaDropar.quantidade, Math.max(1, Number(e.target.value) || 1));
                  setQuantidadeDropar(val);
                }}
                InputProps={{ 
                  inputProps: { min: 1, max: itemParaDropar.quantidade },
                  sx: { color: '#fff' }
                }}
                helperText={`Máximo: ${itemParaDropar.quantidade}`}
                FormHelperTextProps={{ sx: { color: '#aaa' } }}
              />
            )}
            
            <Typography variant="caption" sx={{ color: '#ef4444' }}>
              ⚠️ Itens dropados serão perdidos permanentemente!
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setModalDroparItemOpen(false)} sx={{ color: '#94a3b8' }}>
            Cancelar
          </Button>
          <Button 
            variant="contained"
            onClick={droparItem}
            sx={{ bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' } }}
          >
            Dropar
          </Button>
        </DialogActions>
      </Dialog>
      {/* 🟢 MODAL DE ANOTAÇÕES */}
      <Dialog 
        open={modalAnotacoesOpen} 
        onClose={() => setModalAnotacoesOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2, minHeight: "80vh" } }}
      >
        <DialogTitle sx={{ color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span style={{ fontSize: '1.5rem' }}>📝</span>
            Anotações - {ficha?.nome || "Personagem"}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              size="small" 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={() => {
                setAnotacaoEditandoIndex(null);
                setAnotacaoTitulo("");
                setAnotacoesTexto("");
              }}
              sx={{ bgcolor: '#ff9800' }}
            >
              Nova Anotação
            </Button>
            <IconButton onClick={() => setModalAnotacoesOpen(false)} sx={{ color: '#94a3b8' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ display: 'flex', gap: 2, p: 2, height: "70vh" }}>
          {/* Lista de anotações salvas */}
          <Box sx={{ width: 250, borderRight: '1px solid #334155', pr: 2, overflowY: 'auto' }}>
            <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1 }}>
              {anotacoesSalvos.length} anotações
            </Typography>
            {anotacoesSalvos.map((anot, idx) => (
              <Paper 
                key={idx}
                sx={{ 
                  p: 1.5, mb: 1, 
                  bgcolor: anotacaoEditandoIndex === idx ? '#1e3a5f' : '#1a1a2e',
                  cursor: 'pointer',
                  border: anotacaoEditandoIndex === idx ? '1px solid #ff9800' : '1px solid #334155',
                  '&:hover': { borderColor: '#ff9800' }
                }}
                onClick={() => {
                  setAnotacaoEditandoIndex(idx);
                  setAnotacaoTitulo(anot.titulo);
                  setAnotacoesTexto(anot.texto);
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ color: '#fff', fontWeight: 'bold' }}>
                    {anot.titulo || `Anotação ${idx + 1}`}
                  </Typography>
                  <IconButton 
                    size="small" 
                    onClick={(e) => {
                      e.stopPropagation();
                      const novas = anotacoesSalvos.filter((_, i) => i !== idx);
                      setAnotacoesSalvos(novas);
                      if (anotacaoEditandoIndex === idx) {
                        setAnotacaoEditandoIndex(null);
                        setAnotacaoTitulo("");
                        setAnotacoesTexto("");
                      }
                    }}
                    sx={{ color: '#ef4444' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.5, maxHeight: 30, overflow: 'hidden' }}>
                  {anot.texto?.substring(0, 50)}...
                </Typography>
              </Paper>
            ))}
            {anotacoesSalvos.length === 0 && (
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                Nenhuma anotação salva
              </Typography>
            )}
          </Box>
          
          {/* Editor de anotação */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <TextField
              label="Título da anotação"
              fullWidth
              size="small"
              value={anotacaoTitulo}
              onChange={(e) => setAnotacaoTitulo(e.target.value)}
              InputProps={{ style: { color: '#fff' } }}
              InputLabelProps={{ style: { color: '#94a3b8' } }}
              sx={{ mb: 1 }}
            />
            
            <Box sx={{ mb: 1, display: 'flex', gap: 1 }}>
              <Button 
  size="small" 
  variant="outlined" 
  component="label"
  startIcon={<span>📷</span>}
  sx={{ color: '#94a3b8', borderColor: '#555' }}
>
  Inserir Imagem
  <input
    hidden
    type="file"
    accept="image/*"
    onChange={async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";
        const fd = new FormData();
        fd.append("image", file);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
        const data = await res.json();
        if (data?.success) {
          const url = data.data.image?.url || data.data.url;
          const el = backgroundTextareaRef.current;
          if (el && el.tagName === 'TEXTAREA') {
            const start = el.selectionStart;
            const end = el.selectionEnd;
            const antes = backgroundTexto.substring(0, start);
            const depois = backgroundTexto.substring(end);
            const imagemMarkdown = `\n![Imagem](${url})\n`;
            const novoTexto = antes + imagemMarkdown + depois;
            setBackgroundTexto(novoTexto);
            setTimeout(() => {
              el.focus();
              const novaPos = start + imagemMarkdown.length;
              el.setSelectionRange(novaPos, novaPos);
            }, 150);
          } else {
            setBackgroundTexto(prev => prev + `\n![Imagem](${url})\n`);
          }
        }
      } catch (err) {
        alert("Erro ao enviar imagem");
      }
    }}
  />
</Button>
              {anotacaoEditandoIndex !== null && (
                <Button 
                  size="small" 
                  variant="contained" 
                  onClick={async () => {
                    const novas = [...anotacoesSalvos];
                    novas[anotacaoEditandoIndex] = { titulo: anotacaoTitulo, texto: anotacoesTexto };
                    setAnotacoesSalvos(novas);
                    await setDoc(doc(db, "fichas", fichaId), { anotacoes: JSON.stringify(novas) }, { merge: true });
                    alert("Anotação atualizada!");
                  }}
                  sx={{ bgcolor: '#ff9800' }}
                >
                  💾 Atualizar
                </Button>
              )}
              
              {anotacaoEditandoIndex === null && anotacoesTexto.trim() && (
                <Button 
                  size="small" 
                  variant="contained" 
                  onClick={async () => {
                    const novas = [...anotacoesSalvos, { titulo: anotacaoTitulo || "Anotação", texto: anotacoesTexto }];
                    setAnotacoesSalvos(novas);
                    setAnotacaoTitulo("");
                    setAnotacoesTexto("");
                    await setDoc(doc(db, "fichas", fichaId), { anotacoes: JSON.stringify(novas) }, { merge: true });
                    alert("Anotação salva!");
                  }}
                  sx={{ bgcolor: '#4caf50' }}
                >
                  ➕ Salvar
                </Button>
              )}
            </Box>
            
            <TextField
              id="anotacao-textarea"
              label="Conteúdo (Markdown)"
              fullWidth
              multiline
              minRows={15}
              maxRows={30}
              value={anotacoesTexto}
              onChange={(e) => setAnotacoesTexto(e.target.value)}
              InputProps={{ 
                style: { color: '#fff', fontFamily: 'monospace', fontSize: '0.85rem' },
              }}
              InputLabelProps={{ style: { color: '#94a3b8' } }}
              sx={{ 
                flex: 1, 
                '& .MuiInputBase-root': { 
                  height: '100%', 
                  overflowY: 'auto',
                  alignItems: 'flex-start'
                } 
              }}
            />
            
            {/* Preview do Markdown */}
            {anotacoesTexto && (
              <Box 
                sx={{ 
                  mt: 2, p: 2, 
                  bgcolor: '#1a1a2e', 
                  borderRadius: 1, 
                  maxHeight: 200, 
                  overflowY: 'auto',
                  border: '1px solid #334155'
                }}
                className="markdown-content"
                onClick={(e) => {
                  if (e.target.tagName === "IMG") {
                    setLightboxSrc(e.target.src);
                    setZoom(1);
                    setLightboxOpen(true);
                  }
                }}
              >
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1 }}>
                  📄 Preview:
                </Typography>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{anotacoesTexto}</ReactMarkdown>
              </Box>
            )}
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 2, borderTop: '1px solid #334155' }}>
          <Button onClick={() => setModalAnotacoesOpen(false)} sx={{ color: '#94a3b8' }}>Fechar</Button>
          <Button 
            variant="contained"
            onClick={async () => {
              await setDoc(doc(db, "fichas", fichaId), { anotacoes: JSON.stringify(anotacoesSalvos) }, { merge: true });
              setModalAnotacoesOpen(false);
            }}
            sx={{ bgcolor: '#2e7d32' }}
          >
            Salvar e Fechar
          </Button>
        </DialogActions>
      </Dialog>
      {/* 🟢 JANELA FLUTUANTE DE ANOTAÇÕES */}
{anotacoesFlutuante && (
  <Box
    sx={{
      position: "fixed",
      left: anotacoesPos.x,
      top: anotacoesPos.y,
      width: anotacoesMinimizada ? 300 : anotacoesSize.width,
      height: anotacoesMinimizada ? 50 : anotacoesSize.height,
      bgcolor: "#0f172a",
      border: "2px solid #ff9800",
      borderRadius: 2,
      zIndex: 9999,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
      userSelect: "none",
    }}
  >
    {/* BARRA DE TÍTULO (arrastável) */}
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        p: 1,
        bgcolor: "#ff9800",
        cursor: "move",
        minHeight: 40,
      }}
      onMouseDown={(e) => {
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
        e.preventDefault();
        setArrastandoAnotacoes(true);
        dragStartRef.current = {
          x: e.clientX - anotacoesPos.x,
          y: e.clientY - anotacoesPos.y,
        };
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span>📝</span>
        <Typography variant="subtitle2" sx={{ color: "#000", fontWeight: "bold" }}>
          {anotacoesMinimizada ? `Anotações (${anotacoesSalvos.length})` : `Anotações - ${ficha?.nome || "Personagem"}`}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 0.5 }}>
        <IconButton
          size="small"
          onClick={() => setAnotacoesMinimizada(!anotacoesMinimizada)}
          sx={{ color: "#000", p: 0.5 }}
        >
          {anotacoesMinimizada ? "□" : "−"}
        </IconButton>
        <IconButton
          size="small"
          onClick={() => {
            setAnotacoesFlutuante(false);
            setAnotacoesMinimizada(false);
          }}
          sx={{ color: "#000", p: 0.5 }}
        >
          ✕
        </IconButton>
      </Box>
    </Box>

    {/* CONTEÚDO (só aparece se não estiver minimizado) */}
    {!anotacoesMinimizada && (
      <>
        <Box sx={{ display: "flex", gap: 2, p: 2, flex: 1, overflow: "hidden" }}>
          {/* Lista de anotações salvas */}
          <Box sx={{ width: 200, borderRight: "1px solid #334155", pr: 1, overflowY: "auto" }}>
            <Typography variant="caption" sx={{ color: "#94a3b8", mb: 1, display: "block" }}>
              {anotacoesSalvos.length} anotações
            </Typography>
            {anotacoesSalvos.map((anot, idx) => (
              <Paper
                key={idx}
                sx={{
                  p: 1,
                  mb: 0.5,
                  bgcolor: anotacaoEditandoIndex === idx ? "#1e3a5f" : "#1a1a2e",
                  cursor: "pointer",
                  border: anotacaoEditandoIndex === idx ? "1px solid #ff9800" : "1px solid #334155",
                }}
                onClick={() => {
                  setAnotacaoEditandoIndex(idx);
                  setAnotacaoTitulo(anot.titulo);
                  setAnotacoesTexto(anot.texto);
                }}
              >
                <Typography variant="caption" sx={{ color: "#fff", fontWeight: "bold", display: "block" }}>
                  {anot.titulo || `Anotação ${idx + 1}`}
                </Typography>
              </Paper>
            ))}
            <Button
              size="small"
              variant="contained"
              fullWidth
              startIcon={<AddIcon />}
              onClick={() => {
                setAnotacaoEditandoIndex(null);
                setAnotacaoTitulo("");
                setAnotacoesTexto("");
              }}
              sx={{ mt: 1, bgcolor: "#ff9800", fontSize: "0.7rem" }}
            >
              Nova
            </Button>
          </Box>

          {/* Editor */}
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
            <TextField
              size="small"
              placeholder="Título"
              value={anotacaoTitulo}
              onChange={(e) => setAnotacaoTitulo(e.target.value)}
              InputProps={{ style: { color: "#fff", fontSize: "0.85rem" } }}
              sx={{ bgcolor: "#1a1a2e" }}
            />
            <TextField
              multiline
              minRows={8}
              maxRows={20}
              placeholder="Conteúdo (Markdown)"
              value={anotacoesTexto}
              onChange={(e) => setAnotacoesTexto(e.target.value)}
              InputProps={{ style: { color: "#fff", fontSize: "0.8rem", fontFamily: "monospace" } }}
              sx={{ flex: 1, bgcolor: "#1a1a2e", "& .MuiInputBase-root": { height: "100%", alignItems: "flex-start" } }}
            />
            <Box sx={{ display: "flex", gap: 1 }}>
              {anotacaoEditandoIndex !== null && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={async () => {
                    const novas = [...anotacoesSalvos];
                    novas[anotacaoEditandoIndex] = { titulo: anotacaoTitulo, texto: anotacoesTexto };
                    setAnotacoesSalvos(novas);
                    await setDoc(doc(db, "fichas", fichaId), { anotacoes: JSON.stringify(novas) }, { merge: true });
                  }}
                  sx={{ bgcolor: "#ff9800", fontSize: "0.7rem" }}
                >
                  Atualizar
                </Button>
              )}
              {anotacaoEditandoIndex === null && anotacoesTexto.trim() && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={async () => {
                    const novas = [...anotacoesSalvos, { titulo: anotacaoTitulo || "Anotação", texto: anotacoesTexto }];
                    setAnotacoesSalvos(novas);
                    setAnotacaoTitulo("");
                    setAnotacoesTexto("");
                    await setDoc(doc(db, "fichas", fichaId), { anotacoes: JSON.stringify(novas) }, { merge: true });
                  }}
                  sx={{ bgcolor: "#4caf50", fontSize: "0.7rem" }}
                >
                  Salvar
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        {/* ALÇA DE REDIMENSIONAMENTO (canto inferior direito) */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 16,
            height: 16,
            cursor: "nwse-resize",
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setRedimensionandoAnotacoes(true);
            resizeStartRef.current = {
              x: e.clientX,
              y: e.clientY,
              width: anotacoesSize.width,
              height: anotacoesSize.height,
            };
          }}
        />
      </>
    )}
  </Box>
)}

{/* Event listeners globais para arrastar e redimensionar */}
{anotacoesFlutuante && (
  <Box
    sx={{
      position: "fixed",
      inset: 0,
      zIndex: 9998,
      display: arrastandoAnotacoes || redimensionandoAnotacoes ? "block" : "none",
    }}
  />
)}
            {/* 🟢 MODAL APLICAR INSUMÍVEL */}
      <Dialog
        open={modalInsumivelOpen}
        onClose={() => setModalInsumivelOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2 } }}
      >
        <DialogTitle sx={{ color: '#fff' }}>
          🔧 Aplicar Insumível
        </DialogTitle>
        <DialogContent>
          {insumivelSelecionado && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <Typography variant="h6" sx={{ color: '#fff' }}>
                {insumivelSelecionado.item.nome}
              </Typography>
              <Chip 
                label={`${insumivelSelecionado.item.insumivel} +${insumivelSelecionado.item.insumivelValor || 0}%`}
                sx={{ 
                  bgcolor: TIPOS_INSUMIVEL.find(t => t.valor === insumivelSelecionado.item.insumivel)?.cor || '#888',
                  color: '#fff',
                  fontWeight: 'bold',
                  width: 'fit-content'
                }} 
              />
              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                Durabilidade atual: {insumivelSelecionado.item.durabilidade || 100}%
              </Typography>
              
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#94a3b8' }}>Item Alvo</InputLabel>
                                <Select
                  value={itemAlvoInsumivel ? `${itemAlvoInsumivel.categoria}-${itemAlvoInsumivel.index}` : ''}
                  onChange={(e) => {
                    const valor = e.target.value;
                    if (!valor) {
                      setItemAlvoInsumivel(null);
                      return;
                    }
                    const [categoria, idxStr] = valor.split('-');
                    const idx = parseInt(idxStr);
                    setItemAlvoInsumivel({
                      index: idx,
                      item: ficha[categoria]?.[idx],
                      categoria
                    });
                  }}
                  sx={{ color: '#fff', bgcolor: '#1a1a2e' }}
                >
                  <MenuItem value="">-- Selecione o item --</MenuItem>
                  {(() => {
                    let listaItens = [];
                    const tipoInsumo = insumivelSelecionado.item.insumivel;
                    
                    if (tipoInsumo === "Vestimenta") {
                      listaItens = (ficha.vestes || []).map((it, i) => ({ ...it, _idx: i, _cat: 'vestes' }));
                    } else if (tipoInsumo === "Todos") {
                      const atuais = (ficha[abaAtiva] || []).map((it, i) => ({ ...it, _idx: i, _cat: abaAtiva }));
                      const vestes = (ficha.vestes || []).map((it, i) => ({ ...it, _idx: i, _cat: 'vestes' }));
                      const diversos = (ficha.diversos || []).map((it, i) => ({ ...it, _idx: i, _cat: 'diversos' }));
                      listaItens = [...atuais, ...vestes, ...diversos];
                    } else {
                      const tiposReparados = TIPOS_INSUMIVEL.find(t => t.valor === tipoInsumo)?.tiposDanoReparados || [];
const atuais = (ficha[abaAtiva] || []).map((it, i) => ({ ...it, _idx: i, _cat: abaAtiva }));
const vestes = (ficha.vestes || []).map((it, i) => ({ ...it, _idx: i, _cat: 'vestes' }));
const diversos = (ficha.diversos || []).map((it, i) => ({ ...it, _idx: i, _cat: 'diversos' }));
const todos = [...atuais, ...vestes, ...diversos];
listaItens = todos.filter(it => tiposReparados.includes(it.tipoDano));
                    }
                    
                    return listaItens
                      .filter(it => {
                        if (!it.nome || it.nome === insumivelSelecionado.item.nome) return false;
                        
                        // Filtro inteligente baseado no tipo de insumível
                        const tipoIns = insumivelSelecionado.item.insumivel;
                        if (tipoIns === "Cortante/Perfurante") return ["Cortante", "Perfurante"].includes(it.tipoDano);
                        if (tipoIns === "Elétrico") return it.tipoDano === "Elétrico";
                        if (tipoIns === "Térmico") return it.tipoDano === "Térmico";
                        if (tipoIns === "Vestimenta_Leve") return it._cat === "vestes" && (it.dado || 0) <= 15;
                        if (tipoIns === "Vestimenta_Pesada") return it._cat === "vestes" && (it.dado || 0) >= 16;
                        if (tipoIns === "Todos") return true;
                        
                        return true; // Fallback
                      })
                      .map((item) => (
                        <MenuItem key={`${item._cat}-${item._idx}`} value={`${item._cat}-${item._idx}`}>
                          {item.nome || 'Sem nome'} [{item._cat}] (Dur: {item.durabilidade || 100}%)
                        </MenuItem>
                      ));
                  })()}
                </Select>
              </FormControl>
                                          {/* 🟢 Info de compatibilidade */}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Cortante/Perfurante" && (
                <Typography variant="caption" sx={{ color: '#ff9800' }}>
                  ⚠️ Repara itens com dano: <strong>Cortante ou Perfurante</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Elétrico" && (
                <Typography variant="caption" sx={{ color: '#ff9800' }}>
                  ⚠️ Repara itens com dano: <strong>Elétrico</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Térmico" && (
                <Typography variant="caption" sx={{ color: '#ff9800' }}>
                  ⚠️ Repara itens com dano: <strong>Térmico</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Vestimenta_Leve" && (
                <Typography variant="caption" sx={{ color: '#ff9800' }}>
                  ⚠️ Repara apenas <strong>Vestimentas</strong> com dado até <strong>15</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Vestimenta_Pesada" && (
                <Typography variant="caption" sx={{ color: '#ff9800' }}>
                  ⚠️ Repara apenas <strong>Vestimentas</strong> com dado de <strong>16 a 50</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Todos" && (
                <Typography variant="caption" sx={{ color: '#4caf50' }}>
                  ✅ Este insumível funciona em <strong>qualquer item</strong>
                </Typography>
              )}
              {insumivelSelecionado && insumivelSelecionado.item.insumivel === "Todos" && (
                <Typography variant="caption" sx={{ color: '#4caf50' }}>
                  ✅ Este insumível funciona em <strong>qualquer item</strong>
                </Typography>
              )}
              {itemAlvoInsumivel && (
                <Box>
                  <Typography variant="body2" sx={{ color: '#4caf50' }}>
                                                            {(() => {
                      const durAlvo = itemAlvoInsumivel.item.durabilidade || 100;
                      const falta = 100 - durAlvo;
                      const custo = Math.ceil(falta / 2);
                      const durInsumo = insumivelSelecionado.item.durabilidade || 100;
                      return (
                        <>
                          🔧 Alvo ({itemAlvoInsumivel.item.nome || 'Item'}): <strong>{durAlvo}% → 100% (+{falta}%)</strong>
                          <br />
                          🛢️ Insumível: <strong>{durInsumo}% → {Math.max(0, durInsumo - custo)}% (-{custo}%)</strong>
                        </>
                      );
                    })()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#facc15', display: 'block', mt: 1 }}>
                                                         {(() => {
                      const durAlvo = itemAlvoInsumivel.item.durabilidade || 100;
                      const falta = 100 - durAlvo;
                      const custo = Math.ceil(falta / 2);
                      return (
                        <span>⚠️ Proporção 2:1 - Para regenerar <strong>{falta}%</strong> (até 100%), o insumível gastará <strong>{custo}%</strong> de si mesmo</span>
                      );
                    })()}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setModalInsumivelOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
          <Button 
            variant="contained"
            onClick={aplicarInsumivel}
            disabled={!itemAlvoInsumivel}
            sx={{ bgcolor: '#ff9800', '&:hover': { bgcolor: '#f57c00' } }}
          >
            🔧 Aplicar
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog 
        open={modalBackgroundOpen} 
        onClose={() => setModalBackgroundOpen(false)} 
        maxWidth="lg" 
        fullWidth
        PaperProps={{ 
          sx: { 
            bgcolor: '#0a0a14', 
            color: '#fff', 
            backgroundImage: 'linear-gradient(135deg, rgba(0,224,255,0.05), rgba(168,85,247,0.05))', 
            border: '1px solid #a855f7',
            minHeight: '80vh'
          } 
        }}
      >
        <DialogTitle sx={{ borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.3)' }}>
          <Typography variant="inherit" sx={{ fontWeight: 'bold', color: '#00e0ff', fontSize: '1.25rem' }}>
            📖 Background - {ficha?.nome || 'Personagem'}
          </Typography>
          <IconButton onClick={() => setModalBackgroundOpen(false)} sx={{ color: '#ef4444' }}><CloseIcon /></IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column' }}>
          {/* 🟢 TABS */}
          <Tabs 
            value={abaBackground} 
            onChange={(_, v) => setAbaBackground(v)} 
            sx={{ borderBottom: '1px solid #334155', bgcolor: 'rgba(0,0,0,0.2)' }}
            variant="fullWidth"
          >
            <Tab icon={<span style={{ fontSize: '1.2rem' }}>🌍</span>} iconPosition="start" label="Origem & Background" value="origem" sx={{ color: '#94a3b8', '&.Mui-selected': { color: '#00e0ff' } }} />
            <Tab icon={<span style={{ fontSize: '1.2rem' }}>📚</span>} iconPosition="start" label={`Capítulos (${backgroundCapitulos.length})`} value="capitulos" sx={{ color: '#94a3b8', '&.Mui-selected': { color: '#00e0ff' } }} />
          </Tabs>

          <Box sx={{ p: 3, flex: 1, overflowY: 'auto' }}>
            
            {/* ================= ABA ORIGEM E BACKGROUND ================= */}
            {abaBackground === "origem" && (
              <Box className="animate-fade-in-up" sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                
                {/* 1. CARDS DE BACKGROUND (ARQUÉTIPOS) */}
                <Box>
                  <Typography variant="subtitle1" sx={{ color: "#00e0ff", fontWeight: "bold", display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    🎭 Escolha o Arquétipo do Personagem
                  </Typography>
                  <Box 
                    ref={arquetiposRef}
                    sx={{ 
                      display: 'flex', 
                      gap: 2, 
                      overflowX: 'auto', 
                      pb: 2, 
                      pt: 1, 
                      px: 1, 
                      scrollBehavior: 'smooth', // 🟢 Deixa a rolagem fluida e animada
                      overscrollBehavior: 'contain', // 🟢 Trava o scroll ao chegar no final
                      '&::-webkit-scrollbar': { height: '8px' }, 
                      '&::-webkit-scrollbar-thumb': { background: '#334155', borderRadius: '10px' } 
                    }}
                  >
                    {BACKGROUNDS.map(bg => (
                      <Paper
                        key={bg.id}
                        className="archetype-card"
                        onClick={() => {
                          // 🟢 TRAVA REMOVIDA: Agora jogadores podem selecionar
                          setBackgroundSelecionado(bg);
                          setPerguntasOrigem(prev => ({ ...prev, historia: `Arquétipo: ${bg.nome}. ${bg.descricao}` }));
                        }}
                        sx={{
                          minWidth: 180, maxWidth: 180, p: 2, cursor: 'pointer', // 🟢 cursor sempre pointer
                          bgcolor: backgroundSelecionado?.id === bg.id ? 'rgba(0,224,255,0.1)' : 'rgba(15,23,42,0.8)',
                          border: `2px solid ${backgroundSelecionado?.id === bg.id ? '#00e0ff' : '#334155'}`,
                          borderRadius: 2, position: 'relative', overflow: 'hidden',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
                          // 🟢 Adiciona um efeito de hover para indicar que é clicável
                          '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,224,255,0.2)' },
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>{bg.icone}</Typography>
                        <Typography sx={{ color: backgroundSelecionado?.id === bg.id ? '#00e0ff' : '#fff', fontWeight: 'bold', fontSize: '1rem', mb: 0.5 }}>
                          {bg.nome}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', fontSize: '0.7rem', lineHeight: 1.3, height: 55, overflow: 'hidden', mb: 1 }}>
                          {bg.descricao}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center', mt: 'auto' }}>
                          <Chip label={`💰 ${bg.dinheiro}`} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: '#fbbf2422', color: '#fbbf24' }} />
                          <Chip label={`+1 ${bg.pericia}`} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: '#00ff8822', color: '#00ff88' }} />
                        </Box>
                      </Paper>
                    ))}
                  </Box>
                </Box>

                <Divider sx={{ borderColor: '#334155' }} />
                {/* 3. LOCAL DE NASCIMENTO (SIMULADOR) */}
                <Typography variant="subtitle1" sx={{ color: "#ff9800", fontWeight: "bold", display: 'flex', alignItems: 'center', gap: 1 }}>
                  🌍 Local de Nascimento (Simulador do Mundo)
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, width: '100%' }}>
                  <FormControl fullWidth variant="outlined" sx={{ width: '100%', flex: 1 }}>
                      <InputLabel sx={{ color: "#94a3b8" }}>País</InputLabel>
                      <Select
                        fullWidth
                        value={paisOrigemSelecionado}
                        onChange={(e) => {
                          setPaisOrigemSelecionado(e.target.value);
                          setCidadeOrigemSelecionada("");
                          setPerguntasOrigem(prev => ({ ...prev, origem: paisesSim.find(p => p.id === e.target.value)?.nome || "" }));
                        }}
                        label="País"
                      disabled={!isMestre}
                      sx={{
                        color: "#fff",
                        bgcolor: "#0f172a",
                        "& .MuiSelect-select": { py: 1.5, textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' },
                        "& fieldset": { borderColor: '#ff980055' },
                        "&:hover fieldset": { borderColor: '#ff9800' },
                        "&.Mui-focused fieldset": { borderColor: '#ff9800' }
                      }}
                      MenuProps={{ PaperProps: { sx: { bgcolor: "#0f172a", color: "#fff", maxHeight: 300 } } }}
                    >
                      <MenuItem value="" disabled><em>Selecione um país</em></MenuItem>
                      {paisesSim.map(p => (
                        <MenuItem key={p.id} value={p.id}>{p.nome}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                                      <FormControl fullWidth variant="outlined" sx={{ width: '100%', flex: 1 }} disabled={!paisOrigemSelecionado}>
                    <InputLabel sx={{ color: "#94a3b8" }}>Cidade / Região</InputLabel>
                    <Select
                      fullWidth
                      value={cidadeOrigemSelecionada}
                      onChange={(e) => {
                        setCidadeOrigemSelecionada(e.target.value);
                        const cidadeNome = cidadesSim.find(c => c.id === e.target.value)?.nome || "";
                        const paisNome = paisesSim.find(p => p.id === paisOrigemSelecionado)?.nome || "";
                        setPerguntasOrigem(prev => ({ ...prev, origem: `${cidadeNome}, ${paisNome}` }));
                      }}
                      label="Cidade / Região"
                      sx={{
                        color: "#fff",
                        bgcolor: "#0f172a",
                        "& .MuiSelect-select": { py: 1.5, textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' },
                        "& fieldset": { borderColor: '#ff980055' },
                        "&:hover fieldset": { borderColor: '#ff9800' },
                        "&.Mui-focused fieldset": { borderColor: '#ff9800' }
                      }}
                      MenuProps={{ PaperProps: { sx: { bgcolor: "#0f172a", color: "#fff", maxHeight: 300 } } }}
                    >
                      <MenuItem value="" disabled><em>Selecione uma cidade</em></MenuItem>
                      {cidadesSim.filter(c => c.paisId === paisOrigemSelecionado).map(c => (
                        <MenuItem key={c.id} value={c.id}>{c.nome}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <Divider sx={{ borderColor: '#334155' }} />

                {/* 3. QUESTIONÁRIO */}
                <Box>
                  <Typography variant="subtitle1" sx={{ color: "#4caf50", fontWeight: "bold", display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    📝 Questionário de Background
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    <Accordion sx={{ bgcolor: 'rgba(15,23,42,0.6)', color: '#fff', border: '1px solid #334155', '&:before': { display: 'none' }, borderRadius: '8px !important', overflow: 'hidden' }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#00e0ff' }} />}>
                        <Typography sx={{ color: '#00e0ff', fontWeight: 'bold' }}>🛡️ Passado e Origem</Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="História (Infância)" multiline rows={2} value={perguntasOrigem.historia} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, historia: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Ocupação" value={perguntasOrigem.ocupacao} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, ocupacao: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Acontecimento Marcante" multiline rows={2} value={perguntasOrigem.acontecimento} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, acontecimento: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                      </AccordionDetails>
                    </Accordion>

                    <Accordion sx={{ bgcolor: 'rgba(15,23,42,0.6)', color: '#fff', border: '1px solid #334155', '&:before': { display: 'none' }, borderRadius: '8px !important', overflow: 'hidden' }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#facc15' }} />}>
                        <Typography sx={{ color: '#facc15', fontWeight: 'bold' }}>⚔️ Habilidades e Limitações</Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Especialidades" value={perguntasOrigem.especialidades} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, especialidades: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Experiência" value={perguntasOrigem.experiencia} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, experiencia: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Equipamentos" value={perguntasOrigem.equipamentos} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, equipamentos: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Limitações" multiline rows={2} value={perguntasOrigem.limitacoes} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, limitacoes: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                      </AccordionDetails>
                    </Accordion>

                    <Accordion sx={{ bgcolor: 'rgba(15,23,42,0.6)', color: '#fff', border: '1px solid #334155', '&:before': { display: 'none' }, borderRadius: '8px !important', overflow: 'hidden' }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#ff9800' }} />}>
                        <Typography sx={{ color: '#ff9800', fontWeight: 'bold' }}>🎯 Presente e Motivações</Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Objetivo Atual" value={perguntasOrigem.objetivo} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, objetivo: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Motivação" value={perguntasOrigem.motivacao} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, motivacao: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Medos" value={perguntasOrigem.medos} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, medos: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Limites" value={perguntasOrigem.limites} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, limites: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                      </AccordionDetails>
                    </Accordion>

                    <Accordion sx={{ bgcolor: 'rgba(15,23,42,0.6)', color: '#fff', border: '1px solid #334155', '&:before': { display: 'none' }, borderRadius: '8px !important', overflow: 'hidden' }}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#ef4444' }} />}>
                        <Typography sx={{ color: '#ef4444', fontWeight: 'bold' }}>🕵️ Relações e Segredos</Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField label="Pessoas Importantes" value={perguntasOrigem.pessoas} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, pessoas: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Conflitos" value={perguntasOrigem.conflitos} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, conflitos: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Segredos" value={perguntasOrigem.segredos} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, segredos: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                        <TextField label="Companheiros" value={perguntasOrigem.companheiros} onChange={(e) => setPerguntasOrigem(prev => ({ ...prev, companheiros: e.target.value }))} InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)" } }} />
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  onClick={gerarBackgroundIA}
                  disabled={gerandoBackground}
                  sx={{
                    mt: 2, bgcolor: "#a855f7", color: "#fff", fontWeight: "bold", py: 1.5,
                    background: "linear-gradient(90deg, #a855f7, #d946ef)",
                    "&:hover": { bgcolor: "#7b1fa2", boxShadow: "0 0 20px rgba(168,85,247,0.6)" },
                    transition: "all 0.3s ease",
                    borderRadius: 2
                  }}
                >
                  {gerandoBackground ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : "✨ Gerar Background com I.A."}
                </Button>

                {/* RESULTADO DO BACKGROUND GERADO */}
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" sx={{ color: "#00e0ff", fontWeight: "bold", mb: 1 }}>
                    📖 História Gerada (Editável)
                  </Typography>
                  <TextField
                    multiline
                    fullWidth
                    minRows={6}
                    value={backgroundTexto}
                    onChange={(e) => setBackgroundTexto(e.target.value)}
                    disabled={!isMestre}
                    placeholder="O texto gerado pela I.A. aparecerá aqui. Você também pode escrever manualmente."
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        color: "#e2e8f0",
                        bgcolor: "rgba(0,0,0,0.3)",
                        fontFamily: "'Courier New', monospace",
                        fontSize: "0.9rem",
                        "& fieldset": { borderColor: '#334155' },
                        "&:hover fieldset": { borderColor: '#00e0ff' },
                        "&.Mui-focused fieldset": { borderColor: '#00e0ff' }
                      }
                    }}
                  />
                </Box>
              </Box>
            )}

            {/* ================= ABA CAPÍTULOS ================= */}
            {abaBackground === "capitulos" && (
              <Box className="animate-fade-in-up" sx={{ display: "flex", gap: 2, height: "100%", minHeight: 400 }}>
                
                {/* Lista de Capítulos */}
                <Box sx={{ width: 250, display: "flex", flexDirection: "column", gap: 1 }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: "bold", letterSpacing: 1, mb: 0.5 }}>
                    CAPÍTULOS ({backgroundCapitulos.length})
                  </Typography>
                  
                  <Box sx={{ flex: 1, overflowY: "auto", pr: 1, display: "flex", flexDirection: "column", gap: 1, '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: 'rgba(0,224,255,0.3)', borderRadius: '10px' } }}>
                    {backgroundCapitulos.map((cap, idx) => (
                      <Paper
                        key={idx}
                        className={`chapter-card ${backgroundEditandoIndex === idx ? 'active' : ''}`}
                        onClick={() => {
                          setBackgroundEditandoIndex(idx);
                          setBackgroundTitulo(cap.titulo);
                          setBackgroundTexto(cap.texto || ""); // 🟢 CORREÇÃO DO BUG AQUI
                        }}
                        sx={{
                          p: 1.5,
                          bgcolor: 'rgba(15,23,42,0.6)',
                          borderLeft: `4px solid ${backgroundEditandoIndex === idx ? '#a855f7' : '#334155'}`,
                          borderTop: '1px solid #334155',
                          borderRight: '1px solid #334155',
                          borderBottom: '1px solid #334155',
                          borderRadius: 1,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ color: backgroundEditandoIndex === idx ? '#fff' : '#cbd5e1', fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {cap.titulo || `Capítulo ${idx + 1}`}
                          </Typography>
                          <Typography sx={{ color: '#64748b', fontSize: '0.7rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {cap.texto ? cap.texto.substring(0, 30) + '...' : 'Vazio'}
                          </Typography>
                        </Box>
                        {isMestre && (
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm("Apagar este capítulo?")) {
                                const novos = backgroundCapitulos.filter((_, i) => i !== idx);
                                setBackgroundCapitulos(novos);
                                if (backgroundEditandoIndex === idx) {
                                  setBackgroundEditandoIndex(null);
                                  setBackgroundTitulo("");
                                  setBackgroundTexto("");
                                }
                              }
                            }}
                            sx={{ color: '#ef4444', p: 0.5, ml: 1 }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Paper>
                    ))}
                  </Box>

                  {isMestre && (
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<AddIcon />}
                      onClick={() => {
                        const novoIdx = backgroundCapitulos.length;
                        setBackgroundCapitulos([...backgroundCapitulos, { titulo: `Capítulo ${novoIdx + 1}`, texto: "" }]);
                        setBackgroundEditandoIndex(novoIdx);
                        setBackgroundTitulo(`Capítulo ${novoIdx + 1}`);
                        setBackgroundTexto("");
                      }}
                      sx={{ borderColor: '#a855f7', color: '#a855f7', '&:hover': { bgcolor: 'rgba(168,85,247,0.1)' }, borderStyle: 'dashed' }}
                    >
                      NOVO CAPÍTULO
                    </Button>
                  )}
                </Box>

                {/* Editor */}
                <Box sx={{ flex: 1, display: "flex", flexDirection: "column", bgcolor: 'rgba(15,23,42,0.4)', borderRadius: 2, border: '1px solid #334155', p: 2 }}>
                  {backgroundEditandoIndex !== null ? (
                    <Box className="animate-slide-in-right" sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
                      
                      <TextField
                        label="Título do Capítulo"
                        value={backgroundTitulo}
                        onChange={(e) => setBackgroundTitulo(e.target.value)}
                        variant="filled"
                        fullWidth
                        disabled={!isMestre}
                        InputLabelProps={{ sx: { color: "#94a3b8" } }}
                        InputProps={{ sx: { color: "#fff", bgcolor: "rgba(0,0,0,0.2)", borderRadius: '4px 4px 0 0', fontSize: "1rem", fontWeight: 'bold' } }}
                      />

                      <TextField
                        multiline
                        fullWidth
                        value={backgroundTexto}
                        onChange={(e) => setBackgroundTexto(e.target.value)}
                        placeholder="Escreva a história deste capítulo aqui... (Aceita Markdown)"
                        variant="outlined"
                        disabled={!isMestre}
                        sx={{
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            color: "#e2e8f0",
                            bgcolor: "rgba(0,0,0,0.3)",
                            fontFamily: "'Courier New', monospace",
                            fontSize: "0.9rem",
                            alignItems: "flex-start",
                            "& textarea": { minHeight: "250px !important" }
                          }
                        }}
                      />

                      {isMestre && (
                        <Button
                          variant="contained"
                          size="medium"
                          startIcon={<span>💾</span>}
                          onClick={() => {
                            const novos = [...backgroundCapitulos];
                            novos[backgroundEditandoIndex] = { titulo: backgroundTitulo, texto: backgroundTexto };
                            setBackgroundCapitulos(novos);
                            // Opcional: Salvar no Firebase aqui automaticamente
                          }}
                          sx={{ bgcolor: '#4caf50', color: '#000', fontWeight: 'bold', alignSelf: 'flex-end' }}
                        >
                          SALVAR CAPÍTULO
                        </Button>
                      )}
                    </Box>
                  ) : (
                    <Box sx={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: 0.5 }}>
                      <span style={{ fontSize: "3rem", marginBottom: 10 }}>📖</span>
                      <Typography sx={{ color: "#94a3b8" }}>Selecione um capítulo ou crie um novo para começar.</Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ borderTop: '1px solid #334155', p: 2, bgcolor: 'rgba(0,0,0,0.2)' }}>
          <Button onClick={() => setModalBackgroundOpen(false)} sx={{ color: '#94a3b8' }}>
            FECHAR
          </Button>
          <Button 
            variant="contained" 
            onClick={async () => {
              try {
                const payload = { 
                  background: backgroundTexto, 
                  backgroundCapitulos,
                  perguntasOrigem,
                  paisOrigemSelecionado,
                  cidadeOrigemSelecionada
                };
                await setDoc(doc(db, "fichas", fichaId), payload, { merge: true });
                setFicha(prev => ({ ...prev, ...payload }));
                alert("✅ Background salvo com sucesso!");
                setModalBackgroundOpen(false);
              } catch (err) {
                alert("Erro ao salvar: " + err.message);
              }
            }} 
            sx={{ bgcolor: '#a855f7', color: '#fff', fontWeight: 'bold' }}
          >
            SALVAR E FECHAR
          </Button>
        </DialogActions>
      </Dialog>
  {/* 🟢🟢🟢 MODAL DE HABILIDADES (VERSÃO FINAL COM IMAGEM + IA FUSIONADA) 🟢🟢🟢 */}
<Dialog
  open={modalHabilidadesOpen}
  onClose={() => {
    setModalHabilidadesOpen(false);
    setHabilidadeExpandida(null);
    setAvaliacaoIA(null);
  }}
  maxWidth="lg"
  fullWidth
  PaperProps={{
    sx: {
      bgcolor: "#0f172a",
      border: `2px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}`,
      borderRadius: 2,
      minHeight: "85vh",
      maxHeight: "92vh"
    }
  }}
>
  <DialogTitle sx={{ 
    color: CORES_AURA[ficha.tipoAura] || "#00e0ff",
    textAlign: 'center',
    borderBottom: `2px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}22`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <span style={{ fontSize: '2rem' }}>⚡</span>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          HABILIDADES AURANAS
        </Typography>
        {ficha.tipoAura && (
          <Typography variant="caption" sx={{ color: CORES_AURA[ficha.tipoAura] }}>
            ✨ Tipo de Aura: {ficha.tipoAura}
          </Typography>
        )}
      </Box>
    </Box>
    <IconButton onClick={() => {
      setModalHabilidadesOpen(false);
      setHabilidadeExpandida(null);
    }} sx={{ color: '#94a3b8' }}>
      <CloseIcon />
    </IconButton>
  </DialogTitle>

  <DialogContent sx={{ p: 3 }}>
    {ficha.habilidades.length === 0 && (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" sx={{ color: '#64748b' }}>
          Nenhuma habilidade criada ainda
        </Typography>
        <Typography variant="body2" sx={{ color: '#475569', mt: 1 }}>
          Use o botão abaixo para criar sua primeira habilidade aurana!
        </Typography>
      </Box>
    )}

    {ficha.habilidades.map((h, i) => (
      <Paper 
        key={i}
        sx={{ 
          mb: 2,
          bgcolor: '#1a1a2e',
          border: `1px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}${habilidadeExpandida === i ? 'aa' : '44'}`,
          borderRadius: 2,
          overflow: 'hidden',
          transition: 'all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
          boxShadow: habilidadeExpandida === i 
            ? `0 10px 28px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}22, 0 0 20px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}11` 
            : '0 2px 8px rgba(0,0,0,0.25)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `0 12px 32px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}33, 0 0 24px ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}18`,
            borderColor: `${CORES_AURA[ficha.tipoAura] || "#00e0ff"}88`,
          },
        }}
      >
 {/* ========== CABEÇALHO RECOLHIDO ========== */}
<Box
  onClick={() => setHabilidadeExpandida(habilidadeExpandida === i ? null : i)}
  sx={{
    p: 2,
    cursor: 'pointer',
    bgcolor: habilidadeExpandida === i ? `${CORES_AURA[ficha.tipoAura] || "#00e0ff"}22` : 'transparent',
    transition: 'all 0.2s',
    '&:hover': {
      bgcolor: `${CORES_AURA[ficha.tipoAura] || "#00e0ff"}11`
    }
  }}
>
  {/* LINHA SUPERIOR: Imagem + Info + Seta */}
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
    {/* 🟢 IMAGEM QUADRADA (RECOLHIDA) */}
    <Box
      sx={{
        width: 60,
        height: 60,
        minWidth: 60,
        borderRadius: 1,
        overflow: 'hidden',
        border: `1px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}44`,
        bgcolor: '#0f172a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: h.imagem ? 'pointer' : 'default'
      }}
      onClick={(e) => {
        if (h.imagem) {
          e.stopPropagation();
          setLightboxSrc(h.imagem);
          setZoom(1);
          setLightboxOpen(true);
        }
      }}
    >
      {h.imagem ? (
        <img 
          src={h.imagem} 
          alt={h.nome || "Habilidade"}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <Typography sx={{ fontSize: '1.5rem', opacity: 0.4 }}>⚡</Typography>
      )}
    </Box>

    {/* INFO DA HABILIDADE */}
    <Box sx={{ flex: 1 }}>
      <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>
        {h.nome || `Habilidade ${i + 1}`}
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
        <Chip 
          label={`🎲 ${h.dado || 1}d10`}
          size="small"
          sx={{ bgcolor: '#0f172a', color: '#fff' }}
        />
        <Chip 
          label={`⚡ PE: ${h.custoPE || 0}`}
          size="small"
          sx={{ bgcolor: '#0f172a', color: '#facc15' }}
        />
        <Chip 
          label={h.tipoDano || "Aurano"}
          size="small"
          sx={{ 
            bgcolor: '#0f172a', 
            color: TIPOS_DANO.find(t => t.valor === (h.tipoDano || "Aurano"))?.cor || '#00e0ff'
          }}
        />
        {h.condicoes && h.condicoes.length > 0 && (
          <Chip 
            label={`📜 ${h.condicoes.length} condição(ões)`}
            size="small"
            sx={{ bgcolor: '#0f172a', color: '#94a3b8' }}
          />
        )}
      </Box>
    </Box>
    
    <Typography sx={{ color: '#94a3b8', fontSize: '1.5rem' }}>
      {habilidadeExpandida === i ? '▼' : '▶'}
    </Typography>
  </Box>

  {/* 🟢 BARRA DE XP (VERSÃO RECOLHIDA) - FORA do flex, ocupa 100% */}
  {(() => {
    const dadoAtual = Number(h.dado) || 1;
    const xpKey = `hab_${i}`;
    const xpAtual = habilidadesXP[xpKey] || 0;
    const xpMaximo = dadoAtual * 100;
    const xpPercent = dadoAtual >= 10 ? 100 : Math.min(100, (xpAtual / xpMaximo) * 100);
    const corAura = CORES_AURA[ficha.tipoAura] || "#00e0ff";
    
    return (
      <Box sx={{ mt: 1.5, width: '100%' }}>
        <Box sx={{ 
          position: 'relative', 
          height: 14, 
          bgcolor: `${corAura}22`, 
          borderRadius: 7, 
          overflow: 'hidden',
          border: `1px solid ${corAura}44`,
          ...(dadoAtual >= 10 ? { boxShadow: `0 0 12px ${corAura}, 0 0 24px ${corAura}88` } : {})
        }}>
          <Box sx={{ 
            width: `${xpPercent}%`,
            height: '100%',
            bgcolor: corAura,
            borderRadius: 7,
            transition: 'width 0.5s ease',
            ...(dadoAtual >= 10 ? { 
              animation: 'pulse 1.5s infinite'
            } : { boxShadow: `0 0 6px ${corAura}66` })
          }} />
          
          <Typography sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            color: '#fff',
            textShadow: '0 0 3px rgba(0,0,0,0.9)',
            pointerEvents: 'none'
          }}>
            {dadoAtual >= 10 ? '✨ NÍVEL MÁXIMO ✨' : `${xpAtual}/${xpMaximo} XP`}
          </Typography>
        </Box>
      </Box>
    );
  })()}
</Box>
        {/* ========== CONTEÚDO EXPANDIDO ========== */}
        {habilidadeExpandida === i && (
          <Box sx={{ 
            p: 3, 
            borderTop: `1px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}22`,
            animation: 'modalSlideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}>
            
            {/* LINHA 1: IMAGEM + NOME + DESCRIÇÃO */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              {/* 🟢 IMAGEM QUADRADA GRANDE (EXPANDIDA) */}
              <Box sx={{ width: 140, minWidth: 140 }}>
                <Box
                  sx={{
                    width: 140,
                    height: 140,
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: `2px solid ${CORES_AURA[ficha.tipoAura] || "#00e0ff"}66`,
                    bgcolor: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: h.imagem ? 'pointer' : 'default',
                    position: 'relative'
                  }}
                  onClick={() => {
                    if (h.imagem) {
                      setLightboxSrc(h.imagem);
                      setZoom(1);
                      setLightboxOpen(true);
                    }
                  }}
                >
                  {h.imagem ? (
                    <img 
                      src={h.imagem} 
                      alt={h.nome || "Habilidade"}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Typography sx={{ fontSize: '3rem', opacity: 0.3 }}>⚡</Typography>
                  )}
                </Box>
                
                {/* BOTÕES DE UPLOAD/REMOVER IMAGEM */}
                <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                  <Button
                    size="small"
                    component="label"
                    sx={{ 
                      flex: 1, 
                      fontSize: '0.65rem', 
                      minWidth: 'auto',
                      bgcolor: '#1e293b',
                      color: '#94a3b8',
                      '&:hover': { bgcolor: '#334155' }
                    }}
                  >
                    📷 Upload
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        const IMGBB_API_KEY = "73fcf242ce0108665fa0c9e9de33bd50";
                        const fd = new FormData();
                        fd.append("image", file);
                        
                        try {
                          const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, { method: "POST", body: fd });
                          const data = await res.json();
                          if (data?.success) {
                            atualizarHabilidade(i, "imagem", data.data.url);
                          }
                        } catch (err) {
                          console.error("Erro no upload:", err);
                          alert("Erro ao enviar imagem");
                        }
                      }}
                    />
                  </Button>
                  {h.imagem && (
                    <Button
                      size="small"
                      onClick={() => atualizarHabilidade(i, "imagem", "")}
                      sx={{ 
                        fontSize: '0.65rem', 
                        minWidth: 'auto',
                        bgcolor: '#7f1d1d',
                        color: '#fca5a5',
                        '&:hover': { bgcolor: '#991b1b' }
                      }}
                    >
                      ✕
                    </Button>
                  )}
                </Box>
              </Box>

              {/* NOME + DESCRIÇÃO */}
              <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                fullWidth
                label="Nome da Habilidade"
                value={h.nome || ""}
                onChange={(e) => atualizarHabilidade(i, "nome", e.target.value)}
                InputProps={{ style: { color: '#fff', fontWeight: 'bold', fontSize: '1.1rem' } }}
                InputLabelProps={{ style: { color: '#94a3b8' } }}
              />
              <IconButton 
                onClick={() => gerarCampoComIA(i, "nome_descricao")}
                disabled={gerandoHabilidade}
                title="Gerar Nome e Descrição"
                sx={{ color: '#ff9800', alignSelf: 'center' }}
              >
                <span style={{ fontSize: '1.2rem' }}>🎲</span>
              </IconButton>
            </Box>

                            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Descrição"
                value={h.descricao || ""}
                onChange={(e) => atualizarHabilidade(i, "descricao", e.target.value)}
                InputProps={{ style: { color: '#fff' } }}
                InputLabelProps={{ style: { color: '#94a3b8' } }}
              />
            </Box>
              </Box>
            </Box>
{/* Grid: Dado, Custo PE, Tipo Dano */}
<Grid container spacing={2} sx={{ mb: 2 }}>
  {/* CAMPO DADO */}
  <Grid item xs={4}>
    <TextField
      fullWidth
      size="small"
      label={`Dado (Nível ${h.dado || 1}/10)`}
      type="number"
      value={h.dado || 1}
      disabled={!isMestre}
      onChange={(e) => {
        if (!isMestre) return;
        const val = Math.min(10, Math.max(1, Number(e.target.value) || 1));
        atualizarHabilidade(i, "dado", val);
      }}
      InputProps={{ 
        inputProps: { min: 1, max: 10 },
        style: { 
          color: CORES_AURA[ficha.tipoAura] || "#00e0ff",
          fontWeight: 'bold',
          fontSize: '1.1rem',
          textAlign: 'center'
        },
        readOnly: !isMestre,
      }}
      InputLabelProps={{ 
        style: { color: '#94a3b8' },
        shrink: true,
      }}
      sx={{
        '& .MuiInputBase-root': {
          height: '40px',
        },
        '& .MuiInputBase-input.Mui-disabled': {
          WebkitTextFillColor: `${CORES_AURA[ficha.tipoAura] || "#00e0ff"} !important`,
          opacity: 1,
        }
      }}
    />
  </Grid>
  
  {/* CAMPO CUSTO PE */}
  <Grid item xs={4}>
    <TextField
      fullWidth
      size="small"
      label="Custo de PE"
      type="number"
      value={h.custoPE || 0}
      onChange={(e) => {
        atualizarHabilidade(i, "custoPE", Number(e.target.value));
      }}
      InputProps={{ 
        inputProps: { min: 0 },
        style: { color: '#facc15' }
      }}
      InputLabelProps={{ 
        style: { color: '#94a3b8' },
        shrink: true,
      }}
      sx={{
        '& .MuiInputBase-root': {
          height: '40px',
        }
      }}
    />
  </Grid>
  
  {/* CAMPO TIPO DANO */}
  <Grid item xs={4}>
    <FormControl fullWidth size="small">
      <InputLabel 
        sx={{ 
          color: '#94a3b8',
          '&.MuiInputLabel-shrink': {
            color: '#94a3b8',
          }
        }}
      >
        Tipo de Dano
      </InputLabel>
      <Select
        value={h.tipoDano || "Aurano"}
        onChange={(e) => atualizarHabilidade(i, "tipoDano", e.target.value)}
        sx={{ 
          color: TIPOS_DANO.find(t => t.valor === (h.tipoDano || "Aurano"))?.cor || '#00e0ff',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#334155',
          },
          '& .MuiSelect-select': {
            paddingTop: '8px',
            paddingBottom: '8px',
            height: '40px',
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
          }
        }}
        MenuProps={{
          PaperProps: { sx: { bgcolor: "#0f172a", color: "#fff" } }
        }}
      >
        {TIPOS_DANO.map(td => (
          <MenuItem key={td.valor} value={td.valor}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: td.cor }} />
              <Typography sx={{ color: td.cor }}>{td.label}</Typography>
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>
</Grid>
                        {/* Condições */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 'bold' }}>
                  📜 Condições
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => adicionarCondicao(i)}
                    sx={{ color: '#00e0ff', borderColor: '#00e0ff' }}
                  >
                    Adicionar Condição
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<span>🎲</span>}
                    onClick={() => gerarCampoComIA(i, "condicoes")}
                    disabled={gerandoHabilidade}
                    sx={{ color: '#ff9800', borderColor: '#ff9800' }}
                  >
                    Gerar Condições
                  </Button>
                </Box>
              </Box>

              {(h.condicoes || []).length === 0 && (
                <Typography variant="body2" sx={{ color: '#64748b', textAlign: 'center', py: 2 }}>
                  Nenhuma condição adicionada. Condições fortalecem a habilidade!
                </Typography>
              )}

              {(h.condicoes || []).map((cond, ci) => (
                <Paper 
                  key={cond.id}
                  sx={{ 
                    p: 2, 
                    mb: 1, 
                    bgcolor: '#0f172a',
                    border: '1px solid #334155'
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ color: '#00e0ff', fontWeight: 'bold' }}>
                      {cond.titulo}
                    </Typography>
                    <IconButton 
                      size="small" 
                      onClick={() => removerCondicao(i, cond.id)}
                      sx={{ color: '#ef4444' }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Descreva a condição (ex: Dar 50 pulinhos, só funciona à noite...)"
                    value={cond.descricao || ""}
                    onChange={(e) => atualizarCondicao(i, cond.id, "descricao", e.target.value)}
                    sx={{ mb: 2 }}
                    InputProps={{ style: { color: '#fff' } }}
                  />

                  {/* Sliders de avaliação */}
                  <Grid container spacing={2}>
                    {[
                      { campo: 'dificuldade', label: 'Dificuldade', cor: '#ff9800', desc: 'Quão difícil é executar?' },
                      { campo: 'janela', label: 'Janela', cor: '#2196f3', desc: 'Quão restrito é o momento?' },
                      { campo: 'custo', label: 'Custo/Preço', cor: '#f44336', desc: 'O que é sacrificado?' },
                      { campo: 'risco', label: 'Risco', cor: '#9c27b0', desc: 'Chance de falha/consequência?' }
                    ].map(({ campo, label, cor, desc }) => (
                      <Grid item xs={6} key={campo}>
                        <Typography variant="caption" sx={{ color: cor }}>
                          {label}: {'●'.repeat(cond[campo] || 0)}{'○'.repeat(5 - (cond[campo] || 0))}
                        </Typography>
                        <Slider
                          value={cond[campo] || 0}
                          min={0}
                          max={5}
                          step={1}
                          onChange={(_, val) => atualizarCondicao(i, cond.id, campo, val)}
                          sx={{ 
                            color: cor,
                            '& .MuiSlider-thumb': { width: 16, height: 16 }
                          }}
                        />
                        <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.65rem' }}>
                          {desc}
                        </Typography>
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              ))}
            </Box>

            {/* Avaliação de Poder */}
            <Box sx={{ mt: 2, p: 2, bgcolor: '#0f172a', borderRadius: 2, border: '1px solid #334155' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 'bold' }}>
                  📊 AVALIAÇÃO DE PODER
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => avaliarHabilidadeComIA(h)}
                  disabled={carregandoIA}
                  sx={{ 
                    bgcolor: '#9c27b0',
                    '&:hover': { bgcolor: '#7b1fa2' }
                  }}
                >
                  {carregandoIA ? "Analisando..." : "🔄 Avaliar com IA"}
                </Button>
              </Box>

              {avaliacaoIA && habilidadeExpandida === i ? (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                      Efeito Base: {'●'.repeat(Math.min(5, Math.ceil(avaliacaoIA.poderBase)))}{'○'.repeat(Math.max(0, 5 - Math.ceil(avaliacaoIA.poderBase)))}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                      Restrições: {'●'.repeat(Math.min(5, Math.ceil(avaliacaoIA.restricoes)))}{'○'.repeat(Math.max(0, 5 - Math.ceil(avaliacaoIA.restricoes)))}
                    </Typography>
                  </Box>

                  {/* Barra de progresso */}
                  <Box sx={{ 
                    height: 14, 
                    bgcolor: '#1e293b', 
                    borderRadius: 7, 
                    overflow: 'hidden',
                    mb: 1
                  }}>
                    <Box sx={{ 
                      width: `${avaliacaoIA.percentual}%`,
                      height: '100%',
                      bgcolor: avaliacaoIA.percentual <= 100 ? '#4caf50' : 
                               avaliacaoIA.percentual <= 130 ? '#ff9800' : '#f44336',
                      transition: 'width 0.5s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Typography variant="caption" sx={{ color: '#000', fontWeight: 'bold', fontSize: '0.7rem' }}>
                        {avaliacaoIA.percentual.toFixed(0)}%
                      </Typography>
                    </Box>
                  </Box>

                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: avaliacaoIA.percentual <= 100 ? '#4caf50' : 
                             avaliacaoIA.percentual <= 130 ? '#ff9800' : '#f44336',
                      fontWeight: 'bold',
                      mb: 1
                    }}
                  >
                    {avaliacaoIA.status}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                    {avaliacaoIA.mensagem}
                  </Typography>

                  {avaliacaoIA.sugestoes && avaliacaoIA.sugestoes.length > 0 && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                        Sugestões:
                      </Typography>
                      <ul style={{ margin: '4px 0', paddingLeft: 20 }}>
                        {avaliacaoIA.sugestoes.map((sug, idx) => (
                          <li key={idx} style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{sug}</li>
                        ))}
                      </ul>
                    </Box>
                  )}

                  {/* 🟢 BOTÕES DO MESTRE */}
                  {isMestre && (
                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={async () => {
                          const avaliacaoMestre = {
                            poderBase: avaliacaoIA?.poderBase || calcularPoderBase(h),
                            restricoes: calcularNivelRestricao(h.condicoes || []),
                            condicoesAprovadas: h.condicoes || []
                          };
                          await salvarAvaliacaoMestre(h, avaliacaoMestre);
                          alert("✅ Avaliação do mestre registrada! A IA vai aprender com isso.");
                        }}
                        sx={{ bgcolor: '#4caf50', '&:hover': { bgcolor: '#388e3c' } }}
                      >
                        ✅ Confirmar Avaliação
                      </Button>
                      
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
  const condicoesAnalisadas = analisarDescricaoComIA(h);
  // 🟢 CORRIGIDO: usa 'i' que já está disponível no map
  setFicha(p => {
    const habilidades = [...p.habilidades];
    habilidades[i] = { ...habilidades[i], condicoes: condicoesAnalisadas };
    return { ...p, habilidades };
  });
  avaliarHabilidadeComIA({...h, condicoes: condicoesAnalisadas});
}}
                        sx={{ color: '#ff9800', borderColor: '#ff9800' }}
                      >
                        🔄 Reavaliar Automaticamente
                      </Button>
                    </Box>
                  )}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: '#64748b', textAlign: 'center', py: 2 }}>
                  Clique em "Avaliar com IA" para ver o balanceamento da habilidade
                </Typography>
              )}
            </Box>

            {/* Botão remover habilidade */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  if (window.confirm("Remover esta habilidade?")) {
                    removerHabilidade(i);
                    setHabilidadeExpandida(null);
                  }
                }}
              >
                Remover Habilidade
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    ))}
  </DialogContent>

  <DialogActions sx={{ p: 2, borderTop: '1px solid #334155' }}>
    <Button 
      onClick={() => {
        setModalHabilidadesOpen(false);
        setHabilidadeExpandida(null);
      }}
      sx={{ color: '#94a3b8' }}
    >
      Fechar
    </Button>
    {/* 🟢 BOTÃO GERAR HABILIDADE COM IA */}
    <Button
      variant="contained"
      startIcon={<span>🎲</span>}
      onClick={gerarHabilidadeCompleta}
      disabled={gerandoHabilidade || (!podeIgnorarLimiteHab && ficha.habilidades.length >= limiteHabilidades)}
      sx={{ 
        bgcolor: '#ff9800',
        color: '#000',
        fontWeight: 'bold',
        mr: 1,
        '&:hover': { bgcolor: '#f57c00' }
      }}
    >
      {gerandoHabilidade ? "⏳ Gerando..." : "🎲 Gerar Habilidade"}
    </Button>
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      disabled={!podeIgnorarLimiteHab && ficha.habilidades.length >= limiteHabilidades}
      onClick={() => {
        if (!podeIgnorarLimiteHab && ficha.habilidades.length >= limiteHabilidades) {
          alert(`Limite de ${limiteHabilidades} habilidades atingido! Aumente sua Perícia Aura.`);
          return;
        }
        adicionarHabilidade();
        setHabilidadeExpandida(ficha.habilidades.length);
      }}
      sx={{ 
        bgcolor: CORES_AURA[ficha.tipoAura] || "#00e0ff",
        color: '#000',
        fontWeight: 'bold',
        '&:hover': {
          bgcolor: CORES_AURA[ficha.tipoAura] 
            ? `${CORES_AURA[ficha.tipoAura]}dd` 
            : '#00bcd4'
        }
      }}
    >
      Nova Habilidade
    </Button>
  </DialogActions>
</Dialog>
{/* 🟢 MODAL COMPRAR INVENTÁRIO SECUNDÁRIO */}
<Dialog
  open={modalComprarInventarioOpen}
  onClose={() => setModalComprarInventarioOpen(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2 } }}
>
  <DialogTitle sx={{ color: '#4caf50', textAlign: 'center' }}>
    🛒 Comprar Inventário Secundário
  </DialogTitle>
  <DialogContent>
    <Typography variant="body2" sx={{ color: '#94a3b8', mb: 2, textAlign: 'center' }}>
      Inventários secundários servem apenas para guardar itens (sem categorias).
    </Typography>
    
    <Grid container spacing={2}>
      {[
        { tamanho: 'Pequeno', slots: 10, custoMoedas: 1000, custoPP: 1, cor: '#4caf50', desc: 'Ideal para itens pequenos' },
        { tamanho: 'Médio', slots: 30, custoMoedas: 10000, custoPP: 5, cor: '#ff9800', desc: 'Bom para equipamentos extras' },
        { tamanho: 'Grande', slots: 100, custoMoedas: 50000, custoPP: 10, cor: '#9c27b0', desc: 'Para colecionadores' },
      ].map((opcao) => (
        <Grid item xs={12} key={opcao.tamanho}>
          <Paper sx={{ p: 2, bgcolor: '#1a1a2e', border: `1px solid ${opcao.cor}44` }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle1" sx={{ color: opcao.cor, fontWeight: 'bold' }}>
                  {opcao.tamanho} (+{opcao.slots} slots)
                </Typography>
                <Typography variant="caption" sx={{ color: '#94a3b8' }}>{opcao.desc}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="contained" size="small"
                  onClick={() => comprarInventarioSecundario(opcao.tamanho, opcao.custoMoedas, opcao.slots)}
                  sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}>
                  💰 {opcao.custoMoedas.toLocaleString()}
                </Button>
                <Button variant="contained" size="small"
                  disabled={pontosPericiaRestantes < opcao.custoPP}
                  onClick={() => comprarComPP(opcao.tamanho, opcao.custoPP, opcao.slots)}
                  sx={{ bgcolor: '#00e0ff', color: '#000', '&:hover': { bgcolor: '#00bcd4' } }}>
                  P.P {opcao.custoPP}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
    <Typography variant="caption" sx={{ color: '#94a3b8', mt: 2, display: 'block', textAlign: 'center' }}>
      💰 = Moedas | P.P = Pontos de Perícia (você tem {pontosPericiaRestantes})
    </Typography>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setModalComprarInventarioOpen(false)} sx={{ color: '#94a3b8' }}>
      Cancelar
    </Button>
  </DialogActions>
</Dialog>

{/* 🟢 MODAL INVENTÁRIO SECUNDÁRIO */}
<Dialog
  open={modalInventarioSecundarioOpen}
  onClose={() => {
    setModalInventarioSecundarioOpen(false);
    setInventarioSecundarioAtivo(null);
  }}
  maxWidth="md"
  fullWidth
  PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2, minHeight: "60vh" } }}
>
  <DialogTitle sx={{ color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <span style={{ fontSize: '1.5rem' }}>📦</span>
      <Typography variant="h6">
        {inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.nome || 'Inventário Secundário'}
      </Typography>
      <Typography variant="caption" sx={{ color: '#94a3b8' }}>
        ({inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.itens?.length || 0}/
        {inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.slots || 0} slots)
      </Typography>
    </Box>
    <Box sx={{ display: 'flex', gap: 1 }}>
      <Button
        size="small"
        variant="contained"
        onClick={() => setModalTransferirDoSecundarioOpen(true)}
        sx={{ bgcolor: '#9c27b0', '&:hover': { bgcolor: '#7b1fa2' } }}
      >
        📦→🎒 Principal
      </Button>
      <IconButton onClick={() => setModalInventarioSecundarioOpen(false)} sx={{ color: '#94a3b8' }}>
        <CloseIcon />
      </IconButton>
    </Box>
  </DialogTitle>
  
  <DialogContent>
{inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.itens?.map((item, idx) => {
  const chave = `sec-${inventarioSecundarioAtivo}-${idx}`;
  return (
    <ItemCard
      key={chave}
      item={item}
      categoria={`sec_${inventarioSecundarioAtivo}`}
      index={idx}
      isMestre={isMestre}
      expandido={itemExpandido === chave}
      onToggle={() => setItemExpandido(prev => prev === chave ? null : chave)}
      onAtualizarItem={async (cat, i, campo, valor) => {
        const invAtual = inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo);
        if (!invAtual) return;
        const novosItens = invAtual.itens.map((it, k) => k === i ? { ...it, [campo]: valor } : it);
        const novosInventarios = inventariosSecundarios.map(inv =>
          inv.id === inventarioSecundarioAtivo ? { ...inv, itens: novosItens } : inv
        );
        setInventariosSecundarios(novosInventarios);
        await setDoc(doc(db, "fichas", fichaId), { inventariosSecundarios: novosInventarios }, { merge: true });
      }}
      onRemoverItem={async (cat, i) => {
        const invAtual = inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo);
        if (!invAtual) return;
        const novosItens = invAtual.itens.filter((_, k) => k !== i);
        const novosInventarios = inventariosSecundarios.map(inv =>
          inv.id === inventarioSecundarioAtivo ? { ...inv, itens: novosItens } : inv
        );
        setInventariosSecundarios(novosInventarios);
        await setDoc(doc(db, "fichas", fichaId), { inventariosSecundarios: novosInventarios }, { merge: true });
      }}
      onMoverItem={(cat, i, dir) => moverItemSecundario(inventarioSecundarioAtivo, i, dir)}
      onAplicarInsumivel={(cat, idx, it) => {
        setInsumivelSelecionado({ item: it, index: idx, tipo: cat });
        setModalInsumivelOpen(true);
      }}
      onAbrirImagem={(src) => { setLightboxSrc(src); setZoom(1); setLightboxOpen(true); }}
      onAbrirEditar={(cat, idx2, it) => { setItemEditando({ categoria: cat, index: idx2, item: it, secundarioId: inventarioSecundarioAtivo }); setModalEditarItemOpen(true); }}
      TIPOS_DANO={TIPOS_DANO}
      TIPOS_CONSUMIVEL={TIPOS_CONSUMIVEL}
      TIPOS_INSUMIVEL={TIPOS_INSUMIVEL}
    />
  );
})}
    
    {(inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.itens?.length || 0) === 0 && (
      <Typography variant="body2" sx={{ color: '#64748b', textAlign: 'center', py: 4 }}>
        Inventário vazio. Transfira itens do inventário principal!
      </Typography>
    )}
  </DialogContent>
  
  <DialogActions>
    <Button onClick={() => setModalInventarioSecundarioOpen(false)} sx={{ color: '#94a3b8' }}>
      Fechar
    </Button>
  </DialogActions>
</Dialog>

{/* 🟢 MODAL TRANSFERIR PARA SECUNDÁRIO */}
<Dialog
  open={modalTransferirParaSecundarioOpen}
  onClose={() => setModalTransferirParaSecundarioOpen(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2 } }}
>
  <DialogTitle sx={{ color: '#fff' }}>📦→📦 Transferir para Inventário Secundário</DialogTitle>
  <DialogContent>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>Item</InputLabel>
        <Select
          value={itemParaTransferir?.index || ''}
          onChange={(e) => {
            const idx = e.target.value;
            setItemParaTransferir({
              index: idx,
              item: ficha[abaAtiva][idx],
              quantidade: ficha[abaAtiva][idx].quantidade
            });
            setQuantidadeTransferir(1);
          }}
          sx={{ color: '#fff' }}
        >
          {ficha[abaAtiva]?.map((item, idx) => (
            <MenuItem key={idx} value={idx}>{item.quantidade}x {item.nome || 'Sem nome'}</MenuItem>
          ))}
        </Select>
      </FormControl>
      
      {itemParaTransferir && (
        <TextField
          label="Quantidade"
          type="number"
          fullWidth
          value={quantidadeTransferir}
          onChange={(e) => {
            const val = Math.min(itemParaTransferir.quantidade, Math.max(1, Number(e.target.value) || 1));
            setQuantidadeTransferir(val);
          }}
          InputProps={{ inputProps: { min: 1 }, sx: { color: '#fff' } }}
        />
      )}
      
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>Inventário Destino</InputLabel>
        <Select
          value={inventarioSecundarioAtivo || ''}
          onChange={(e) => setInventarioSecundarioAtivo(e.target.value)}
          sx={{ color: '#fff' }}
        >
          {inventariosSecundarios.map(inv => (
            <MenuItem key={inv.id} value={inv.id}>
              {inv.nome} ({inv.itens?.length || 0}/{inv.slots})
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setModalTransferirParaSecundarioOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
    <Button variant="contained" onClick={transferirParaSecundario} sx={{ bgcolor: '#9c27b0' }}>Transferir</Button>
  </DialogActions>
</Dialog>

{/* 🟢 MODAL TRANSFERIR DO SECUNDÁRIO PARA PRINCIPAL */}
<Dialog
  open={modalTransferirDoSecundarioOpen}
  onClose={() => setModalTransferirDoSecundarioOpen(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{ sx: { bgcolor: "#0f172a", border: "1px solid #1e293b", borderRadius: 2 } }}
>
  <DialogTitle sx={{ color: '#fff' }}>📦→🎒 Transferir para Inventário Principal</DialogTitle>
  <DialogContent>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
      <FormControl fullWidth>
        <InputLabel sx={{ color: '#fff' }}>Item do Secundário</InputLabel>
        <Select
          value={itemParaTransferir?.index || ''}
          onChange={(e) => {
            const idx = e.target.value;
            const invAtual = inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo);
            if (invAtual?.itens[idx]) {
              setItemParaTransferir({
                index: idx,
                item: invAtual.itens[idx],
                quantidade: invAtual.itens[idx].quantidade
              });
              setQuantidadeTransferir(1);
            }
          }}
          sx={{ color: '#fff' }}
        >
          {inventariosSecundarios.find(inv => inv.id === inventarioSecundarioAtivo)?.itens?.map((item, idx) => (
            <MenuItem key={idx} value={idx}>{item.quantidade}x {item.nome || 'Sem nome'}</MenuItem>
          ))}
        </Select>
      </FormControl>
      
      {itemParaTransferir && (
        <>
          <TextField
            label="Quantidade"
            type="number"
            fullWidth
            value={quantidadeTransferir}
            onChange={(e) => {
              const val = Math.min(itemParaTransferir.quantidade, Math.max(1, Number(e.target.value) || 1));
              setQuantidadeTransferir(val);
            }}
            InputProps={{ inputProps: { min: 1 }, sx: { color: '#fff' } }}
          />
          
          <FormControl fullWidth>
            <InputLabel sx={{ color: '#fff' }}>Categoria Destino</InputLabel>
            <Select
              value={categoriaDestino}
              onChange={(e) => setCategoriaDestino(e.target.value)}
              sx={{ color: '#fff' }}
            >
              <MenuItem value="equipamentos">⚔️ Equipamentos</MenuItem>
              <MenuItem value="vestes">👕 Vestimentas</MenuItem>
              <MenuItem value="diversos">📦 Diversos</MenuItem>
            </Select>
          </FormControl>
        </>
      )}
    </Box>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setModalTransferirDoSecundarioOpen(false)} sx={{ color: '#94a3b8' }}>Cancelar</Button>
    <Button 
      variant="contained" 
      onClick={async () => {
        if (!itemParaTransferir) return;
        
        try {
          const ref = doc(db, "fichas", fichaId);
          const snap = await getDoc(ref);
          if (!snap.exists()) return;
          
          const dados = snap.data();
          
          // Remove do secundário
          const novosInventarios = (dados.inventariosSecundarios || []).map(inv => {
            if (inv.id === inventarioSecundarioAtivo) {
              const novosItens = inv.itens.map((item, idx) => {
                if (idx === itemParaTransferir.index) {
                  const novaQuantidade = item.quantidade - quantidadeTransferir;
                  return novaQuantidade > 0 ? { ...item, quantidade: novaQuantidade } : null;
                }
                return item;
              }).filter(item => item !== null);
              return { ...inv, itens: novosItens };
            }
            return inv;
          });
          
          // Adiciona no principal
          const itemMovido = { ...itemParaTransferir.item, quantidade: quantidadeTransferir };
          delete itemMovido.index;
          const itensPrincipal = [...(dados[categoriaDestino] || []), itemMovido];
          
          await setDoc(ref, {
            inventariosSecundarios: novosInventarios,
            [categoriaDestino]: itensPrincipal
          }, { merge: true });
          
          setInventariosSecundarios(novosInventarios);
          setFicha(prev => ({ ...prev, [categoriaDestino]: itensPrincipal }));
          
          alert(`${quantidadeTransferir}x transferido para inventário principal!`);
          setModalTransferirDoSecundarioOpen(false);
          setItemParaTransferir(null);
          
        } catch (error) {
          console.error("Erro:", error);
          alert("Erro ao transferir.");
        }
      }}
      sx={{ bgcolor: '#9c27b0' }}
    >
      Transferir
    </Button>
  </DialogActions>
      </Dialog>
<Dialog
  open={modalEditarItemOpen}
  onClose={() => { setModalEditarItemOpen(false); setItemEditando(null); }}
  maxWidth="sm"
  fullWidth
  PaperProps={{ 
    sx: { 
      bgcolor: '#0f172a', 
      border: '1px solid rgba(156, 39, 176, 0.5)', 
      borderRadius: 3,
      background: 'linear-gradient(145deg, #0f172a, #1a1a2e)',
      boxShadow: '0 0 40px rgba(156, 39, 176, 0.2)'
    } 
  }}
>
  <DialogTitle sx={{ 
    color: '#e9d5ff', 
    display: 'flex', 
    alignItems: 'center', 
    gap: 1.5,
    borderBottom: '1px solid rgba(156, 39, 176, 0.3)',
    bgcolor: 'rgba(156, 39, 176, 0.1)'
  }}>
    <EditIcon sx={{ color: '#9c27b0' }} />
    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Editar Item</Typography>
  </DialogTitle>
  
  <DialogContent sx={{ p: 3 }}>
    {itemEditando && (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
        
        {/* NOME E NOME ORIGINAL */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={isMestre ? 6 : 12}>
            <TextField
              label="Nome" fullWidth size="small"
              value={itemEditando.item.nome || ""}
              onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, nome: e.target.value } }))}
              InputProps={{ sx: { color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' } }}
              InputLabelProps={{ sx: { color: '#94a3b8' } }}
            />
          </Grid>
          {isMestre && (
            <Grid item xs={12} sm={6}>
              <TextField
                label="Nome Original" fullWidth size="small"
                value={itemEditando.item.nomeOriginal || ""}
                onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, nomeOriginal: e.target.value } }))}
                InputProps={{ sx: { color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' } }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
                helperText="Deixe vazio se não foi renomeado"
                FormHelperTextProps={{ sx: { color: '#64748b' } }}
              />
            </Grid>
          )}
        </Grid>

        {/* DESCRIÇÃO */}
        <TextField
          label="Descrição" fullWidth multiline minRows={3}
          value={itemEditando.item.descricao || ""}
          onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, descricao: e.target.value } }))}
          InputProps={{ sx: { color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' } }}
          InputLabelProps={{ sx: { color: '#94a3b8' } }}
        />

        {/* CONFIGURAÇÕES DO MESTRE (ÚNICA E EXCLUSIVA) */}
        {isMestre && (
          <Paper sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: 2, border: '1px dashed rgba(156, 39, 176, 0.4)' }}>
            <Typography variant="subtitle2" sx={{ color: '#9c27b0', fontWeight: 'bold', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              ⚙️ Configurações Especiais
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={itemEditando.item.isComida || false}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setItemEditando(prev => ({ ...prev, item: { 
                        ...prev.item, isComida: checked, isBebida: false, 
                        ...(checked ? { tipoDano: "Nenhum", consumivel: "Nenhum", insumivel: "Nenhum" } : {})
                      }}));
                    }}
                    size="small" sx={{ color: '#4caf50', '&.Mui-checked': { color: '#4caf50' } }}
                  />
                }
                label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.8rem', fontWeight: 'bold' }}>🍽️ É Comida?</Typography>}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={itemEditando.item.isBebida || false}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setItemEditando(prev => ({ ...prev, item: { 
                        ...prev.item, isBebida: checked, isComida: false, 
                        ...(checked ? { tipoDano: "Nenhum", consumivel: "Nenhum", insumivel: "Nenhum" } : {})
                      }}));
                    }}
                    size="small" sx={{ color: '#3b82f6', '&.Mui-checked': { color: '#3b82f6' } }}
                  />
                }
                label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.8rem', fontWeight: 'bold' }}>🥤 É Bebida?</Typography>}
              />
            </Box>

            {/* 🟢 USOS TOTAIS E SUMIR */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <TextField
                  label="Usos Totais (0 = Infinito)" type="number" fullWidth size="small"
                  value={itemEditando.item.usosTotais || 0}
                  onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, usosTotais: Math.max(0, Number(e.target.value) || 0) } }))}
                  InputProps={{ inputProps: { min: 0 }, sx: { color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' } }}
                  InputLabelProps={{ sx: { color: '#94a3b8' } }}
                />
              </Grid>
              <Grid item xs={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={itemEditando.item.sumirAoConsumir ?? true}
                      onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, sumirAoConsumir: e.target.checked } }))}
                      size="small" sx={{ color: '#ef4444', '&.Mui-checked': { color: '#ef4444' } }}
                    />
                  }
                  label={<Typography sx={{ color: '#cbd5e1', fontSize: '0.8rem', fontWeight: 'bold' }}>🗑️ Sumir ao Consumir</Typography>}
                />
              </Grid>
            </Grid>

            {/* CAMPOS DE COMIDA/BEBIDA */}
            {(itemEditando.item.isComida || itemEditando.item.isBebida) && (
              <Grid container spacing={2} sx={{ mb: 2, p: 1.5, bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 1 }}>
                <Grid item xs={6}>
                  <TextField
                    label={itemEditando.item.isComida ? 'Recupera Fome (%)' : 'Recupera Sede (%)'}
                    type="number" fullWidth size="small"
                    value={itemEditando.item.isComida ? (itemEditando.item.recuperacaoFome || 0) : (itemEditando.item.recuperacaoSede || 0)}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      setItemEditando(prev => ({ ...prev, item: { ...prev.item, [prev.item.isComida ? 'recuperacaoFome' : 'recuperacaoSede']: val } }));
                    }}
                    InputProps={{ inputProps: { min: 0, max: 100 }, sx: { color: itemEditando.item.isComida ? '#4caf50' : '#3b82f6', fontWeight: 700 } }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Validade (Dias)" type="number" fullWidth size="small"
                    value={itemEditando.item.validadeDias || 15}
                    onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, validadeDias: Math.max(1, Number(e.target.value) || 15) } }))}
                    InputProps={{ inputProps: { min: 1 }, sx: { color: '#fff' } }}
                  />
                </Grid>
              </Grid>
            )}

            {/* TRAVA DE CONSUMÍVEL E INSUMÍVEL */}
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small" disabled={itemEditando.item.isComida || itemEditando.item.isBebida}>
                  <InputLabel sx={{ color: '#94a3b8' }}>Consumível</InputLabel>
                  <Select
                    value={itemEditando.item.consumivel || "Nenhum"}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItemEditando(prev => ({ ...prev, item: { 
                        ...prev.item, 
                        consumivel: val,
                        insumivel: val !== "Nenhum" ? "Nenhum" : prev.item.insumivel // 🟢 TRAVA AQUI
                      }}));
                    }}
                    sx={{ color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' }}
                    MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff' } } }}
                  >
                    {TIPOS_CONSUMIVEL.map(tc => (
                      <MenuItem key={tc.valor} value={tc.valor}>{tc.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={6}>
                <TextField
                  label="% de Recuperação" type="number" fullWidth size="small"
                  disabled={itemEditando.item.isComida || itemEditando.item.isBebida || itemEditando.item.consumivel === "Nenhum"}
                  value={itemEditando.item.consumivelPercentual || 100}
                  onChange={(e) => setItemEditando(prev => ({ ...prev, item: { ...prev.item, consumivelPercentual: Math.max(1, Math.min(100, Number(e.target.value) || 100)) } }))}
                  InputProps={{ inputProps: { min: 1, max: 100 }, sx: { color: '#fff' } }}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth size="small" disabled={itemEditando.item.isComida || itemEditando.item.isBebida}>
                  <InputLabel sx={{ color: '#94a3b8' }}>Tipo de Insumível</InputLabel>
                  <Select
                    value={itemEditando.item.insumivel || "Nenhum"}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItemEditando(prev => ({ ...prev, item: { 
                        ...prev.item, 
                        insumivel: val,
                        consumivel: val !== "Nenhum" ? "Nenhum" : prev.item.consumivel // 🟢 TRAVA AQUI
                      }}));
                    }}
                    sx={{ color: '#fff', bgcolor: 'rgba(0,0,0,0.2)' }}
                    MenuProps={{ PaperProps: { sx: { bgcolor: '#0f172a', color: '#fff' } } }}
                  >
                    {TIPOS_INSUMIVEL.map(ti => (
                      <MenuItem key={ti.valor} value={ti.valor}>{ti.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>
        )}
      </Box>
    )}
  </DialogContent>
  <DialogActions sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
    <Button onClick={() => { setModalEditarItemOpen(false); setItemEditando(null); }} sx={{ color: '#94a3b8' }}>
      Cancelar
    </Button>
    <Button
      variant="contained"
      onClick={async () => {
        if (!itemEditando) return;
        const { categoria, index, item, secundarioId } = itemEditando;

        if (categoria.startsWith("sec_") && secundarioId) {
          const invAtual = inventariosSecundarios.find(inv => inv.id === secundarioId);
          if (!invAtual) return;
          const novosItens = invAtual.itens.map((it, k) => k === index ? { ...item } : it);
          const novosInventarios = inventariosSecundarios.map(inv =>
            inv.id === secundarioId ? { ...inv, itens: novosItens } : inv
          );
          setInventariosSecundarios(novosInventarios);
          await setDoc(doc(db, "fichas", fichaId), { inventariosSecundarios: novosInventarios }, { merge: true });
        } else {
          const novosItens = (ficha[categoria] || []).map((it, k) => k === index ? { ...item } : it);
          setFicha(prev => ({ ...prev, [categoria]: novosItens }));
          await setDoc(doc(db, "fichas", fichaId), { [categoria]: novosItens }, { merge: true });
        }

        setModalEditarItemOpen(false);
        setItemEditando(null);
      }}
      sx={{ bgcolor: '#9c27b0', color: '#fff', fontWeight: 'bold', px: 4, '&:hover': { bgcolor: '#7b1fa2' } }}
    >
      Salvar Alterações
    </Button>
  </DialogActions>
</Dialog>
      {/* 🟢 MODAL DE DESCANSO PREMIUM */}
      <Dialog
        open={modalDescansoOpen}
        onClose={() => {
          setModalDescansoOpen(false);
          setDescansoPreview(null);
          setDescansoSelecionado(null);
          setDescansoCheckboxes({ desconfortavel: false, desabrigado: false });
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0f172a",
            border: "2px solid #9c27b0",
            borderRadius: 3,
            background: "linear-gradient(145deg, #0f172a, #1a1a2e)",
            boxShadow: "0 0 40px rgba(156, 39, 176, 0.3)",
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#e9d5ff', 
          textAlign: 'center', 
          borderBottom: '1px solid rgba(156, 39, 176, 0.3)',
          background: 'linear-gradient(90deg, rgba(156,39,176,0.15), transparent)',
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1
        }}>
          <span style={{ fontSize: '1.5rem', animation: 'float 2s ease-in-out infinite' }}>🛌</span>
          <Typography variant="h6" sx={{ fontWeight: 'bold', letterSpacing: 1 }}>Descanso</Typography>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              { id: 'curto', label: 'Descanso Curto', tempo: '0-3 horas', pe: 5, pv: 1, cor: '#4caf50', icone: '☕' },
              { id: 'medio', label: 'Descanso Médio', tempo: '4-7 horas', pe: 12, pv: 5, cor: '#ff9800', icone: '⛺' },
              { id: 'longo', label: 'Descanso Longo', tempo: '8-12 horas', pe: 30, pv: 10, cor: '#f44336', icone: '🌙' },
            ].map((opcao) => (
              <Paper
                key={opcao.id}
                sx={{
                  p: 2,
                  bgcolor: descansoSelecionado === opcao.id ? `rgba(${opcao.cor === '#4caf50' ? '76,175,80' : opcao.cor === '#ff9800' ? '255,152,0' : '244,67,54'}, 0.15)` : 'rgba(0,0,0,0.3)',
                  border: descansoSelecionado === opcao.id ? `2px solid ${opcao.cor}` : '1px solid #334155',
                  borderRadius: 2,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': { borderColor: opcao.cor, bgcolor: 'rgba(255,255,255,0.05)', transform: 'translateX(4px)' },
                  ...(descansoSelecionado === opcao.id && {
                    boxShadow: `0 0 15px ${opcao.cor}44`
                  })
                }}
                onClick={() => {
                  setDescansoSelecionado(opcao.id);
                  const resultado = calcularDescanso(opcao.id);
                  setDescansoPreview(resultado);
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography sx={{ fontSize: '1.8rem', filter: descansoSelecionado === opcao.id ? 'drop-shadow(0 0 8px '+opcao.cor+')' : 'none' }}>
                      {opcao.icone}
                    </Typography>
                    <Box>
                      <Typography variant="subtitle1" sx={{ color: descansoSelecionado === opcao.id ? opcao.cor : '#fff', fontWeight: 'bold' }}>
                        {opcao.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#94a3b8', display: 'flex', gap: 1 }}>
                        <span>⏱️ {opcao.tempo}</span>
                        <span style={{ color: '#ff4d4f' }}>❤️ +{opcao.pv}</span>
                        <span style={{ color: '#facc15' }}>⚡ +{opcao.pe}</span>
                      </Typography>
                    </Box>
                  </Box>
                  {descansoSelecionado === opcao.id && (
                    <Typography sx={{ color: opcao.cor, fontSize: '1.5rem', animation: 'pulse 1.5s infinite' }}>✅</Typography>
                  )}
                </Box>
              </Paper>
            ))}
          </Box>

          <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(0,0,0,0.4)', borderRadius: 2, border: '1px dashed #334155' }}>
            <Typography variant="subtitle2" sx={{ color: '#94a3b8', mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <span>⚠️</span> Condições Adicionais
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={descansoCheckboxes.desconfortavel}
                  onChange={(e) => {
                    const novoValor = e.target.checked;
                    setDescansoCheckboxes(prev => ({ ...prev, desconfortavel: novoValor }));
                    if (descansoSelecionado) {
                      const resultado = calcularDescansoComCheckboxes(descansoSelecionado, { ...descansoCheckboxes, desconfortavel: novoValor });
                      setDescansoPreview(resultado);
                    }
                  }}
                  sx={{ color: '#facc15', '&.Mui-checked': { color: '#facc15' } }}
                />
              }
              label={<Typography variant="body2" sx={{ color: '#cbd5e1' }}>🛏️ Descanso Desconfortável <span style={{color: '#ef4444'}}>(-2%)</span></Typography>}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={descansoCheckboxes.desabrigado}
                  onChange={(e) => {
                    const novoValor = e.target.checked;
                    setDescansoCheckboxes(prev => ({ ...prev, desabrigado: novoValor }));
                    if (descansoSelecionado) {
                      const resultado = calcularDescansoComCheckboxes(descansoSelecionado, { ...descansoCheckboxes, desabrigado: novoValor });
                      setDescansoPreview(resultado);
                    }
                  }}
                  sx={{ color: '#facc15', '&.Mui-checked': { color: '#facc15' } }}
                />
              }
              label={<Typography variant="body2" sx={{ color: '#cbd5e1' }}>🏚️ Descanso Desabrigado <span style={{color: '#ef4444'}}>(-2%)</span></Typography>}
            />
          </Box>

          {descansoPreview && (
            <Box sx={{ 
              mt: 3, p: 2, 
              bgcolor: 'rgba(156, 39, 176, 0.1)', 
              borderRadius: 2, 
              border: '1px solid #9c27b0',
              boxShadow: 'inset 0 0 15px rgba(156, 39, 176, 0.1)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{ position: 'absolute', top: -10, right: -10, fontSize: '4rem', opacity: 0.05 }}>🛌</Box>
              <Typography variant="subtitle1" sx={{ color: '#e9d5ff', fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                📊 Resumo do Descanso
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box sx={{ bgcolor: 'rgba(0,0,0,0.4)', p: 1, borderRadius: 1, textAlign: 'center', border: '1px solid rgba(255,77,79,0.3)' }}>
                    <Typography variant="caption" sx={{ color: '#94a3b8' }}>Vida (PV)</Typography>
                    <Typography variant="h6" sx={{ color: '#ff4d4f', fontWeight: 'bold' }}>+{descansoPreview.pvRecuperado}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ bgcolor: 'rgba(0,0,0,0.4)', p: 1, borderRadius: 1, textAlign: 'center', border: '1px solid rgba(250,204,21,0.3)' }}>
                    <Typography variant="caption" sx={{ color: '#94a3b8' }}>Energia (PE)</Typography>
                    <Typography variant="h6" sx={{ color: '#facc15', fontWeight: 'bold' }}>+{descansoPreview.peRecuperado}</Typography>
                  </Box>
                </Grid>
              </Grid>
              {descansoPreview.multiplicador < 100 && (
                <Typography variant="caption" sx={{ color: '#ff9800', display: 'flex', alignItems: 'center', gap: 0.5, mt: 1.5 }}>
                  <span>⚠️</span> Multiplicador: {descansoPreview.multiplicador}% ({descansoPreview.penalidades.join(', ')})
                </Typography>
              )}
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 1.5, textAlign: 'center', fontStyle: 'italic' }}>
                ⚠️ O jogador não deve alterar seu P.V e P.E sozinho!
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, borderTop: '1px solid #334155', bgcolor: 'rgba(0,0,0,0.2)' }}>
          <Button
            onClick={() => {
              setModalDescansoOpen(false);
              setDescansoPreview(null);
              setDescansoSelecionado(null);
              setDescansoCheckboxes({ desconfortavel: false, desabrigado: false });
            }}
            sx={{ color: '#94a3b8', '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={!descansoPreview}
            onClick={aplicarDescanso}
            sx={{
              background: descansoPreview ? 'linear-gradient(135deg, #6d28d9, #9c27b0)' : '#334155',
              color: '#fff',
              fontWeight: 'bold',
              px: 3,
              boxShadow: descansoPreview ? '0 0 15px rgba(156, 39, 176, 0.4)' : 'none',
              transition: 'all 0.3s',
              '&:hover': {
                background: 'linear-gradient(135deg, #4c1d95, #7e22ce)',
                boxShadow: '0 0 25px rgba(156, 39, 176, 0.6)'
              },
              '&.Mui-disabled': { bgcolor: '#334155', color: '#64748b' },
            }}
          >
            ✅ Aplicar Descanso
          </Button>
        </DialogActions>
      </Dialog>

      {/* 🟢 NOTIFICAÇÕES DE FOME/SEDE - CANTO INFERIOR DIREITO */}
      {(notifFome.visible || notifSede.visible) && (
        <Box sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          maxWidth: 380,
        }}>
          {notifFome.visible && (
            <Paper elevation={8} sx={{
              p: 2,
              bgcolor: '#1a1a2e',
              border: '2px solid #ff9800',
              borderRadius: 2,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #2a1f0f 100%)',
              boxShadow: '0 0 25px rgba(255,152,0,0.6)',
              position: 'relative',
            }}>
              <IconButton
                onClick={fecharNotifFome}
                size="small"
                sx={{
                  position: 'absolute', top: 4, right: 4,
                  color: '#94a3b8',
                  '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pr: 3 }}>
                <Typography sx={{ fontSize: '2rem', animation: 'pulse 1.5s ease-in-out infinite' }}>
                  🍖
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ color: '#ff9800', fontWeight: 'bold', fontSize: '0.95rem' }}>
                    FOME CRÍTICA!
                  </Typography>
                  <Typography sx={{ color: '#cbd5e1', fontSize: '0.8rem' }}>
                    Fome atual: {ficha.fome ?? 100}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={ficha.fome ?? 100}
                    sx={{
                      mt: 0.5, height: 6, borderRadius: 3,
                      bgcolor: '#ff980022',
                      '& .MuiLinearProgress-bar': { bgcolor: '#ff9800' },
                    }}
                  />
                </Box>
              </Box>
              {isMestre && (
                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  onClick={recuperarFomeCompleta}
                  sx={{
                    mt: 1.5, bgcolor: '#ff9800', color: '#000', fontWeight: 'bold',
                    '&:hover': { bgcolor: '#f57c00' },
                  }}
                >
                  🍽️ Recuperar 100%
                </Button>
              )}
            </Paper>
          )}

          {notifSede.visible && (
            <Paper elevation={8} sx={{
              p: 2,
              bgcolor: '#1a1a2e',
              border: '2px solid #3b82f6',
              borderRadius: 2,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #0f1f3f 100%)',
              boxShadow: '0 0 25px rgba(59,130,246,0.6)',
              position: 'relative',
            }}>
              <IconButton
                onClick={fecharNotifSede}
                size="small"
                sx={{
                  position: 'absolute', top: 4, right: 4,
                  color: '#94a3b8',
                  '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pr: 3 }}>
                <Typography sx={{ fontSize: '2rem', animation: 'pulse 1.5s ease-in-out infinite' }}>
                  💧
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ color: '#3b82f6', fontWeight: 'bold', fontSize: '0.95rem' }}>
                    SEDE CRÍTICA!
                  </Typography>
                  <Typography sx={{ color: '#cbd5e1', fontSize: '0.8rem' }}>
                    Sede atual: {ficha.sede ?? 100}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={ficha.sede ?? 100}
                    sx={{
                      mt: 0.5, height: 6, borderRadius: 3,
                      bgcolor: '#3b82f622',
                      '& .MuiLinearProgress-bar': { bgcolor: '#3b82f6' },
                    }}
                  />
                </Box>
              </Box>
              {isMestre && (
                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  onClick={recuperarSedeCompleta}
                  sx={{
                    mt: 1.5, bgcolor: '#3b82f6', color: '#fff', fontWeight: 'bold',
                    '&:hover': { bgcolor: '#2563eb' },
                  }}
                >
                  🥤 Recuperar 100%
                </Button>
              )}
            </Paper>
          )}
        </Box>
      )}
    </Paper>
    );
  }
  // ================= LIGHTBOX IMAGE =================
  function LightboxImage({ src, zoom, setZoom }) {
    const [position, setPosition] = React.useState({ x: 0, y: 0 });
    const [dragging, setDragging] = React.useState(false);
    const [start, setStart] = React.useState({ x: 0, y: 0 });
    const [initialDistance, setInitialDistance] = React.useState(null);

    const handleMouseDown = (e) => {
      e.preventDefault();
      setDragging(true);
      setStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e) => {
      if (!dragging) return;
      setPosition({ x: e.clientX - start.x, y: e.clientY - start.y });
    };

    const handleMouseUp = () => setDragging(false);

    const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.min(Math.max(z + delta, 0.5), 5));
  };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        setDragging(true);
        setStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        setInitialDistance(dist);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 1 && dragging) {
        const touch = e.touches[0];
        setPosition({ x: touch.clientX - start.x, y: touch.clientY - start.y });
      } else if (e.touches.length === 2 && initialDistance) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = dist / initialDistance;
        setZoom((z) => Math.min(Math.max(z * delta, 0.5), 5));
        setInitialDistance(dist);
      }
    };

    const handleTouchEnd = () => {
      setDragging(false);
      setInitialDistance(null);
    };

    React.useEffect(() => {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }, [dragging, start]);

    return (
      <img
        src={src}
        alt="ampliada"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
          onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
          transition: dragging ? "none" : "transform 0.2s ease",
          maxWidth: "90%",
          maxHeight: "90%",
          borderRadius: 10,
          cursor: dragging ? "grabbing" : "grab",
          userSelect: "none",
          touchAction: "none",
        }}
      />
    );
  }