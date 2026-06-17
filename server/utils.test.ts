import { describe, it, expect } from 'vitest';
import { stripCodeFences, ensureRenderCall } from './utils';

describe('stripCodeFences', () => {
  it('마크다운 코드 펜스를 제거한다', () => {
    const input = '```jsx\nconst A = () => <div />\n```';
    expect(stripCodeFences(input)).toBe('const A = () => <div />');
  });

  it('언어 태그 없는 펜스도 제거한다', () => {
    const input = '```\nconst A = () => <div />\n```';
    expect(stripCodeFences(input)).toBe('const A = () => <div />');
  });

  it('펜스가 없으면 원본을 반환한다', () => {
    const input = 'const A = () => <div />';
    expect(stripCodeFences(input)).toBe('const A = () => <div />');
  });
});

describe('ensureRenderCall', () => {
  it('render 호출이 없으면 추가한다', () => {
    const input = 'const MyButton = () => <button>클릭</button>;';
    const result = ensureRenderCall(input);
    expect(result).toContain('render(<MyButton />)');
  });

  it('render 호출이 이미 있으면 그대로 반환한다', () => {
    const input = 'const A = () => <div />;\n\nrender(<A />);';
    expect(ensureRenderCall(input)).toBe(input);
  });

  it('function 선언 컴포넌트도 인식한다', () => {
    const input = 'function Card() { return <div />; }';
    const result = ensureRenderCall(input);
    expect(result).toContain('render(<Card />)');
  });

  it('컴포넌트를 찾지 못하면 코드를 그대로 반환한다', () => {
    const input = 'const x = 1;';
    expect(ensureRenderCall(input)).toBe('const x = 1;');
  });
});
