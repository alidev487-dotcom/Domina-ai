"use client";

import React from "react";

function parseInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i} className="italic">{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={i} className="bg-gray-100 text-blue-700 px-1.5 py-0.5 rounded text-sm font-mono">{part.slice(1, -1)}</code>;
    return part;
  });
}

export function StrategyRenderer({ content }: { content: string }) {
  if (!content?.trim()) {
    return <p className="text-gray-400 italic">Content not available.</p>;
  }

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];
  let numberedBuffer: string[] = [];
  let key = 0;

  function flushBullets() {
    if (!bulletBuffer.length) return;
    elements.push(
      <ul key={key++} className="my-3 space-y-2">
        {bulletBuffer.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-gray-700 leading-relaxed">
            <span className="text-blue-500 mt-1 flex-shrink-0">—</span>
            <span>{parseInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  }

  function flushNumbered() {
    if (!numberedBuffer.length) return;
    elements.push(
      <ol key={key++} className="my-3 space-y-2 list-none">
        {numberedBuffer.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-gray-700 leading-relaxed">
            <span className="text-blue-600 font-bold flex-shrink-0 w-5">{i + 1}.</span>
            <span>{parseInline(item)}</span>
          </li>
        ))}
      </ol>
    );
    numberedBuffer = [];
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // H1
    if (/^#\s/.test(trimmed)) {
      flushBullets(); flushNumbered();
      elements.push(<h1 key={key++} className="text-xl font-bold text-gray-900 mt-8 mb-3 border-b border-gray-200 pb-2">{trimmed.replace(/^#+\s/, "")}</h1>);
    }
    // H2
    else if (/^##\s/.test(trimmed)) {
      flushBullets(); flushNumbered();
      elements.push(<h2 key={key++} className="text-lg font-bold text-gray-900 mt-6 mb-2">{trimmed.replace(/^#+\s/, "")}</h2>);
    }
    // H3
    else if (/^###\s/.test(trimmed)) {
      flushBullets(); flushNumbered();
      elements.push(<h3 key={key++} className="text-base font-semibold text-gray-800 mt-5 mb-1.5">{trimmed.replace(/^#+\s/, "")}</h3>);
    }
    // Horizontal rule
    else if (/^---+$/.test(trimmed)) {
      flushBullets(); flushNumbered();
      elements.push(<hr key={key++} className="my-5 border-gray-200" />);
    }
    // Bullet points
    else if (/^[-•*]\s/.test(trimmed)) {
      flushNumbered();
      bulletBuffer.push(trimmed.replace(/^[-•*]\s+/, ""));
    }
    // Numbered list
    else if (/^\d+\.\s/.test(trimmed)) {
      flushBullets();
      numberedBuffer.push(trimmed.replace(/^\d+\.\s+/, ""));
    }
    // Empty line
    else if (trimmed === "") {
      flushBullets(); flushNumbered();
    }
    // Regular paragraph
    else {
      flushBullets(); flushNumbered();
      elements.push(
        <p key={key++} className="text-gray-700 leading-relaxed my-2">
          {parseInline(trimmed)}
        </p>
      );
    }
  }

  flushBullets();
  flushNumbered();

  return <div className="strategy-content">{elements}</div>;
}
