import React, { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { CANONICAL_SITE_ORIGIN } from '../utils/seo';
import { trackEvent } from '../utils/analytics';

interface ShareBarProps {
  title: string;
  canonicalPath: string;
  contentType?: string;
}

export const ShareBar: React.FC<ShareBarProps> = ({
  title,
  canonicalPath,
  contentType = 'troubleshooting_runbook',
}) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${CANONICAL_SITE_ORIGIN}${
    canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`
  }`;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      trackEvent('share_article', { method: 'copy_link', content_type: contentType });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url: shareUrl });
        trackEvent('share_article', { method: 'native_share', content_type: contentType });
      } catch {
        // User cancelled share sheet
      }
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(`${title} — IT SUPPORT Guide`);

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      aria-label="Share this guide"
      className="flex flex-wrap items-center gap-2 text-xs"
    >
      <span className="font-medium text-slate-600 dark:text-slate-400 mr-1">
        Share guide:
      </span>

      <button
        type="button"
        onClick={handleCopyLink}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap ${
          copied
            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : 'border-slate-300 bg-white text-slate-700 hover:border-sky-600 hover:text-sky-700 dark:border-[#242e4e] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#27d3f0] dark:hover:text-[#27d3f0]'
        }`}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
        <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
      </button>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent('share_article', { method: 'x_twitter', content_type: contentType })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-slate-500 hover:text-slate-900 dark:border-[#242e4e] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-slate-400 dark:hover:text-white transition-colors whitespace-nowrap"
      >
        <span>Share on X</span>
      </a>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent('share_article', { method: 'linkedin', content_type: contentType })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 dark:border-[#242e4e] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#27d3f0] dark:hover:text-[#27d3f0] transition-colors whitespace-nowrap"
      >
        <span>LinkedIn</span>
      </a>

      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent('share_article', { method: 'whatsapp', content_type: contentType })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-700 dark:border-[#242e4e] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-300 transition-colors whitespace-nowrap"
      >
        <span>WhatsApp</span>
      </a>

      {supportsNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-indigo-500 dark:border-[#242e4e] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>More</span>
        </button>
      )}
    </div>
  );
};
