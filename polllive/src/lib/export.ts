import type { Question, Response, Participant, RoomSnapshotExport } from "../types";

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportSnapshotJSON(snapshot: RoomSnapshotExport) {
  downloadBlob(
    JSON.stringify(snapshot, null, 2),
    `polllive-${snapshot.room.code}-${snapshot.exportedAt}.json`,
    "application/json"
  );
}

export function exportResultsCSV(
  roomCode: string,
  questions: Question[],
  responses: Response[],
  participants: Participant[]
) {
  const participantById = new Map(participants.map((p) => [p.id, p]));
  const rows: string[] = [
    ["Question", "Type", "Participant", "Answer", "Correct", "Time Taken (ms)", "Submitted At"].join(","),
  ];

  for (const q of questions) {
    const qResponses = responses.filter((r) => r.questionId === q.id);
    for (const r of qResponses) {
      const participant = participantById.get(r.participantId);
      const answerLabel =
        q.type === "open"
          ? r.text ?? ""
          : q.options.find((o) => o.id === r.optionId)?.text ?? "";
      rows.push(
        [
          csvEscape(q.prompt),
          csvEscape(q.type),
          csvEscape(participant?.name ?? "Unknown"),
          csvEscape(answerLabel),
          csvEscape(q.type === "quiz" ? (r.correct ? "Yes" : "No") : ""),
          csvEscape(r.timeTakenMs ?? ""),
          csvEscape(new Date(r.submittedAt).toISOString()),
        ].join(",")
      );
    }
  }

  downloadBlob(rows.join("\n"), `polllive-${roomCode}-results.csv`, "text/csv");
}

export function exportLeaderboardCSV(roomCode: string, participants: Participant[]) {
  const rows = [
    ["Rank", "Name", "Score", "Joined At"].join(","),
    ...[...participants]
      .sort((a, b) => b.score - a.score)
      .map((p, i) => [i + 1, csvEscape(p.name), p.score, csvEscape(new Date(p.joinedAt).toISOString())].join(",")),
  ];
  downloadBlob(rows.join("\n"), `polllive-${roomCode}-leaderboard.csv`, "text/csv");
}
