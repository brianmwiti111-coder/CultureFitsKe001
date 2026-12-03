export const ITEM_DEFAULTS = { 'Player Version':1500, 'Fan Version':1300, 'Kids Set':1000, 'Tracksuit':2500, 'Retro Jersey':2500, 'Tracks':800, 'woodies':2500 } as const;
export type ItemType = keyof typeof ITEM_DEFAULTS;
export type ItemTypeRow = {name:string; default_price:number; is_jersey:boolean; needs_kit:boolean; active:boolean};
export const SIZES = ['S','M','L','XL','2XL','3XL'] as const;
export const FONTS = ['Classic Block','Sport Italic','Varsity Serif','Stadium Bold','Streetwear','Athletic Condensed','Signature Script','Futuristic'] as const;
export const STATUSES = ['Requested','Awaiting Confirmation','Confirmed','Processing','Out for Delivery','Delivered','Cancelled'] as const;
export const money = (n:number) => `KSh ${n.toLocaleString('en-KE')}`;
const JERSEY_TYPES = ['Player Version','Fan Version','Kids Set','Retro Jersey'];
const KIT_TYPES = ['Player Version','Fan Version','Kids Set'];
const typeRow = (types: readonly ItemTypeRow[]|undefined, type:string) => types?.find(t=>t.name===type);
export const isJersey = (type:string, types?: readonly ItemTypeRow[]) => { const row = typeRow(types,type); return row ? row.is_jersey : JERSEY_TYPES.includes(type); };
export const needsKit = (type:string, types?: readonly ItemTypeRow[]) => { const row = typeRow(types,type); return row ? row.needs_kit : KIT_TYPES.includes(type); };
export const defaultPriceFor = (types: readonly ItemTypeRow[], type:string) => typeRow(types,type)?.default_price ?? ITEM_DEFAULTS[type as ItemType] ?? 0;
export const typeLabel = (type:string) => type==='woodies' ? 'Woodies' : type;
export function validCustomisation(name:string,number:string) { return name.length <= 12 && /^\d{0,2}$/.test(number); }
export function unitTotal(price:number,customised:boolean,fee=300) { return price+(customised?fee:0); }
export function stockLabel(stock:number) { return stock===0?'Sold Out':stock<=2?`Only ${stock} left`:'In stock'; }
export function normalizePhone(phone:string) { const clean=phone.replace(/[\s+()-]/g,''); if (/^0[17]\d{8}$/.test(clean)) return `+254${clean.slice(1)}`; if (/^254[17]\d{8}$/.test(clean)) return `+${clean}`; throw new Error('Enter a valid mobile number, such as 07XXXXXXXX.'); }
export function logoUploadError(file:{type:string;size:number}) { if(!['image/png','image/jpeg','image/webp'].includes(file.type))return 'Choose a PNG, JPG or WebP image.';if(file.size>2*1024*1024)return 'The logo must be 2 MB or smaller.';return null; }
export function productPhotoError(file:{type:string;size:number}) { if(!['image/png','image/jpeg','image/webp'].includes(file.type))return 'Photos must be PNG, JPG or WebP.';if(file.size>5*1024*1024)return 'Each photo must be 5 MB or smaller.';return null; }
