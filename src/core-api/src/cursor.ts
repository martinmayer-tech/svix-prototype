// Opaque list cursors: base64url of "v1:{position}".
export function encodeCursor(position: number): string {
  return Buffer.from(`v1:${position}`).toString("base64url");
}

export function decodeCursor(cursor: string): number | null {
  const m = /^v1:(\d+)$/.exec(Buffer.from(cursor, "base64url").toString("utf8"));
  return m ? Number(m[1]) : null;
}
