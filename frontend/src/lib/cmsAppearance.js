export const sections=['services','projects','technologies','portfolio','news','reviews'];
export const defaultAppearance={accent:'#329cff',order:sections,hidden:[],motion:true,hero:'normal'};
export function appearance(site){return {...defaultAppearance,...site.cms?.appearance};}
