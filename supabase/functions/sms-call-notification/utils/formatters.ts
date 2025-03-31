
// Format call duration from seconds to a human-readable string
export function formatDuration(seconds: number): string {
  if (!seconds || typeof seconds !== 'number') {
    return '0s';
  }
  
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  
  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }
  
  return `${minutes}m ${remainingSeconds}s`;
}
