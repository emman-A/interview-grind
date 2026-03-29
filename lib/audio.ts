import { AudioTrack } from "@/lib/types";

export function getAudioPlaylistSummary(tracks: AudioTrack[]) {
  const totalSeconds = tracks.reduce((sum, track) => {
    const seconds = Number.parseInt(track.durationLabel.replace("s", ""), 10);
    return sum + (Number.isNaN(seconds) ? 0 : seconds);
  }, 0);

  return {
    tracks: tracks.length,
    durationMinutes: Math.ceil(totalSeconds / 60)
  };
}
