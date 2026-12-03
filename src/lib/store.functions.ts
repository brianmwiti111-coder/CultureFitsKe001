import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { itemTypeSchema } from './item-type-schema';

export const getStore = createServerFn({method:'GET'}).handler(async () => {
 const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(!url||!key) throw new Error('The store connection is unavailable.');
 const db=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers); if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`) h.delete('Authorization'); h.set('apikey',key); return fetch(input,{...init,headers:h});}}});
 const [products,settings,itemTypes]=await Promise.all([db.from('products').select('*,product_variants(*)').eq('active',true).order('created_at',{ascending:false}).limit(100),db.from('settings').select('key,value').order('key').limit(30),db.from('item_types').select('name,default_price,is_jersey,needs_kit,active').eq('active',true).order('name').limit(100)]);
 if(products.error) throw new Error(products.error.message); if(settings.error) throw new Error(settings.error.message); if(itemTypes.error) throw new Error(itemTypes.error.message);
 const values=Object.fromEntries(settings.data.map(s=>[s.key,s.value]));const logoPath=values['shop_logo_path'];let logoUrl:string|null=null;
 if(logoPath){
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const signed=await supabaseAdmin.storage.from('branding').createSignedUrl(logoPath,60*60*24);
  if(signed.error)console.error('Shop logo link unavailable:',signed.error.message);
  else{
   logoUrl=signed.data.signedUrl;const browserBase=process.env['VITE_SUPABASE_URL'];
   if(browserBase){const target=new URL(logoUrl);const base=new URL(browserBase);target.protocol=base.protocol;target.host=base.host;logoUrl=target.toString();}
  }
 }
 const {signProductPhotos}=await import('./photos.server');
 return {products:await signProductPhotos(products.data),settings:values,logoUrl,itemTypes:itemTypes.data};
});
export const getAccount = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const [profile,roles,wishlist,orders]=await Promise.all([context.supabase.from('profiles').select('*').eq('id',context.userId).single(),context.supabase.from('user_roles').select('role').eq('user_id',context.userId),context.supabase.from('wishlist_items').select('product_id').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(200),context.supabase.from('orders').select('*').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(100)]);
 for(const r of [profile,roles,wishlist,orders]) if(r.error) throw new Error(r.error.message);
 return {profile:profile.data,isAdmin:roles.data?.some(r=>r.role==='admin')??false,wishlist:wishlist.data?.map(w=>w.product_id)??[],orders:orders.data??[]};
});
export const toggleWishlist=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),remove:z.boolean()})).handler(async({data,context})=>{const r=data.remove?await context.supabase.from('wishlist_items').delete().eq('user_id',context.userId).eq('product_id',data.id):await context.supabase.from('wishlist_items').upsert({user_id:context.userId,product_id:data.id}); if(r.error)throw new Error(r.error.message);return true;});
const line=z.object({product_id:z.string().uuid(),size:z.enum(['S','M','L','XL','2XL','3XL']),sleeve:z.enum(['Short','Long']),quantity:z.number().int().min(1).max(20),customized:z.boolean(),custom_name:z.string().max(12),custom_number:z.string().regex(/^\d{0,2}$/),custom_font:z.string(),custom_name_position:z.enum(['above','below'])});
export const placeOrder=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({cart:z.array(line).min(1).max(50),location:z.string().min(3).max(500),notes:z.string().max(2000),contact_name:z.string().min(2).max(100),phone:z.string().regex(/^\+254[17]\d{8}$/),payment:z.enum(['mpesa','cash'])})).handler(async({data,context})=>{const r=await context.supabase.rpc('place_order',data);if(r.error)throw new Error(r.error.message);return r.data;});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().trim().min(2).max(100),email:z.union([z.literal(''),z.string().email()])})).handler(async({data,context})=>{const r=await context.supabase.from('profiles').update(data).eq('id',context.userId);if(r.error)throw new Error(r.error.message);return true;});
export const getAdmin=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:allowed,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(error||!allowed)throw new Error('Owner access required.');
 const [orders,products,itemTypes]=await Promise.all([context.supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('products').select('*,product_variants(*)').order('created_at',{ascending:false}).limit(100),context.supabase.from('item_types').select('name,default_price,is_jersey,needs_kit,active').order('name').limit(100)]);if(orders.error)throw new Error(orders.error.message);if(products.error)throw new Error(products.error.message);if(itemTypes.error)throw new Error(itemTypes.error.message);const {signProductPhotos}=await import('./photos.server');return {orders:orders.data,products:await signProductPhotos(products.data),itemTypes:itemTypes.data};
});
export const manageOrder=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({order_id:z.string().uuid(),new_status:z.enum(['Requested','Awaiting Confirmation','Confirmed','Processing','Out for Delivery','Delivered','Cancelled']).optional(),fee:z.number().int().min(0).max(100000).optional()})).handler(async({data,context})=>{const args={order_id:data.order_id,...(data.fee!==undefined?{fee:data.fee}:{}),...(data.new_status!==undefined?{new_status:data.new_status}:{})};const r=await context.supabase.rpc('manage_order',args);if(r.error)throw new Error(r.error.message);return true;});
export const saveSettings=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.record(z.string(),z.string().max(1000))).handler(async({data,context})=>{const keys=['customization_fee','paybill_number','paybill_account_note','store_address','store_map_link','contact_whatsapp_number','shop_logo_path'];if(Object.keys(data).some(k=>!keys.includes(k)))throw new Error('Invalid setting'); const fee=Number(data['customization_fee']);if(!Number.isInteger(fee)||fee<0)throw new Error('Invalid customisation fee');const logoPath=data['shop_logo_path'];if(logoPath&&!/^logo-[0-9a-f-]{36}\.(png|jpe?g|webp)$/.test(logoPath))throw new Error('Invalid logo path');const r=await context.supabase.from('settings').upsert(Object.entries(data).map(([key,value])=>({key,value})));if(r.error)throw new Error(r.error.message);return true;});
export const saveStock=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.array(z.object({id:z.string().uuid(),stock:z.number().int().min(0)})).max(12)).handler(async({data,context})=>{for(const v of data){const r=await context.supabase.from('product_variants').update({stock:v.stock}).eq('id',v.id);if(r.error)throw new Error(r.error.message);}return true;});
export const removeProduct=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.string().uuid()).handler(async({data,context})=>{const r=await context.supabase.from('products').update({active:false}).eq('id',data);if(r.error)throw new Error(r.error.message);return true;});
export const getReviews=createServerFn({method:'POST'}).inputValidator(z.string().uuid()).handler(async({data})=>{
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Store unavailable');const db=createClient<Database>(url,key,{auth:{persistSession:false},global:{fetch:(i,init)=>{const h=new Headers(init?.headers);h.delete('Authorization');h.set('apikey',key);return fetch(i,{...init,headers:h});}}});const r=await db.from('reviews').select('*').eq('product_id',data).order('created_at',{ascending:false}).limit(50);if(r.error)throw new Error(r.error.message);return r.data;
});
export const addReview=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({product_id:z.string().uuid(),rating:z.number().int().min(1).max(5),comment:z.string().trim().min(1).max(2000)})).handler(async({data,context})=>{const p=await context.supabase.from('profiles').select('name').eq('id',context.userId).single();if(p.error)throw new Error(p.error.message);const r=await context.supabase.from('reviews').insert({...data,user_id:context.userId,user_name:p.data.name});if(r.error)throw new Error(r.error.code==='23505'?'You have already reviewed this item.':r.error.message);return true;});
const newProduct=z.object({name:z.string().trim().min(2).max(120),team:z.string().trim().max(80),item_type:z.string().trim().min(2).max(40),kit_type:z.enum(['','Home','Away','Third']),price:z.number().int().min(0).max(1000000),photos:z.array(z.string().regex(/^product-[0-9a-f-]{36}\.(png|jpe?g|webp)$/)).min(1).max(6),variants:z.array(z.object({size:z.enum(['S','M','L','XL','2XL','3XL']),sleeve:z.enum(['Short','Long']),stock:z.number().int().min(0).max(10000)})).min(1).max(12)});
export const createProduct=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(newProduct).handler(async({data,context})=>{
 const type=await context.supabase.from('item_types').select('name').eq('name',data.item_type).eq('active',true).maybeSingle();
 if(type.error)throw new Error(type.error.message);if(!type.data)throw new Error('Choose an active item type.');
 const {variants,kit_type,...rest}=data;
 const p=await context.supabase.from('products').insert({...rest,kit_type:kit_type||null}).select('id').single();if(p.error)throw new Error(p.error.message);
 const v=await context.supabase.from('product_variants').insert(variants.map(x=>({...x,product_id:p.data.id})));
 if(v.error){await context.supabase.from('products').delete().eq('id',p.data.id);throw new Error(v.error.message);}
 return p.data.id;
});

export const saveItemType=createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(itemTypeSchema.extend({originalName:z.string().min(2).max(40).optional()}))
 .handler(async({data,context})=>{
  const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error||!role.data)throw new Error('Owner access required.');
  const {originalName,...row}=data;
  if(originalName&&originalName!==row.name){
   const rename=await context.supabase.rpc('rename_item_type',{_old:originalName,_new:row.name});
   if(rename.error)throw new Error(rename.error.message);
  }
  const result=originalName
   ?await context.supabase.from('item_types').update(row).eq('name',row.name).select('name').single()
   :await context.supabase.from('item_types').insert(row).select('name').single();
  if(result.error)throw new Error(result.error.code==='23505'?'That item type already exists.':result.error.message);
  return result.data.name;
 });

export const removeItemType=createServerFn({method:'POST'}).middleware([requireSupabaseAuth])
 .inputValidator(z.string().min(2).max(40)).handler(async({data,context})=>{
  const result=await context.supabase.rpc('remove_item_type',{_name:data});
  if(result.error)throw new Error(result.error.message);return result.data;
 });
