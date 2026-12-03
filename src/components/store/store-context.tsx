import { createContext,useContext,useState,useEffect,type ReactNode } from 'react';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { getAccount,toggleWishlist } from '@/lib/store.functions';
import type { CartLine } from '@/lib/store-queries';
import type { User } from '@supabase/supabase-js';
import { toast } from 'sonner';
type Account=Awaited<ReturnType<typeof getAccount>>;
type StoreContext={user:User|null;account:Account|undefined;cart:CartLine[];add:(line:CartLine)=>void;change:(key:string,n:number)=>void;clear:()=>void;wish:(id:string)=>Promise<void>;signOut:()=>Promise<void>;refresh:()=>void;};
const Context=createContext<StoreContext|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [cart,setCart]=useState<CartLine[]>([]);const [loaded,setLoaded]=useState(false);const query=useQueryClient();const fetchAccount=useServerFn(getAccount);const toggle=useServerFn(toggleWishlist);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){void supabase.auth.getUser().then(({data})=>setUser(data.user));}});void supabase.auth.getUser().then(({data})=>setUser(data.user));try{const saved=JSON.parse(sessionStorage.getItem('cfk_cart')??'[]') as CartLine[];if(Array.isArray(saved))setCart(saved);}catch{}setLoaded(true);return()=>subscription.unsubscribe();},[]);
 useEffect(()=>{if(loaded)sessionStorage.setItem('cfk_cart',JSON.stringify(cart));},[cart,loaded]);
 const {data:account}=useQuery({queryKey:['account',user?.id],queryFn:()=>fetchAccount(),enabled:!!user,retry:false});
 const refresh=()=>{void query.invalidateQueries({queryKey:['account']});void query.invalidateQueries({queryKey:['store']});void query.invalidateQueries({queryKey:['admin']});};
 const add=(line:CartLine)=>{setCart(c=>{const old=c.find(l=>l.key===line.key);return old?c.map(l=>l.key===line.key?{...l,quantity:Math.min(20,l.quantity+line.quantity)}:l):[...c,line];});toast.success('Added to your cart');};
 const wish=async(id:string)=>{if(!user){toast('Log in to save your favourites');return;}try{await toggle({data:{id,remove:account?.wishlist.includes(id)??false}});refresh();}catch(e){toast.error(e instanceof Error?e.message:'Could not update wishlist');}};
 return <Context.Provider value={{user,account,cart,add,change:(key,n)=>setCart(c=>n<=0?c.filter(l=>l.key!==key):c.map(l=>l.key===key?{...l,quantity:Math.min(20,n)}:l)),clear:()=>setCart([]),wish,signOut:async()=>{await supabase.auth.signOut();setUser(null);query.removeQueries({queryKey:['account']});},refresh}}>{children}</Context.Provider>;
}
export function useStore(){const ctx=useContext(Context);if(!ctx)throw new Error('Store context missing');return ctx;}
