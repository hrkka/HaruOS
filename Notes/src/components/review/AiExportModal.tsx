import React, { useState } from 'react';
import type { FullReviewReport } from '../../types/review';
import {
  X,
  Copy,
  Check,
  Download,
  FileText,
  Sparkles,
  Bot,
  ExternalLink,
  Code,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface AiExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: FullReviewReport;
}

export const AiExportModal: React.FC<AiExportModalProps> = ({
  isOpen,
  onClose,
  report,
}) => {
  const { tr } = useI18n();
  const [copiedType, setCopiedType] = useState<'text' | 'markdown' | null>(null);

  if (!isOpen) return null;

  const textContent = report.aiReportText || '';

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(textContent);
      setCopiedType('text');
      setTimeout(() => setCopiedType(null), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const markdownContent = '```markdown\n' + textContent + '\n```';
      await navigator.clipboard.writeText(markdownContent);
      setCopiedType('markdown');
      setTimeout(() => setCopiedType(null), 2000);
    } catch (err) {
      console.error('Failed to copy markdown', err);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HaruOs-Weekly-Report-${report.period.startDate}-to-${report.period.endDate}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HaruOs-Review-Data-${report.period.startDate}-to-${report.period.endDate}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-white text-black rounded-[32px] shadow-2xl border border-neutral-300 p-6 sm:p-8 flex flex-col max-h-[90vh] space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-300/80 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#f4f4f6] border border-neutral-300 flex items-center justify-center text-[#b85d2b] font-bold shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-lg sm:text-xl text-black">
                {tr('Self-Contained AI Report')}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 font-mono">
                {tr('Ready to paste into external AI assistants (Claude, ChatGPT, Gemini). No prior context required.')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Philosophy Notice */}
        <div className="p-4 rounded-2xl bg-[#f4f4f6] border border-neutral-300 flex items-start space-x-3 text-xs sm:text-sm text-neutral-800">
          <Sparkles className="w-4 h-4 text-[#b85d2b] shrink-0 mt-0.5" />
          <p>
            <strong className="text-black font-bold">
              {tr('External AI Prompt Architecture:')}
            </strong>{' '}
            {tr('This report provides structured telemetry, separating observations from interpretations. It instructs the AI to preserve system stability and suggest changing at most ')}
            <strong>{tr('one single variable')}</strong>.
          </p>
        </div>

        {/* Content Box */}
        <div className="flex-1 overflow-y-auto rounded-2xl bg-[#f4f4f6] text-black p-5 font-mono text-xs sm:text-sm border border-neutral-300 leading-relaxed select-text shadow-inner">
          <pre className="whitespace-pre-wrap">{textContent}</pre>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-neutral-300/80">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={handleDownloadTxt}
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300 text-black hover:bg-neutral-100 text-xs font-mono font-bold flex items-center justify-center space-x-1.5 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr('Download .txt')}</span>
            </button>
            <button
              onClick={handleDownloadJson}
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300 text-black hover:bg-neutral-100 text-xs font-mono font-bold flex items-center justify-center space-x-1.5 transition-colors shadow-2xs"
            >
              <Code className="w-3.5 h-3.5" />
              <span>{tr('JSON Export')}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleCopyMarkdown}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-black hover:bg-neutral-100 text-xs sm:text-sm font-mono font-bold flex items-center justify-center space-x-2 transition-all shadow-2xs"
            >
              {copiedType === 'markdown' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">{tr('Copied Markdown!')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-neutral-500" />
                  <span>{tr('Copy as Markdown')}</span>
                </>
              )}
            </button>

            <button
              onClick={handleCopyText}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#b85d2b] hover:bg-[#a24f22] text-white text-xs sm:text-sm font-black flex items-center justify-center space-x-2 shadow-md transition-all active:scale-95"
            >
              {copiedType === 'text' ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>{tr('Copied to Clipboard!')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{tr('Copy Report')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
