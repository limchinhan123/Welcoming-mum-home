type Child = Node | string | null | undefined | false;

export interface Props {
  class?: string;
  text?: string;
  id?: string;
  type?: string;
  role?: string;
  title?: string;
  'aria-label'?: string;
  'aria-live'?: string;
  'aria-hidden'?: string;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Props | null,
  ...kids: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props?.class) el.className = props.class;
  if (props?.id) el.id = props.id;
  if (props?.text) el.textContent = props.text;
  if (props?.role) el.setAttribute('role', props.role);
  if (props?.title) el.title = props.title;
  if (props?.['aria-label']) el.setAttribute('aria-label', props['aria-label']);
  if (props?.['aria-live']) el.setAttribute('aria-live', props['aria-live']);
  if (props?.['aria-hidden']) el.setAttribute('aria-hidden', props['aria-hidden']);
  if (props?.type && el instanceof HTMLButtonElement) {
    el.type = props.type === 'submit' || props.type === 'reset' ? props.type : 'button';
  }
  for (const kid of kids) {
    if (kid == null || kid === false) continue;
    el.append(kid);
  }
  return el;
}
