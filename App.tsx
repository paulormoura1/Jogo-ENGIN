import React, { useEffect, useRef, useState } from "react";
import { AREA_ICONS, RESEARCH_DESCRIPTIONS } from "./constants";
import { generateChallenge } from "./geminiService";
import { ActionRecord, Challenge, GamePhase, GameState, ResearchArea } from "./src/tipos";
import { getSourcesByArea } from "./src/services/sourcesService";
import { scientificSearch, SearchResult } from "./src/services/scientificSearchService";
import { ReferenceList, DisplayReference } from "./src/components/ReferenceList";
import { readStoredArray, writeStored } from "./src/services/browserStorage";
import { addRoundToRanking, RankingEntry } from "./src/services/ranking";
import { createRankingSession } from "./src/services/nexusRankingService";

interface ExtendedActionRecord extends ActionRecord {
  references?: string[];
  sourceType?: string;
  timestamp: string;
  pointsEarned: number;
  usedSources: DisplayReference[];
  recommendedSources: DisplayReference[];
  referenceNotice?: string;
}

const evaluateProposalWithSources = (
  proposal: string,
  area: ResearchArea,
  challengeDescription: string
) => {
  const sources = getSourcesByArea(area);
  const text = (proposal || "").toLowerCase();

 const normalizeConcept = (value: string) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  
const challengeNormalized = normalizeConcept(challengeDescription);

  const isKnowledgeManagement =
  area === ResearchArea.KNOWLEDGE_MGMT;

  const isIntegrationEngineering =
  area === ResearchArea.INTEGRATION_ENG;

  const isUCR =
  area === ResearchArea.UCR;
  
const stopWords = new Set([
  "a", "o", "as", "os", "de", "da", "do", "das", "dos",
  "em", "e", "para", "por", "com", "um", "uma"
]);

const conceptRoots = (value: string) =>
  normalizeConcept(value)
    .split(" ")
    .filter((word) => word.length >= 4 && !stopWords.has(word))
    .map((word) => word.slice(0, 5));
const conceptualEquivalences: Record<string, string[]> = {
  "maturidade em gc": [
    "nivel de maturidade",
    "estagio de maturidade",
    "acompanhar a evolucao",
    "melhorar a gestao",
    "saber o que precisa melhorar",
  ],

  "processos de conhecimento": [
    "processos de gc",
    "praticas de gestao do conhecimento",
    "organizar o conhecimento",
    "organizar as informacoes",
    "melhorar as praticas",
  ],

  "mecanismos de governanca": [
    "mecanismos de decisao",
    "regras de governanca",
    "criterios de decisao",
    "criar regras",
    "estabelecer criterios",
    "definir como decidir",
  ],

  "estruturas de governanca": [
    "estrutura de decisao",
    "definicao de papeis",
    "definicao de responsaveis",
    "definir responsaveis",
    "dividir responsabilidades",
    "criar um grupo responsavel",
  ],

  "avaliacao e monitoramento": [
    "avaliacao de resultados",
