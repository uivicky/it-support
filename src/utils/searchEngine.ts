import { DifficultyLevel, ITCategory, ITIssue } from '../types';

export interface SearchFilterOptions {
  query?: string;
  category?: ITCategory | 'All';
  difficulty?: DifficultyLevel | 'All';
}

export const POPULAR_SEARCH_EXAMPLES: string[] = [
  '0x80070005',
  'WiFi connected no internet',
  'DNS not resolving',
  'Outlook not opening',
  'Printer offline',
  'Domain login failed',
  'Windows update failed',
  'VPN not connecting',
];

const CONVERSATIONAL_STOPWORDS = new Set([
  'my', 'me', 'the', 'a', 'an', 'is', 'are', 'was', 'were', 'am', 'be', 'been',
  'it', 'its', 'this', 'that', 'these', 'those', 'when', 'where', 'why', 'how',
  'what', 'which', 'who', 'can', 'cannot', 'cant', 'can\'t', 'could', 'would',
  'should', 'does', 'do', 'did', 'done', 'doing', 'get', 'gets', 'getting',
  'got', 'has', 'have', 'having', 'says', 'saying', 'said', 'shows', 'showing',
  'show', 'keeps', 'keep', 'not', 'no', 'on', 'in', 'at', 'to', 'for', 'of',
  'with', 'from', 'by', 'after', 'before', 'during', 'while', 'and', 'or',
  'but', 'work', 'working', 'fix', 'solve', 'help', 'problem', 'issue',
  'error', 'please', 'computer', 'laptop', 'pc', 'device', 'user', 'users',
  'employee', 'still', 'even', 'though', 'won\'t', 'wont', 'doesn\'t', 'doesnt',
]);

