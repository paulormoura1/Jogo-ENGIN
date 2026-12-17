import type { ResearchArea } from "../tipos";

const ENDPOINT =
  "https://geexqfpymsgeghefilgy.supabase.co/functions/v1/nexus-ranking";

const ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdlZXhxZnB5bXNnZWdoZWZpbGd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3NDc0MjcsImV4cCI6MjExMjMyMzQyN30.oTBUNxK-1HkPhy8mtS1QbECm4y7_UOve7c47Sx_qPC8";

async function requestRanking(
  payload: Record<string, unknown>
): Promise<Record<string, unknown>> {
    throw new Error("Ranking desativado no ambiente experimental.");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ANON_KEY}`,
      apikey: ANON_KEY,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok || data?.status !== "ok") {
    throw new Error(
      data?.error || "Falha na comunicação com o ranking."
    );
  }

  return data;
}

export function createRankingSession(
  playerNames: string[]
) {
  return requestRanking({
    mode: "create_session",
    player_names: playerNames,
  });
}

export function startRankingRound(
  sessionToken: string,
  area: ResearchArea
) {
  return requestRanking({
    mode: "start_round",
    session_token: sessionToken,
    area,
  });
}

export function finalizeRankingRound(
  sessionToken: string,
  roundId: string,
  proposal: string
) {
  return requestRanking({
    mode: "finalize_round",
    session_token: sessionToken,
    round_id: roundId,
    proposal,
  });
}
export function startSelectedRankingRound(
    sessionToken: string,
    area: ResearchArea,
    title: string,
    description: string
) {
    return requestRanking({
        mode: "start_selected_round",
        session_token: sessionToken,
        area,
        title,
        description,
    });
}
