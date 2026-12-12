/** A boolean as a data attribute: present when on, absent when off. `data-narrow={flag(narrow)}`. */
export const flag = (on: boolean | undefined) => (on ? "" : undefined);
