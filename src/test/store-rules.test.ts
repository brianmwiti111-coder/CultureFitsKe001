import {describe,it,expect} from 'vitest';
import {ITEM_DEFAULTS,validCustomisation,unitTotal,stockLabel,needsKit,isJersey,normalizePhone,logoUploadError,productPhotoError} from '@/lib/store-rules';
describe('Catalog prices',()=>{
 it('Player Version costs 1500',()=>expect(ITEM_DEFAULTS['Player Version']).toBe(1500));
 it('Fan Version costs 1300',()=>expect(ITEM_DEFAULTS['Fan Version']).toBe(1300));
 it('Kids Set costs 1000',()=>expect(ITEM_DEFAULTS['Kids Set']).toBe(1000));
 it('Tracksuit costs 2500',()=>expect(ITEM_DEFAULTS['Tracksuit']).toBe(2500));
 it('Retro Jersey costs 2500',()=>expect(ITEM_DEFAULTS['Retro Jersey']).toBe(2500));
 it('Tracks costs 800',()=>expect(ITEM_DEFAULTS['Tracks']).toBe(800));
 it('woodies costs 2500',()=>expect(ITEM_DEFAULTS['woodies']).toBe(2500));
});
describe('Customisation',()=>{
 it('Allows at most 12 name characters',()=>{expect(validCustomisation('ABCDEFGHIJKL','')).toBe(true);expect(validCustomisation('ABCDEFGHIJKLM','')).toBe(false);});
 it('Allows at most two digits',()=>{expect(validCustomisation('','99')).toBe(true);expect(validCustomisation('','100')).toBe(false);expect(validCustomisation('','A1')).toBe(false);});
 it('Adds the default 300 fee once',()=>{expect(unitTotal(1500,true)).toBe(1800);expect(unitTotal(1500,false)).toBe(1500);});
 it('Uses owner override fee',()=>expect(unitTotal(1300,true,400)).toBe(1700));
});
describe('Variants',()=>{
 it('Low stock threshold is 2',()=>{expect(stockLabel(2)).toBe('Only 2 left');expect(stockLabel(3)).toBe('In stock');expect(stockLabel(0)).toBe('Sold Out');});
 it('Only kit versions require team and kit',()=>{expect(needsKit('Player Version')).toBe(true);expect(needsKit('Fan Version')).toBe(true);expect(needsKit('Kids Set')).toBe(true);expect(needsKit('Retro Jersey')).toBe(false);expect(needsKit('Tracksuit')).toBe(false);});
 it('Sleeves only offered on jerseys',()=>{expect(isJersey('Retro Jersey')).toBe(true);expect(isJersey('Tracksuit')).toBe(false);expect(isJersey('Tracks')).toBe(false);});
 it('Normalizes local phone numbers',()=>{expect(normalizePhone('0712345678')).toBe('+254712345678');expect(normalizePhone('+254712345678')).toBe('+254712345678');expect(()=>normalizePhone('123')).toThrow();});
});
describe('Shop logo uploads',()=>{
 it('Accepts PNG, JPG and WebP images up to 2 MB',()=>{expect(logoUploadError({type:'image/png',size:2*1024*1024})).toBeNull();expect(logoUploadError({type:'image/jpeg',size:1000})).toBeNull();expect(logoUploadError({type:'image/webp',size:1000})).toBeNull();});
 it('Rejects other image types',()=>expect(logoUploadError({type:'image/gif',size:1000})).toBe('Choose a PNG, JPG or WebP image.'));
 it('Rejects files larger than 2 MB',()=>expect(logoUploadError({type:'image/png',size:2*1024*1024+1})).toBe('The logo must be 2 MB or smaller.'));
});
describe('Product photos',()=>{it('Accepts a 5 MB JPG',()=>expect(productPhotoError({type:'image/jpeg',size:5*1024*1024})).toBeNull());it('Rejects photos over 5 MB',()=>expect(productPhotoError({type:'image/png',size:5*1024*1024+1})).not.toBeNull());it('Rejects non-images',()=>expect(productPhotoError({type:'application/pdf',size:10})).not.toBeNull());});