const CONCEPT_SYNONYM_GROUPS: string[][] = [
  ['bsod', 'blue screen', 'stop code', 'bugcheck', 'critical_process_died', 'inaccessible_boot_device'],
  ['apipa', '169.254', 'unidentified network', 'no dhcp', 'obtain ip'],
  ['4740', 'lockout', 'locked out', 'account locked'],
  ['spooler', 'printer offline', 'print queue', 'stuck printing'],
  ['gpo', 'group policy', 'gpresult', 'gpupdate', 'gpt.ini'],
  ['ad', 'active directory', 'domain controller', 'kerberos', 'trust relationship', 'dcdiag', 'repadmin', 'w32tm'],
  ['mfa', 'authenticator', 'aadsts50058', '53003', 'conditional access', 'two factor', '2fa'],
  ['m365', 'microsoft 365', 'office 365', 'teams', 'onedrive', 'sharepoint'],
  ['ntfs', 'permissions', 'access denied', '0x80070005', 'shared folder'],
  ['slow', '100% disk', 'high cpu', 'memory leak', 'oom', 'lagging', 'freeze'],
  ['ssh', 'publickey', 'authorized_keys', 'broken pipe'],
  ['vpn', 'tunnel', 'split-tunnel', 'mtu', 'remote access'],
  ['dns', 'nxdomain', 'nslookup', 'name resolution', 'flushdns', 'split-horizon'],
  ['wifi', 'wireless', 'wlan', 'captive portal', 'ssid'],
  ['outlook', 'ost', 'exchange', 'mail flow', 'dkim', 'spf', 'dmarc'],
  ['linux', 'systemd', 'journalctl', 'fstab', 'inode', 'df -h', 'apt', 'dpkg'],
  ['update', 'patch', '0x800f0922', '0x80070005', 'dism', 'sfc'],
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s./:-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function normalizeQueryTokens(rawQuery: string): string[] {
  const all = tokenize(rawQuery);
  const meaningful = all.filter((t) => !CONVERSATIONAL_STOPWORDS.has(t));
  return meaningful.length > 0 ? meaningful : all;
}

function normalizeErrorCode(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getConceptExpansions(queryLower: string, tokens: string[]): string[] {
  const expansions = new Set<string>();
  for (const group of CONCEPT_SYNONYM_GROUPS) {
    const matchesGroup = group.some(
      (term) =>
        (term.length >= 3 ? queryLower.includes(term) : tokens.includes(term)) ||
        tokens.some((tok) => term === tok || (tok.length >= 4 && term.includes(tok)))
    );
    if (matchesGroup) {
      for (const term of group) {
        expansions.add(term);
      }
    }
  }
  return Array.from(expansions);
}

export function scoreIssueMatch(issue: ITIssue, rawQuery: string): number {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return 1;

  let score = 0;
  const titleLower = issue.title.toLowerCase();
  const categoryLower = issue.category.toLowerCase();
  const errorLower = (issue.errorCode || '').toLowerCase();
  const descLower = issue.shortDescription.toLowerCase();
  const symptomsJoined = issue.symptoms.join(' ').toLowerCase();
  const causesJoined = issue.possibleCauses.join(' ').toLowerCase();
  const stepsJoined = issue.solutionSteps.join(' ').toLowerCase();
  const commandsJoined = issue.commands.map((c) => `${c.command} ${c.note || ''}`).join(' ').toLowerCase();
  const keywordsJoined = issue.keywords.join(' ').toLowerCase();
  const fullCorpus = `${titleLower} ${categoryLower} ${errorLower} ${descLower} ${symptomsJoined} ${causesJoined} ${stepsJoined} ${commandsJoined} ${keywordsJoined}`;

  const compactQuery = normalizeErrorCode(query);
  const compactError = normalizeErrorCode(errorLower);

  // Exact or substring phrase boosts (including normalized hex/event codes)
  if (
    errorLower &&
    (errorLower === query ||
      errorLower.includes(query) ||
      query.includes(errorLower) ||
      (compactQuery.length >= 4 && compactError && (compactError.includes(compactQuery) || compactQuery.includes(compactError))))
  ) {
    score += 130;
  }
  if (titleLower === query) {
    score += 115;
  } else if (titleLower.includes(query)) {
    score += 78;
  }
  if (commandsJoined.includes(query)) {
    score += 70;
  }
  if (categoryLower.includes(query)) {
    score += 45;
  }
  if (symptomsJoined.includes(query)) {
    score += 42;
  }
  if (keywordsJoined.includes(query)) {
    score += 38;
  }
  if (stepsJoined.includes(query)) {
    score += 26;
  }
  if (descLower.includes(query)) {
    score += 25;
  }

  // Multi-token relevance scoring with natural-language stopword pruning
  const tokens = normalizeQueryTokens(query);
  let matchedTokenCount = 0;
  if (tokens.length > 0) {
    for (const token of tokens) {
      let tokenHit = false;
      const compactTok = normalizeErrorCode(token);
      if (errorLower.includes(token) || (compactTok.length >= 4 && compactError.includes(compactTok))) {
        score += 36;
        tokenHit = true;
      }
      if (titleLower.includes(token)) {
        score += 24;
        tokenHit = true;
      }
      if (commandsJoined.includes(token)) {
        score += 20;
        tokenHit = true;
      }
      if (keywordsJoined.includes(token)) {
        score += 16;
        tokenHit = true;
      }
      if (categoryLower.includes(token)) {
        score += 14;
        tokenHit = true;
      }
      if (symptomsJoined.includes(token)) {
        score += 13;
        tokenHit = true;
      }
      if (descLower.includes(token) || causesJoined.includes(token) || stepsJoined.includes(token)) {
        score += 9;
        tokenHit = true;
      }
      if (tokenHit) matchedTokenCount++;
    }
  }

  // Concept synonym expansion bonus for natural-language phrasing (e.g. "blue screen" -> BSOD)
  const expansions = getConceptExpansions(query, tokens);
  let synonymHits = 0;
  if (expansions.length > 0) {
    for (const syn of expansions) {
      if (titleLower.includes(syn) || keywordsJoined.includes(syn) || errorLower.includes(syn)) {
        score += 16;
        synonymHits++;
      } else if (fullCorpus.includes(syn)) {
        score += 8;
        synonymHits++;
      }
    }
  }

  if (tokens.length > 0) {
    const requiredMatches =
      tokens.length <= 2 ? tokens.length : Math.max(2, Math.ceil(tokens.length * 0.5));
    if (matchedTokenCount < requiredMatches && synonymHits < 2 && score < 55) {
      return 0;
    }
    if (matchedTokenCount === tokens.length && tokens.length > 1) {
      score += 32;
    }
  }

  return score;
}

export function searchIssues(issues: ITIssue[], options: SearchFilterOptions): ITIssue[] {
  const { query = '', category = 'All', difficulty = 'All' } = options;
  const trimmedQuery = query.trim();

  const filtered = issues.filter((issue) => {
    if (category !== 'All' && issue.category !== category) return false;
    if (difficulty !== 'All' && issue.difficulty !== difficulty) return false;
    return true;
  });

  if (!trimmedQuery) {
    return filtered;
  }

  const scored: { issue: ITIssue; score: number }[] = [];
  for (const issue of filtered) {
    const score = scoreIssueMatch(issue, trimmedQuery);
    if (score > 0) {
      scored.push({ issue, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.issue.title.localeCompare(b.issue.title));
  return scored.map((item) => item.issue);
}

export function getSearchSuggestions(issues: ITIssue[], rawQuery: string, limit = 6): ITIssue[] {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return [];
  return searchIssues(issues, { query: trimmed }).slice(0, limit);
}

export function getRelatedIssues(issues: ITIssue[], currentIssue: ITIssue, limit = 4): ITIssue[] {
  const candidates = issues.filter((item) => item.id !== currentIssue.id);
  const currentKeywords = new Set(currentIssue.keywords.map((k) => k.toLowerCase()));
  const titleWords = new Set(tokenize(currentIssue.title));

  const scored = candidates.map((candidate) => {
    let score = 0;
    if (candidate.category === currentIssue.category) {
      score += 50;
    }
    for (const kw of candidate.keywords) {
      if (currentKeywords.has(kw.toLowerCase())) score += 15;
    }
    for (const word of tokenize(candidate.title)) {
      if (titleWords.has(word) && word.length > 3) score += 8;
    }
    if (candidate.difficulty === currentIssue.difficulty) {
      score += 4;
    }
    return { candidate, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.candidate);
}

export function getNoResultSuggestions(issues: ITIssue[]): {
  suggestedQueries: string[];
  popularIssues: ITIssue[];
} {
  return {
    suggestedQueries: POPULAR_SEARCH_EXAMPLES,
    popularIssues: issues.slice(0, 6),
  };
}
