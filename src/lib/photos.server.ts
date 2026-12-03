import { supabaseAdmin } from '@/integrations/supabase/client.server';
// Uploaded product photos are stored as bucket paths; bundled photos are URLs.
export async function signProductPhotos<T extends {photos:string[]}>(products:T[]):Promise<T[]>{
 const paths=[...new Set(products.flatMap(p=>p.photos).filter(p=>!/^(https?:|\/)/.test(p)))];
 if(!paths.length)return products;
 const signed=await supabaseAdmin.storage.from('product-photos').createSignedUrls(paths,60*60*24);
 if(signed.error){console.error('Product photo links unavailable:',signed.error.message);return products;}
 const base=process.env['VITE_SUPABASE_URL'];const map=new Map<string,string>();
 for(const s of signed.data){if(!s.signedUrl||!s.path)continue;let url=s.signedUrl;if(base){const t=new URL(url);const b=new URL(base);t.protocol=b.protocol;t.host=b.host;url=t.toString();}map.set(s.path,url);}
 return products.map(p=>({...p,photos:p.photos.map(x=>map.get(x)??x)}));
}
