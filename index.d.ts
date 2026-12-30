export type EmphasisLevel = "Italic" | "Bold";
/** A parsed Markdown document with methods to inspect its AST and render HTML. */
export declare class Mark {
  /**
   * Parse Markdown source using the supplied options, or their defaults.
   *
   * The default options enable GFM, generate heading IDs, and render an
   * HTML fragment.
   *
   * # Example
   *
   * ```
   * use peisar::Mark;
   *
   * let mut markdown = Mark::new("Hello".to_string(), None);
   * assert_eq!(markdown.html(), "<p>Hello</p>
  ");
   * ```
   */
  constructor(rawMd: string, options?: MarkOptions | undefined | null);
  /**
   * Return a clone of the parsed document AST.
   *
   * Any registered plugins are applied before the AST is returned.
   */
  get ast(): MarkDocument;
  /**
   * Register a plugin to customize parsing or mutate the AST.
   *
   * The plugin is applied the next time [`ast`](Self::ast) or
   * [`html`](Self::html) is called.
   */
  use(plugin: MarkPlugin): void;
  /**
   * Enable or disable caching of rendered HTML.
   *
   * Caching is disabled by default. Disabling it clears any cached result.
   */
  setHtmlCacheEnabled(enabled: boolean): void;
  /**
   * Render the parsed document as HTML.
   *
   * Output is always an HTML fragment. Use a `renderHtml` plugin hook to
   * transform it into a complete HTML document if needed.
   */
  get html(): string;
}

/** Markdown parser that produces a structured AST and supports plugins. */
export declare class MarkAst {
  /** Parse Markdown source into an AST using the supplied options or defaults. */
  constructor(rawMd: string, options?: MarkOptions | undefined | null);
  /**
   * Register a plugin whose parser hooks and visitor callbacks run when
   * the AST is next accessed.
   */
  addPlugin(plugin: MarkPlugin): void;
  /** Remove all registered plugins. */
  clearPlugins(): void;
  /** Return the AST, leaving this parser with an empty document. */
  takeAst(): MarkDocument;
  /** Return a clone of the AST, applying registered plugins first. */
  getAst(): MarkDocument;
}

export interface Attributes {
  /** HTML `id` attribute. */
  id?: string;
  /** CSS class list. */
  classes?: Array<string>;
  /** Arbitrary key/value attributes. */
  attributes?: Array<[string, string]>;
}

