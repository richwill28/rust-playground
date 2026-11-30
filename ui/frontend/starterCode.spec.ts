import * as local from './local_storage';
import * as session from './session_storage';
import { mainSnippet, starterCode } from './starterCode';

describe.each([
  ['local', local.deserialize, 2],
  ['session', session.deserialize, 1],
] as const)('%s editor storage', (_name, deserialize, version) => {
  function restore(code: string, useStarterCode?: boolean) {
    return deserialize(JSON.stringify({ version, code, useStarterCode }))?.code;
  }

  test('loads the current example for untouched starters', () => {
    expect(restore(mainSnippet)).toBe(starterCode);
    expect(restore('an earlier release', true)).toBe(starterCode);
  });

  test('preserves drafts, including an empty editor', () => {
    expect(restore(mainSnippet + '// an edit')).toBe(mainSnippet + '// an edit');
    expect(restore(mainSnippet, false)).toBe(mainSnippet);
    expect(restore('')).toBe('');
  });
});
