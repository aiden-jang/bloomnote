import { useCallback, useEffect, useRef, useState } from 'react'
import type { FlowerSpec } from '../garden'
import { saveGardenImage } from './gardenImage'
import { trackCardDownloaded, trackShareLinkCopied, trackShareLinkShared } from './analytics'

export interface ShareActions {
  copied: boolean
  shareStatus: 'sharing' | 'shared' | null
  imageStatus: 'saving' | 'shared' | 'downloaded' | null
  canShare: boolean
  shareError: string | null
  handleCopy: () => Promise<void>
  handleShare: () => Promise<void>
  handleSaveImage: () => Promise<void>
}

const FLASH_MS = 2500

export function useShareActions(
  shareUrl: string | null,
  recipient: string,
  from: string,
  flowers: FlowerSpec[],
  occasion: string,
  caption?: string,
): ShareActions {
  const [copied, setCopied] = useState(false)
  const [shareStatus, setShareStatus] = useState<'sharing' | 'shared' | null>(null)
  const [imageStatus, setImageStatus] = useState<'saving' | 'shared' | 'downloaded' | null>(null)
  const [shareError, setShareError] = useState<string | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clipboardText = caption && shareUrl ? caption + '\n' + shareUrl : shareUrl
  const currentContent = useRef(clipboardText)
  const savingImageRef = useRef(false)
  const imageRevision = useRef(0)
  useEffect(() => {
    currentContent.current = clipboardText
    savingImageRef.current = false
    imageRevision.current += 1
    setCopied(false)
    setShareStatus(null)
    setImageStatus(null)
    setShareError(null)
    return () => {
      currentContent.current = null
      imageRevision.current += 1
      timers.current.forEach(clearTimeout)
      timers.current = []
    }
  }, [clipboardText])

  // Detected in an effect, not at render: `typeof navigator` can throw under some SSR pre-renders,
  // and a share button that does nothing is worse than no button.
  const [canShare, setCanShare] = useState(false)
  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  const handleCopy = useCallback(async () => {
    if (!clipboardText) return
    setShareError(null)
    try {
      await navigator.clipboard.writeText(clipboardText)
      if (currentContent.current !== clipboardText) return
      setCopied(true)
      timers.current.push(setTimeout(() => setCopied(false), FLASH_MS))
      trackShareLinkCopied()
    } catch {
      if (currentContent.current === clipboardText)
        setShareError('Couldn’t copy the link. Select the garden link to copy it yourself, or try again.')
    }
  }, [clipboardText])

  const handleShare = useCallback(async () => {
    if (!shareUrl) return
    setShareError(null)
    setShareStatus('sharing')
    const data: ShareData = {
      title: 'bloomnote',
      text: caption ?? (recipient.trim() ? `A garden for ${recipient.trim()}` : 'A garden for you'),
      url: shareUrl,
    }
    try {
      await navigator.share(data)
      if (currentContent.current !== clipboardText) return
      setShareStatus('shared')
      timers.current.push(setTimeout(() => setShareStatus(null), FLASH_MS))
      trackShareLinkShared()
    } catch (err) {
      if (currentContent.current !== clipboardText) return
      setShareStatus(null)
      // Closing the sheet is a decision, not a failure. Anything else still leaves Copy.
      if (err instanceof Error && err.name === 'AbortError') return
      setShareError('Couldn’t open sharing. Copy the link instead.')
    }
  }, [shareUrl, recipient, caption, clipboardText])

  const handleSaveImage = useCallback(async () => {
    if (!shareUrl || !flowers.length || savingImageRef.current) return
    const revision = imageRevision.current
    const isCurrent = () => imageRevision.current === revision && currentContent.current === clipboardText
    savingImageRef.current = true
    setShareError(null)
    setImageStatus('saving')
    try {
      const result = await saveGardenImage({ flowers, from: from.trim(), to: recipient.trim(), occasion })
      if (!isCurrent()) return
      if (result === 'dismissed') {
        setImageStatus(null)
        return
      }
      setImageStatus(result)
      if (result === 'downloaded') trackCardDownloaded('composer', 'square')
      timers.current.push(setTimeout(() => setImageStatus(null), FLASH_MS))
    } catch {
      if (!isCurrent()) return
      setImageStatus(null)
      setShareError('Couldn’t save the image. Try again, or use the garden link.')
    } finally {
      if (isCurrent()) savingImageRef.current = false
    }
  }, [flowers, from, recipient, shareUrl, occasion, clipboardText])

  return { copied, shareStatus, imageStatus, canShare, shareError, handleCopy, handleShare, handleSaveImage }
}
