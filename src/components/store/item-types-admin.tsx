import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useStore } from './store-context';
import { saveItemType, removeItemType } from '@/lib/store.functions';
import { typeLabel, type ItemTypeRow } from '@/lib/store-rules';

export function ItemTypesAdmin({types}:{types:ItemTypeRow[]}) {
 const [adding,setAdding]=useState(false);
 return <div className="admin-list">
  <div className="flex items-center justify-between gap-4"><h2 className="text-2xl">Item types</h2><Button onClick={()=>setAdding(true)} disabled={adding}><Plus/>Add Item Type</Button></div>
  {adding&&<TypeForm onDone={()=>setAdding(false)}/>}
  {types.map(t=><TypeForm key={JSON.stringify(t)} item={t}/>)}
 </div>;
}

function TypeForm({item,onDone}:{item?:ItemTypeRow;onDone?:()=>void}) {
 const [name,setName]=useState(item?.name??'');
 const [price,setPrice]=useState(String(item?.default_price??''));
 const [jersey,setJersey]=useState(item?.is_jersey??false);
 const [kit,setKit]=useState(item?.needs_kit??false);
 const [active,setActive]=useState(item?.active??true);
 const [busy,setBusy]=useState(false);
 const save=useServerFn(saveItemType);const remove=useServerFn(removeItemType);
 const {refresh}=useStore();
 const prefix=item?.name??'new';
 return <form className="order-row grid gap-4" aria-label={item?`${item.name} item type`:'New item type'} onSubmit={async e=>{
  e.preventDefault();setBusy(true);
  try {
   await save({data:{name,default_price:Number(price),is_jersey:jersey,needs_kit:kit,active,...(item?{originalName:item.name}:{})}});
   refresh();onDone?.();toast.success(item?'Item type saved':'Item type added');
  }catch(err){toast.error(err instanceof Error?err.message:'Could not save item type');}finally{setBusy(false);}
 }}>
  <h3>{item?typeLabel(item.name):'New item type'}</h3>
  <fieldset disabled={busy} className="grid gap-4 min-w-0">
   <div className="grid gap-4 sm:grid-cols-2">
    <div><label htmlFor={`${prefix}-name`}>Type name</label><input id={`${prefix}-name`} value={name} minLength={2} maxLength={40} required onChange={e=>setName(e.target.value)}/></div>
    <div><label htmlFor={`${prefix}-price`}>Default price (KSh)</label><input id={`${prefix}-price`} type="number" min={0} max={1000000} step={1} value={price} required onChange={e=>setPrice(e.target.value)}/></div>
   </div>
   <div className="flex flex-wrap gap-x-6 gap-y-3">
    <label className="flex items-center gap-2"><input className="w-4 h-4 accent-primary" type="checkbox" checked={jersey} onChange={e=>setJersey(e.target.checked)}/>Jersey / sleeve options</label>
    <label className="flex items-center gap-2"><input className="w-4 h-4 accent-primary" type="checkbox" checked={kit} onChange={e=>setKit(e.target.checked)}/>Team and kit</label>
    <label className="flex items-center gap-2"><input className="w-4 h-4 accent-primary" type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/>Active</label>
   </div>
   <div className="flex gap-3 flex-wrap">
    <Button type="submit"><Save/>{busy?'Saving…':item?'Save Type':'Add Type'}</Button>
    {item?<Button type="button" variant="outline" aria-label={`Remove item type ${item.name}`} onClick={async()=>{
     if(!window.confirm(`Remove ${item.name}? If products use this type, it will be hidden instead; those products stay in the shop.`))return;
     setBusy(true);try{const result=await remove({data:item.name});refresh();toast.success(result==='hidden'?'Item type hidden; existing items are unchanged':'Item type removed');}catch(err){toast.error(err instanceof Error?err.message:'Could not remove item type');}finally{setBusy(false);}
    }}><Trash2/>Remove</Button>:<Button type="button" variant="outline" onClick={onDone}><X/>Cancel</Button>}
   </div>
  </fieldset>
 </form>;
}