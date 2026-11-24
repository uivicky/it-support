import React from 'react';
import { Link } from 'react-router-dom';
import { INLINE_AUTO_LINK_RULES } from '../utils/articleEnhancements';

interface AutoLinkedTextProps {
  text: string;
  maxLinks?: number;
}

/**
 * Safely renders plain text while automatically converting recognized IT concepts
 * (DNS, DHCP, Active Directory, Group Policy, DISM, BitLocker, subnet, Azure, etc.)
 * into contextual internal links without dangerouslySetInnerHTML.
 */
export const AutoLinkedText: React.FC<AutoLinkedTextProps> = ({
  text,
  maxLinks = 2,
}) => {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let linkCount = 0;
  const usedTerms = new Set<string>();
  let keyCounter = 0;

  while (remaining.length > 0 && linkCount < maxLinks) {
    let earliestMatch: {
      index: number;
      length: number;
      matchedText: string;
      to: string;
      title: string;
      ruleKey: string;
    } | null = null;

    for (const rule of INLINE_AUTO_LINK_RULES) {
      if (usedTerms.has(rule.term)) continue;
      const match = rule.pattern.exec(remaining);
      if (match && match.index !== undefined) {
        if (!earliestMatch || match.index < earliestMatch.index) {
          earliestMatch = {
            index: match.index,
            length: match[0].length,
            matchedText: match[0],
            to: rule.to,
            title: rule.title,
            ruleKey: rule.term,
          };
        }
      }
    }

    if (!earliestMatch) break;

    if (earliestMatch.index > 0) {
      nodes.push(remaining.slice(0, earliestMatch.index));
    }

    nodes.push(
      <Link
        key={`autolink-${keyCounter++}`}
        to={earliestMatch.to}
        title={earliestMatch.title}
        className="font-medium text-sky-700 underline decoration-sky-400/50 underline-offset-2 hover:text-indigo-700 hover:decoration-indigo-500 dark:text-[#27d3f0] dark:decoration-[#27d3f0]/45 dark:hover:text-[#8b6cff] transition-colors"
      >
        {earliestMatch.matchedText}
      </Link>
    );

    usedTerms.add(earliestMatch.ruleKey);
    linkCount += 1;
    remaining = remaining.slice(earliestMatch.index + earliestMatch.length);
  }

  if (remaining.length > 0) {
    nodes.push(remaining);
  }

  return <>{nodes}</>;
};
