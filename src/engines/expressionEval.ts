export interface EvalResult {
  value: number | null;
  error?: string;
}

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '%' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const cleaned = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (
        i < cleaned.length &&
        ((cleaned[i] >= '0' && cleaned[i] <= '9') || cleaned[i] === '.')
      ) {
        if (cleaned[i] === '.') {
          dotCount++;
          if (dotCount > 1) {
            throw new Error('INVALID_NUMBER');
          }
        }
        numStr += cleaned[i];
        i++;
      }
      if (numStr === '.') {
        throw new Error('INVALID_NUMBER');
      }
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) {
        throw new Error('INVALID_NUMBER');
      }
      tokens.push({ type: 'number', value: parsed });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '%') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new Error('INVALID_CHAR');
  }

  return tokens;
}

/**
 * Safe recursive-descent arithmetic parser supporting +, -, *, /, %, parentheses,
 * unary +/-, and decimals without eval() or Function().
 */
export function evaluateExpression(expr: string): EvalResult {
  const trimmed = expr.trim();
  if (!trimmed) {
    return { value: null };
  }

  let tokens: Token[];
  try {
    tokens = tokenize(trimmed);
  } catch (err) {
    return {
      value: null,
      error: err instanceof Error ? err.message : 'SYNTAX_ERROR',
    };
  }

  if (tokens.length === 0) {
    return { value: null };
  }

  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  function parseExpression(): number {
    let left = parseTerm();
    while (true) {
      const next = peek();
      if (next && next.type === 'op' && (next.value === '+' || next.value === '-')) {
        consume();
        const right = parseTerm();
        left = next.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (true) {
      const next = peek();
      if (
        next &&
        next.type === 'op' &&
        (next.value === '*' || next.value === '/' || next.value === '%')
      ) {
        consume();
        const right = parseFactor();
        if (next.value === '*') {
          left = left * right;
        } else if (next.value === '/') {
          if (right === 0) {
            throw new Error('DIV_ZERO');
          }
          left = left / right;
        } else {
          left = left * (right / 100);
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseFactor(): number {
    const next = peek();
    if (!next) {
      throw new Error('UNEXPECTED_END');
    }

    if (next.type === 'op' && (next.value === '+' || next.value === '-')) {
      consume();
      const val = parseFactor();
      return next.value === '-' ? -val : val;
    }

    if (next.type === 'number') {
      consume();
      // Support postfix percentage like 100 * 20% or standalone 50% -> 0.5
      const after = peek();
      if (after && after.type === 'op' && after.value === '%') {
        const afterAfter = tokens[pos + 1];
        // If % is followed by end, ')', '+', or '-', treat as postfix /100
        if (
          !afterAfter ||
          afterAfter.type === 'rparen' ||
          (afterAfter.type === 'op' &&
            (afterAfter.value === '+' || afterAfter.value === '-'))
        ) {
          consume();
          return next.value / 100;
        }
      }
      return next.value;
    }

    if (next.type === 'lparen') {
      consume();
      const val = parseExpression();
      const closing = peek();
      if (!closing || closing.type !== 'rparen') {
        throw new Error('UNBALANCED_PARENS');
      }
      consume();
      return val;
    }

    throw new Error('SYNTAX_ERROR');
  }

  try {
    const value = parseExpression();
    if (pos < tokens.length) {
      throw new Error('SYNTAX_ERROR');
    }
    if (!Number.isFinite(value)) {
      throw new Error('MATH_ERROR');
    }
    return { value };
  } catch (err) {
    return {
      value: null,
      error: err instanceof Error ? err.message : 'SYNTAX_ERROR',
    };
  }
}
