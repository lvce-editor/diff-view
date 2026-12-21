import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { getLanguages } from '../GetLanguages/GetLanguages.ts'
import { getSyntaxLanguage } from '../GetSyntaxLanguage/GetSyntaxLanguage.ts'
import { getUniqueLanguages } from '../GetUniqueLanguages/GetUniqueLanguages.ts'
import { loadTokenizer } from '../LoadTokenizer/LoadTokenizer.ts'
import { tokenizeCodeBlock } from '../TokenizeCodeBlock/TokenizeCodeBlock.ts'

interface SyntaxHighlightingState {
  readonly languageIdLeft: string
  readonly languageIdRight: string
  readonly tokenizedLinesLeft: readonly TokenizedLine[]
  readonly tokenizedLinesRight: readonly TokenizedLine[]
}

const emptySyntaxHighlightingState: SyntaxHighlightingState = {
  languageIdLeft: 'unknown',
  languageIdRight: 'unknown',
  tokenizedLinesLeft: [],
  tokenizedLinesRight: [],
}

export const loadSyntaxHighlighting = async (
  contentLeft: string,
  contentRight: string,
  uriLeft: string,
  uriRight: string,
  platform: number,
  assetDir: string,
): Promise<SyntaxHighlightingState> => {
  try {
    const languages = await getLanguages(platform, assetDir)
    const detectedLanguageLeft = getSyntaxLanguage(uriLeft, languages)
    const detectedLanguageRight = getSyntaxLanguage(uriRight, languages)
    const languageLeft = detectedLanguageLeft.languageId === 'unknown' ? detectedLanguageRight : detectedLanguageLeft
    const languageRight = detectedLanguageRight
    const uniqueLanguages = getUniqueLanguages(languageLeft, languageRight)
    await Promise.all(uniqueLanguages.map(loadTokenizer))
    const [tokenizedLinesLeft, tokenizedLinesRight] = await Promise.all([
      tokenizeCodeBlock(contentLeft, languageLeft),
      tokenizeCodeBlock(contentRight, languageRight),
    ])
    return {
      languageIdLeft: languageLeft.languageId,
      languageIdRight: languageRight.languageId,
      tokenizedLinesLeft,
      tokenizedLinesRight,
    }
  } catch {
    return emptySyntaxHighlightingState
  }
}

interface RightSyntaxHighlightingState {
  readonly languageIdRight: string
  readonly tokenizedLinesRight: readonly TokenizedLine[]
}

/**
Tokenizes only the modified (right) side. Edits change only that side, so the original side keeps its tokens.
*/
export const loadSyntaxHighlightingRight = async (
  contentRight: string,
  uriRight: string,
  platform: number,
  assetDir: string,
): Promise<RightSyntaxHighlightingState> => {
  try {
    const languages = await getLanguages(platform, assetDir)
    const languageRight = getSyntaxLanguage(uriRight, languages)
    await loadTokenizer(languageRight)
    const tokenizedLinesRight = await tokenizeCodeBlock(contentRight, languageRight)
    return {
      languageIdRight: languageRight.languageId,
      tokenizedLinesRight,
    }
  } catch {
    return {
      languageIdRight: emptySyntaxHighlightingState.languageIdRight,
      tokenizedLinesRight: emptySyntaxHighlightingState.tokenizedLinesRight,
    }
  }
}
