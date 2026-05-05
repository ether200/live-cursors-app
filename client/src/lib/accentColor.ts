export function accentColorForParticipantId(id: string): string {
    let h = 0
    for (let i = 0; i < id.length; i++) {
      h = Math.imul(31, h) + id.charCodeAt(i)
    }
    const hue = ((h % 360) + 360) % 360
    return `hsl(${hue} 72% 46%)`
  }