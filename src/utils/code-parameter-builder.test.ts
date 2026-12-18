import { CodeEditorSuggestionItemKind } from '@grafana/ui';

import { CodeParameterItem, CodeParametersBuilder } from './code-parameter-builder';

describe('CodeParametersBuilder', () => {
  const builder = new CodeParametersBuilder({
    detail: 'Available context.',
    items: {
      frame: new CodeParameterItem<{ fields: string[] }>('Data frame'),
      utils: {
        detail: 'Helper functions.',
        items: {
          toDataFrame: new CodeParameterItem<(data: unknown) => void>(
            'Return as a data frame',
            CodeEditorSuggestionItemKind.Method
          ),
        },
      },
    },
  });

  it('creates editor suggestions for context, groups, and nested items', () => {
    expect(builder.suggestions).toEqual([
      {
        label: 'context',
        kind: CodeEditorSuggestionItemKind.Constant,
        detail: 'Available context.',
      },
      {
        label: 'context.frame',
        detail: 'Data frame',
        kind: CodeEditorSuggestionItemKind.Property,
      },
      {
        label: 'context.utils',
        detail: 'Helper functions.',
        kind: CodeEditorSuggestionItemKind.Property,
      },
      {
        label: 'context.utils.toDataFrame',
        detail: 'Return as a data frame',
        kind: CodeEditorSuggestionItemKind.Method,
      },
    ]);
  });

  it('returns the typed context payload unchanged', () => {
    const context = {
      frame: { fields: ['value'] },
      utils: { toDataFrame: (_data: unknown) => undefined },
    };

    expect(builder.create(context)).toBe(context);
  });
});
