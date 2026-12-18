import { CodeEditorSuggestionItem, CodeEditorSuggestionItemKind } from '@grafana/ui';

type CodeParameterGroup = {
  detail?: string;
  items: Record<string, CodeParameterItem<unknown> | CodeParameterGroup>;
};

type PayloadForGroup<TGroup extends CodeParameterGroup> = {
  [Key in keyof TGroup['items']]: TGroup['items'][Key] extends CodeParameterItem<infer TValue>
    ? TValue
    : TGroup['items'][Key] extends CodeParameterGroup
      ? PayloadForGroup<TGroup['items'][Key]>
      : unknown;
};

export class CodeParameterItem<TValue = unknown> {
  declare readonly value: TValue;

  constructor(
    public readonly detail: string,
    public readonly kind: CodeEditorSuggestionItemKind = CodeEditorSuggestionItemKind.Property
  ) {}
}

export class CodeParametersBuilder<TGroup extends CodeParameterGroup> {
  public readonly suggestions: CodeEditorSuggestionItem[] = [];

  constructor(group: TGroup, basePath = 'context') {
    this.suggestions.push({
      label: basePath,
      kind: CodeEditorSuggestionItemKind.Constant,
      detail: group.detail,
    });

    this.addSuggestions(basePath, group);
  }

  create(payload: PayloadForGroup<TGroup>) {
    return payload;
  }

  private addSuggestions(path: string, group: CodeParameterGroup): void {
    Object.entries(group.items).forEach(([key, item]) => {
      const itemPath = `${path}.${key}`;

      if ('items' in item) {
        this.suggestions.push({
          label: itemPath,
          detail: item.detail,
          kind: CodeEditorSuggestionItemKind.Property,
        });

        this.addSuggestions(itemPath, item);
        return;
      }

      this.suggestions.push({
        label: itemPath,
        detail: item.detail,
        kind: item.kind,
      });
    });
  }
}
