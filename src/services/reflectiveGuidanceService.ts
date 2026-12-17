import type { Challenge } from "../tipos";
import { researchPlan } from "./researchTopics";

interface ReflectiveGuidanceInput {
  challenge: Challenge;
  points: number;
  evaluationSucceeded: boolean;
}

const REFLECTIONS: Record<string, string> = {
  "reutilização do conhecimento":
    "Como as experiências anteriores poderiam contribuir para compreender o problema apresentado?",

  "retenção do conhecimento":
    "Quais consequências a perda de conhecimentos relevantes poderia provocar na organização?",

  "compartilhamento do conhecimento":
    "Como as relações entre pessoas e equipes influenciam a circulação do conhecimento?",

  "aprendizagem organizacional":
    "De que maneira a aprendizagem individual poderia contribuir para o desenvolvimento coletivo?",

  "memória organizacional":
    "Qual é a relação entre as experiências acumuladas e a capacidade da organização de aprender com sua própria trajetória?",

  "integração do conhecimento":
    "Como a interdependência entre setores, processos e conhecimentos influencia o problema apresentado?",

  "governança do conhecimento":
    "Como as responsabilidades e decisões organizacionais influenciam os processos de conhecimento?",

  "maturidade do conhecimento":
    "Quais evidências permitiriam compreender a evolução das práticas organizacionais?",

  "inovação organizacional":
    "Quais condições organizacionais poderiam favorecer a transformação do conhecimento em novas possibilidades?",

  "tomada de decisão":
    "Quais conhecimentos e evidências deveriam ser considerados antes de tomar uma decisão?",

  "acesso à informação":
    "Como a disponibilidade e a qualidade das informações influenciam a compreensão do problema?"
};

export function generateReflectiveGuidance(
  input: ReflectiveGuidanceInput
): string | null {
  try {
    const { challenge, points, evaluationSucceeded } = input;

    if (evaluationSucceeded !== true) return null;
    if (points !== 0 && points !== 5) return null;

    if (!challenge?.title?.trim()) return null;
    if (!challenge?.description?.trim()) return null;

    const plan = researchPlan(
      challenge.requiredArea,
      `${challenge.title} ${challenge.description}`
    );

    const questions = plan.topics
      .map(topic => REFLECTIONS[topic.pt])
      .filter((question): question is string => Boolean(question));

    const selected = [...new Set(questions)].slice(0, 2);

    if (!selected.length) return null;

    const introduction = points === 0
      ? "Reflita sobre o problema apresentado e considere os seguintes questionamentos:"
      : "Reflita sobre como ampliar a compreensão do problema apresentado:";

    return `${introduction}\n\n${selected.join("\n\n")}`;
  } catch {
    return null;
  }
}
