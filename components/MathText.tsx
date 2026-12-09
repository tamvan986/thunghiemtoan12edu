'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

export default function MathText({ text, className = '' }: MathTextProps) {
  const renderedHtml = useMemo(() => {
    if (!text) return '';

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

    return tokens
      .map((token) => {
        if (token.startsWith('$$') && token.endsWith('$$')) {
          const expr = token.slice(2, -2).trim();
          try {
            return katex.renderToString(expr, {
              displayMode: true,
              throwOnError: false,
            });
          } catch {
            return escapeHtml(token);
          }
        }
        if (token.startsWith('$') && token.endsWith('$')) {
          const expr = token.slice(1, -1).trim();
          try {
            return katex.renderToString(expr, {
              displayMode: false,
              throwOnError: false,
            });
          } catch {
            return escapeHtml(token);
          }
        }
        return escapeHtml(token).replace(/\n/g, '<br />');
      })
      .join('');
  }, [text]);

  return (
    <span
      className={`math-content leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}
