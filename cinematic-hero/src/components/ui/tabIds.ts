/** Stable ids linking a tab to its panel (shared by Tabs and the sections that render panels). */
export const tabId = (base: string, id: string) => `${base}-tab-${id}`
export const panelId = (base: string, id: string) => `${base}-panel-${id}`
