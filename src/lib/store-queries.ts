import { queryOptions } from '@tanstack/react-query';
import { getStore } from './store.functions';
export const storeQuery=queryOptions({queryKey:['store'],queryFn:()=>getStore(),staleTime:30000});
export type Product=Awaited<ReturnType<typeof getStore>>['products'][number];
export type CartLine={key:string;product_id:string;product_name:string;photo:string;price:number;size:'S'|'M'|'L'|'XL'|'2XL'|'3XL';sleeve:'Short'|'Long';quantity:number;customized:boolean;custom_name:string;custom_number:string;custom_font:string;custom_name_position:'above'|'below'};
export const pageHead=(title:string,description:string)=>({meta:[{title:`${title} | CultureFitsKe`},{name:'description',content:description},{property:'og:title',content:`${title} | CultureFitsKe`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
