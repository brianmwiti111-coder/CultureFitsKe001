import { describe, expect, it } from 'vitest';
import { itemTypeSchema } from '@/lib/item-type-schema';
import { defaultPriceFor, isJersey, needsKit, type ItemTypeRow } from '@/lib/store-rules';

const types:ItemTypeRow[]=[{name:'Training Tops',default_price:1750,is_jersey:true,needs_kit:false,active:true}];
describe('Owner-managed item types',()=>{
 it('Accepts a new item type outside the original list',()=>{
  expect(itemTypeSchema.parse(types[0]).name).toBe('Training Tops');
 });
 it('Uses the saved default price for a new type',()=>{
  expect(defaultPriceFor(types,'Training Tops')).toBe(1750);
 });
 it('Uses saved sleeve options for new types',()=>{
  expect(isJersey('Training Tops',types)).toBe(true);
  expect(isJersey('Training Tops',[])).toBe(false);
 });
 it('Uses the saved team and kit choice',()=>{
  expect(needsKit('Training Tops',types)).toBe(false);
  expect(needsKit('Training Tops',types.map(t=>({...t,needs_kit:true})))).toBe(true);
 });
 it('Rejects negative or fractional default prices',()=>{
  expect(itemTypeSchema.safeParse({...types[0],default_price:-1}).success).toBe(false);
  expect(itemTypeSchema.safeParse({...types[0],default_price:1750.5}).success).toBe(false);
 });
});