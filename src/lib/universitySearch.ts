import { universities as allUniversities, type University } from '@/data/universities'
import { universityAliases, countryTerms } from '@/data/aliases'

export interface SearchResult {
  university: University
  score: number
}

export interface SearchOptions {
  pool?: University[]
  limit?: number
}

const FIELD_TERMS: Record<string, string[]> = {
  cs: ['cs', 'computer', 'computing', 'science', 'software', 'it', 'information technology', 'data', 'informatics'],
  eng: ['eng', 'engineering', 'engineer', 'civil', 'mechanical', 'electrical'],
  med: ['med', 'medicine', 'medical', 'health', 'mbbs', 'mbchb', 'clinical', 'doctor', 'surgery'],
  bus: ['bus', 'business', 'administration', 'management', 'finance', 'accounting', 'economics', 'commerce', 'marketing', 'bba', 'mba'],
  law: ['law', 'legal', 'llb'],
  nur: ['nur', 'nursing', 'nurse', 'midwifery'],
  agri: ['agri', 'agriculture', 'agricultural', 'agronomy', 'veterinary', 'vet', 'animal', 'forestry', 'agribusiness'],
  edu: ['edu', 'education', 'teaching', 'teacher', 'pedagogy'],
}

const QUERY_SYNONYMS: Record<string, string[]> = {
  uni: ['university', 'college', 'institute', 'school'],
  univ: ['university'],
  cs: FIELD_TERMS.cs,
  'computer': ['computing', 'software', 'it', 'cs', 'informatics', 'science'],
  'computing': ['computer', 'software', 'cs', 'it', 'informatics'],
  it: ['computer', 'computing', 'information technology', 'software', 'cs'],
  software: ['computer', 'computing', 'cs', 'programming'],
  med: FIELD_TERMS.med,
  medicine: ['medical', 'health', 'mbbs', 'mbchb', 'clinical', 'surgery'],
  medical: ['medicine', 'health', 'clinical'],
  health: ['medical', 'medicine', 'clinical', 'nursing'],
  doc: ['doctor', 'medicine', 'medical'],
  eng: FIELD_TERMS.eng,
  engineering: ['engineering', 'engineer', 'technology'],
  bus: FIELD_TERMS.bus,
  business: ['business', 'administration', 'management', 'commerce', 'finance'],
  finance: ['finance', 'accounting', 'economics', 'banking'],
  accounting: ['accounting', 'finance', 'audit'],
  economics: ['economics', 'finance', 'economy', 'commerce'],
  law: FIELD_TERMS.law,
  nursing: ['nursing', 'nurse', 'midwifery'],
  agri: FIELD_TERMS.agri,
  agriculture: ['agriculture', 'agricultural', 'agronomy', 'agri', 'farming'],
  vet: ['veterinary', 'animal science', 'agri', 'animal'],
  education: ['education', 'teaching', 'teacher', 'edu', 'pedagogy'],
  science: ['sciences', 'technology', 'scientific'],
  technology: ['tech', 'technological', 'technical', 'engineering'],
  tech: ['technology', 'technical', 'engineering'],
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'of', 'and', 'or', 'for', 'in', 'on', 'at', 'to', 'from', 'with',
  'is', 'are', 'as', 'by', 'be', 'it', 'its', 'their', 'this', 'that', 'new', 'university', 'universities',
])

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’`.]/g, '')
    .replace(/[-–—/(),:;_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(input: string): string[] {
  return normalize(input).split(' ').filter(Boolean)
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const m = a.length
  const n = b.length
  const prev = new Array(n + 1)
  const curr = new Array(n + 1)
  for (let j = 0; j <= n; j++) prev[j] = j
  for (let i = 1; i <= m; i++) {
    curr[0] = i
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j]
  }
  return prev[n]
}

function fuzzyThreshold(tokenLen: number): number {
  if (tokenLen <= 3) return 0
  if (tokenLen <= 5) return 1
  return 2
}

interface WeightedTerm {
  doc: number
  weight: number
}

interface IndexDoc {
  uni: University
  name: string
  tokens: Map<string, number>
}

class SearchIndex {
  private docs: IndexDoc[] = []
  private inverted = new Map<string, WeightedTerm[]>()

  add(uni: University, aliases: string[]) {
    const docIndex = this.docs.length
    const doc: IndexDoc = { uni, name: normalize(uni.name), tokens: new Map() }

    const addToken = (term: string, weight: number) => {
      const t = normalize(term)
      if (!t || t.length < 2) return
      doc.tokens.set(t, Math.max(doc.tokens.get(t) ?? 0, weight))
    }

    addToken(uni.name, 10)
    for (const alias of aliases) addToken(alias, 9)
    addToken(uni.location.city, 5)
    addToken(uni.location.country, 4)
    addToken(uni.type, 2)

    const countryExtra = countryTerms[uni.location.country] ?? []
    for (const term of countryExtra) addToken(term, 4)

    for (const field of uni.fields) {
      addToken(field, 3)
      for (const term of FIELD_TERMS[field] ?? []) addToken(term, 3)
    }

    for (const program of uni.programs ?? []) {
      for (const word of tokenize(program.name)) {
        if (!STOPWORDS.has(word) && word.length > 2) addToken(word, 2)
      }
    }

    for (const word of tokenize(uni.description)) {
      if (!STOPWORDS.has(word) && word.length > 3) addToken(word, 1)
    }

    this.docs.push(doc)
    for (const [term, weight] of doc.tokens) {
      const list = this.inverted.get(term)
      if (list) list.push({ doc: docIndex, weight })
      else this.inverted.set(term, [{ doc: docIndex, weight }])
    }
  }

  search(query: string, pool?: University[]): SearchResult[] {
    const tokens = tokenize(query)
    if (!tokens.length) return []

    const poolSet = pool ? new Set(pool.map((u) => u.id)) : null
    const scores = new Map<number, number>()

    for (const token of tokens) {
      const threshold = fuzzyThreshold(token.length)
      let tokenMatched = false

      const applyHits = (term: string, factor: number) => {
        const hits = this.inverted.get(term)
        if (!hits) return
        tokenMatched = true
        for (const h of hits) {
          if (poolSet && !poolSet.has(this.docs[h.doc].uni.id)) continue
          const w = h.weight * factor
          scores.set(h.doc, (scores.get(h.doc) ?? 0) + w)
        }
      }

      // Exact match
      applyHits(token, 1)

      if (!tokenMatched) {
        // Synonym expansion (e.g. "cs" -> computer science)
        const expanded = QUERY_SYNONYMS[token] ?? []
        for (const syn of expanded) {
          if (syn === token) continue
          applyHits(syn, 0.7)
        }
      }

      // Prefix match
      for (const [term, hits] of this.inverted) {
        if (term.startsWith(token) && term.length > token.length) {
          for (const h of hits) {
            if (poolSet && !poolSet.has(this.docs[h.doc].uni.id)) continue
            const w = h.weight * 0.75
            scores.set(h.doc, (scores.get(h.doc) ?? 0) + w)
          }
          tokenMatched = true
        }
      }

      // Fuzzy match (handles typos like "makere")
      if (!tokenMatched && token.length >= 4) {
        for (const [term, hits] of this.inverted) {
          if (Math.abs(term.length - token.length) > threshold) continue
          if (levenshtein(term, token) <= threshold) {
            for (const h of hits) {
              if (poolSet && !poolSet.has(this.docs[h.doc].uni.id)) continue
              const w = h.weight * 0.6
              scores.set(h.doc, (scores.get(h.doc) ?? 0) + w)
            }
          }
        }
      }
    }

    const results: SearchResult[] = []
    for (const [doc, score] of scores) {
      const d = this.docs[doc]
      let final = score * (1 + Math.log10((d.uni.reviewCount ?? 0) + 1) * 0.12)
      if (d.name.startsWith(normalize(query))) final += 4
      results.push({ university: d.uni, score: final })
    }

    results.sort((a, b) => b.score - a.score)
    return results
  }
}

let index: SearchIndex | null = null

function getIndex(): SearchIndex {
  if (!index) {
    index = new SearchIndex()
    for (const uni of allUniversities) {
      index.add(uni, universityAliases[uni.id] ?? [])
    }
  }
  return index
}

export function searchUniversities(query: string, options: SearchOptions = {}): SearchResult[] {
  const q = query.trim()
  if (!q) return []
  const { pool, limit = 20 } = options
  const results = getIndex().search(q, pool)
  return results.slice(0, limit)
}

export function getSuggestions(query: string, limit = 8): SearchResult[] {
  return searchUniversities(query, { limit })
}
