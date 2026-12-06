// Shiki transformer (Tech Spec v7, 6.7): wraps each fenced code block in a frame with a bar
// (filename from ```lang title="file.py", else nothing) and a copy button the post script wires up.
// Colours come from the css-variables theme, mapped to the site's --code-* tokens in pages.css.

/** Reads title="…" from the fence meta. */
export function fenceTitle(meta) {
  const m = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(meta ?? '');
  return m ? (m[1] ?? m[2]) : undefined;
}

const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

export const codeFrame = {
  name: 'code-frame',
  root(root) {
    const pre = root.children.find((n) => n.type === 'element' && n.tagName === 'pre');
    if (!pre) return;
    const lang = this.options.lang && this.options.lang !== 'plaintext' && this.options.lang !== 'text' ? this.options.lang : '';
    const title = fenceTitle(this.options.meta?.__raw);
    pre.properties.tabindex = '0';
    const bar = el('div', { className: ['code-bar'] }, [
      el('span', { className: ['code-title'] }, [text(title ?? lang)]),
      el('button', { type: 'button', className: ['chip', 'code-copy'], 'aria-label': 'Copy code', hidden: true }, [text('Copy')]),
    ]);
    root.children = [el('figure', { className: ['code-frame'], ...(title ? { 'aria-label': title } : {}) }, [bar, pre])];
  },
};
