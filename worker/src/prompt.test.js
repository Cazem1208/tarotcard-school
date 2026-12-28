// @vitest-environment node
import { buildSystem, FIRST_MESSAGE, withOpening } from './prompt';

const card = (over = {}) => ({ position: 'Past', name: 'The Fool', reversed: false, keywords: ['Beginnings', 'Trust'], meaning: 'A fresh start.', ...over });
const reading = (over = {}) => ({
  topic: 'Love', question: 'How is my relationship?', spread: 'Past, present, future',
  cards: [card(), card({ position: 'Present', name: 'The Tower', reversed: true, keywords: ['Relief'], meaning: 'A disaster avoided.' }), card({ position: 'Future', name: 'The Star' })],
  ...over,
});

describe('buildSystem', () => {
  it('names every position, card and whether it is reversed', () => {
    const s = buildSystem(reading());
    for (const t of ['Past', 'Present', 'Future', 'The Fool', 'The Tower', 'The Star', 'Love', 'How is my relationship?', 'Past, present, future']) expect(s).toContain(t);
    expect(s).toMatch(/The Tower[^\n]*reversed/i);
    expect(s).not.toMatch(/The Fool[^\n]*reversed/i);
  });

  it('uses the reversed meaning text for a reversed card', () => {
    const s = buildSystem(reading());
    expect(s).toContain('A disaster avoided.');
    expect(s).toContain('Relief');
  });

  it('tells the AI not to predict outcomes', () => {
    expect(buildSystem(reading())).toMatch(/never predict|do not predict|not predict/i);
  });

  it('tells the AI not to give money, medical or legal instructions', () => {
    const s = buildSystem(reading());
    expect(s).toMatch(/money/i);
    expect(s).toMatch(/medical/i);
    expect(s).toMatch(/legal/i);
  });

  it('tells the AI to be gentle and point to real people if she sounds upset', () => {
    expect(buildSystem(reading())).toMatch(/upset|distress/i);
    expect(buildSystem(reading())).toMatch(/real people|someone you trust|a friend/i);
  });

  it('asks for a short, warm reading when no question was typed', () => {
    const s = buildSystem(reading({ question: '' }));
    expect(s).toMatch(/no question/i);
    expect(FIRST_MESSAGE.length).toBeGreaterThan(10);
  });
});

describe('the reading she asks for', () => {
  it('answers her question first, then every card in its position', () => {
    const s = buildSystem(reading());
    expect(s).toMatch(/straight to her question/);
    expect(s).toMatch(/Every card, in order/);
    expect(s).toMatch(/general meaning that would fit any question/);
    expect(s).toMatch(/fit together/);
  });
  it('gives ten cards more room, and does not join up a single card', () => {
    const ten = buildSystem(reading({ cards: Array.from({ length: 10 }, () => card()) })), one = buildSystem(reading({ cards: [card()] }));
    expect(ten).toContain('450 words');
    expect(one).toContain('260 words');
    expect(one).not.toMatch(/fit together/);
  });
  it('offers guesses about her life as possibilities, and promises nothing', () => {
    expect(buildSystem(reading())).toMatch(/You do not know her life/);
    expect(buildSystem(reading())).toMatch(/what it may be asking her, not about what she is doing/);
    expect(buildSystem(reading())).toMatch(/do not promise a happy ending/);
  });
  it('gives its examples in the language of the reading only', () => {
    expect(buildSystem(reading())).not.toMatch(/[\u4e00-\u9fff]/);
    expect(buildSystem(reading({ lang: 'zh' }))).toContain('这张牌也许在问你');
  });
  it('fills in the length for Chinese too', () => {
    expect(buildSystem(reading({ lang: 'zh' }))).toContain('500 characters');
    expect(buildSystem(reading({ lang: 'zh' }))).not.toContain('${');
  });
});

describe('language', () => {
  it('asks for Chinese only when the game is in Chinese', () => {
    expect(buildSystem(reading({ lang: 'zh' }))).toContain('简体中文');
    expect(buildSystem(reading({ lang: 'en' }))).not.toContain('Chinese');
    expect(buildSystem(reading())).not.toContain('Chinese');
  });
});

describe('withOpening', () => {
  it('asks for the reading when there are no messages', () => {
    expect(withOpening([])).toEqual([{ role: 'user', content: FIRST_MESSAGE }]);
  });
  it('puts her opening request before an earlier AI reading', () => {
    const out = withOpening([{ role: 'assistant', content: 'Here is your reading' }, { role: 'user', content: 'why?' }]);
    expect(out[0]).toEqual({ role: 'user', content: FIRST_MESSAGE });
    expect(out).toHaveLength(3);
  });
  it('leaves a conversation that already starts with her alone', () => {
    const m = [{ role: 'user', content: 'hi' }];
    expect(withOpening(m)).toBe(m);
  });
});