/** Block-level nodes. */
export type Block =
  | {
      type: "Heading"; /** Heading level (1–6). */
      level: number; /** Inline content of the heading. */
      children: Array<Inline>; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "Paragraph"; /** Inline content of the paragraph. */
      children: Array<Inline>; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "CodeBlock"; /** Language hint from the info string (e.g. `rust` from ` ```rust `). */
      lang?: string; /** The raw code content. */
      code: string; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "BlockQuote"; /** Nested block content inside the quote. */
      children: Array<Block>; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "List"; /** `true` for ordered lists, `false` for unordered. */
      ordered: boolean; /** Ordered-list start value when it differs from one. */
      start?: number; /** Whether list paragraphs are rendered without `<p>` tags. */
      tight: boolean; /** The list items. */
      items: Array<ListItem>; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | { type: "ThematicBreak"; /** Source span. */ pos: Span }
  | {
      type: "HtmlBlock"; /** The raw HTML content. */
      html: string; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "Table"; /** The table structure (header, rows, alignments). */
      table: Table; /** Source span. */
      pos: Span; /** Optional Kramdown attributes. */
      attrs?: Attributes;
    }
  | {
      type: "LinkReferenceDefinition"; /** Normalized label (lowercased, trimmed). */
      label: string; /** The destination URL. */
      url: string; /** Optional link title. */
      title?: string; /** Source span. */
      pos: Span;
    }
  | {
      type: "Comment"; /** The comment text (markers stripped). */
      value: string; /** Source span. */
      pos: Span;
    };

/** Callback for adapting a block-node visitor. */
export type BlockCallback = (arg: [Block]) => VisitorControl | null;

/** Callback for adapting a block parser hook. */
export type BlockParseCallback = (
  arg: [BlockParserContext],
) => BlockParseResult | null;

/** Context passed to block parser hooks. */
export interface BlockParserContext {
  /** The current (unmodified) source line. */
  line: string;
  /** 0-based index of the current line in the (sub-)document. */
  lineIndex: number;
  /** Remaining lines starting at the current line (`lines[0]` is `line`). */
  lines: Array<string>;
}

/** Result returned by a block parser callback. */
export interface BlockParseResult {
  /** The parsed block node. */
  block?: Block;
  /** Number of source lines consumed (must be at least `1`). */
  consumed?: number;
}

export type Inline =
  | {
      type: "Text"; /** The text value. */
      value: string; /** Source span. */
      pos: Span;
    }
  | {
      type: "Emphasis"; /** Emphasis level (italic or bold). */
      level: EmphasisLevel; /** Nested inline content. */
      children: Array<Inline>; /** Source span. */
      pos: Span;
    }
  | {
      type: "Code"; /** The code text. */
      code: string; /** Source span. */
      pos: Span;
    }
  | {
      type: "HtmlInline"; /** The raw HTML string. */
      html: string; /** Source span. */
      pos: Span;
    }
  | {
      type: "Strikethrough"; /** Nested inline content. */
      children: Array<Inline>; /** Source span. */
      pos: Span;
    }
  | { type: "HardBreak"; /** Source span. */ pos: Span }
  | { type: "SoftBreak"; /** Source span. */ pos: Span }
  | {
      type: "Image"; /** Alternative text. */
      alt: string; /** Image URL. */
      url: string; /** Optional title. */
      title?: string; /** Source span. */
      pos: Span;
    }
  | {
      type: "Link"; /** Link text (inline children). */
      text: Array<Inline>; /** Destination URL. */
      url: string; /** Optional link title. */
      title?: string; /** `true` if this is a GFM autolink (bare URL). */
      autolink: boolean; /** Source span. */
      pos: Span;
    }
  | {
      type: "LinkReference"; /** Link text (inline children). */
      text: Array<Inline>; /** Normalized label used to look up the reference. */
      label: string; /** Resolved destination URL. */
      url: string; /** Optional resolved title. */
      title?: string; /** Source span. */
      pos: Span;
    };

/** Callback for adapting an inline-node visitor. */
export type InlineCallback = (arg: [Inline]) => InlineVisitorControl | null;

/** Callback for adapting an inline parser hook. */
export type InlineParseCallback = (
  arg: [InlineParserContext],
) => InlineParseResult | null;

/**
 * Context passed to inline parser hooks.
 *
 * On the JavaScript side the fields are exposed as `rest` and `index`.
 */
export interface InlineParserContext {
  /** Remaining inline text starting at the current character position. */
  rest: string;
  /** 0-based character index of the current position in the inline text. */
  index: number;
}

/** Result returned by an inline parser callback. */
export interface InlineParseResult {
  /** The parsed inline node. */
  inline?: Inline;
  /** Number of characters consumed (`0` or missing declines). */
  consumed?: number;
}

/** Inline-node counterpart to [`VisitorControl`]. */
export interface InlineVisitorControl {
  /** Nodes to insert before the current node. */
  insertBefore?: Array<Inline>;
  /** Nodes to insert after the current node. */
  insertAfter?: Array<Inline>;
  /** Replace the current node with these nodes. */
  replaceWith?: Array<Inline>;
  /** Remove the current node entirely. */
  remove?: boolean;
  /** Whether to recurse into this node's children. */
  recurse?: boolean;
}

/** A link reference definition collected at the document level. */
export interface LinkReferenceDefinition {
  /** Normalized label (lowercased, trimmed). */
  label: string;
  /** The destination URL. */
  url: string;
  /** Optional link title. */
  title?: string;
  /** Source span. */
  pos: Span;
}

/** A single list item (an `<li>`). Contains nested block content. */
export interface ListItem {
  /** Nested block content of the item. */
  children: Array<Block>;
  /** GFM task-list state: `None` = not a task, `Some` = checked / unchecked. */
  task?: TaskState;
  /** Span of the item in the *sub-document* of its enclosing list. */
  pos: Span;
}

export interface MarkDocument {
  /** Always `"root"`. */
  nodeType: string;
  /** Optional source file name. */
  fileName?: string;
  /** Span of the whole document in the source text. */
  pos: Span;
  /** Top-level block children. */
  children: Array<Block>;
  /** All link reference definitions collected from the document. */
  linkReferences: Array<LinkReferenceDefinition>;
}

/**
 * Configuration for parsing a Markdown document and rendering its HTML.
 *
 * Each field is optional. For normal use, prefer [`Default::default`] and
 * override only the settings that need to differ.
 */
export interface MarkOptions {
  /** Optional file name to attach to the parsed document. */
  fileName?: string;
  /**
   * Generate slug IDs for headings (`h1` through `h6`) that do not already
   * have an explicit ID. Default: `true`.
   */
  headingIds?: boolean;
  /** Enable GitHub Flavored Markdown extensions. Default: `true`. */
  gfm?: boolean;
  /** Enable Kramdown attribute syntax. Default: `true`. */
  kramdown?: boolean;
}

/**
 * A plugin containing optional Markdown parser hooks, AST visitors, and a
 * rendered-HTML transform.
 */
export interface MarkPlugin {
  /** Optional JS callback for block nodes (JS: `visitBlock`). */
  visitBlock?: BlockCallback;
  /** Optional JS callback for inline nodes (JS: `visitInline`). */
  visitInline?: InlineCallback;
  /** Optional JS block parser hook (JS: `parseBlock`). */
  parseBlock?: BlockParseCallback;
  /** Optional JS inline parser hook (JS: `parseInline`). */
  parseInline?: InlineParseCallback;
  /** Optional JS rendered-HTML transform (JS: `renderHtml`). */
  renderHtml?: RenderHtmlCallback;
}

export interface Position {
  /** Line number, 0-based. */
  line: number;
  /** Column number, 0-based (in characters). */
  column: number;
  /** Byte offset from the start of the input. */
  offset: number;
}

/** Callback for transforming rendered HTML. */
export type RenderHtmlCallback = (arg: [string]) => string | null;

export interface Span {
  /** The start position (inclusive). */
  start: Position;
  /** The end position (exclusive). */
  end: Position;
}

/** A GFM table. */
export interface Table {
  /** The header row. */
  header: TableRow;
  /** Body rows. */
  rows: Array<TableRow>;
  /** Column alignment specifications (one per column). */
  alignments: ("Default" | "Left" | "Center" | "Right")[];
}

/** A single table cell. */
export interface TableCell {
  /** Inline content of the cell. */
  children: Array<Inline>;
}

/** A single table row (header or body). */
export interface TableRow {
  /** The cells in this row. */
  cells: Array<TableCell>;
}

/**
 * GFM task-list checkbox state.
 *
 * On the JavaScript side this is a string: `"Unchecked"` / `"Checked"`.
 */
export declare const enum TaskState {
  /** `[ ]` — unchecked */
  Unchecked = "Unchecked",
  /** `[x]` / `[X]` — checked */
  Checked = "Checked",
}

/**
 * Visitor edits expressed with optional values, suitable for callback
 * adapters that need to distinguish an omitted choice from an explicit one.
 */
export interface VisitorControl {
  /** Nodes to insert before the current node. */
  insertBefore?: Array<Block>;
  /** Nodes to insert after the current node. */
  insertAfter?: Array<Block>;
  /** Replace the current node with these nodes. */
  replaceWith?: Array<Block>;
  /** Remove the current node entirely. */
  remove?: boolean;
  /** Whether to recurse into this node's children. */
  recurse?: boolean;
}
