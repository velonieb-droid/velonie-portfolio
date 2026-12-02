import type { ToolTracker } from '../../analytics'
import { copyText, downloadText } from './logic/core.ts'

/*
 * Copy / download handlers shared by the group-B tool pages. They mirror the
 * live tools' core.js wireOutputActions(): same messages, same analytics calls.
 */

type SetStatus = (text: string, kind?: 'ok' | 'bad') => void

export async function copyOutput(text: string, setStatus: SetStatus, tracker: ToolTracker) {
  if (!text) return
  const ok = await copyText(text)
  setStatus(ok ? 'Copied to clipboard.' : 'Copy failed. Select the text and copy it manually.', ok ? 'ok' : 'bad')
  if (ok) tracker.copy()
}

export function downloadOutput(text: string, filename: string, mime: string, setStatus: SetStatus, tracker: ToolTracker) {
  if (!text) return
  try {
    downloadText(filename, text, mime)
    setStatus('Download started.', 'ok')
    tracker.download()
  } catch {
    setStatus('Download failed in this browser. Use Copy instead.', 'bad')
  }
}
