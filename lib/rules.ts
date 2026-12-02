import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
export const statuses = ['new','contacted','qualified','closed_won','closed_lost'] as const;
export const sources = ['website','instagram','facebook','phone','referral'] as const;
export const status = z.enum(statuses);
export function normalizePhone(value:string):string|null {
 const p=parsePhoneNumberFromString(value,{defaultCountry:'CA',extract:false});
 return p?.country==='CA' && p.isValid() && !p.ext ? p.number : null;
}
const note=z.string().trim().min(1).max(2000);
export const createSchema=z.object({name:z.string().trim().min(1).max(200),phone:z.string().max(80).transform((v,ctx)=>{const p=normalizePhone(v);if(!p){ctx.addIssue({code:'custom',message:'Valid Canadian phone required'});return z.NEVER;}return p;}),email:z.string().trim().email().max(254).optional(),source:z.enum(sources),budget:z.number().finite().min(0).max(1e12).optional(),looking_for:z.string().trim().min(1).max(2000).optional(),notes:note.optional()}).strict();
export const patchSchema=z.object({status:status.optional(),note:note.optional()}).strict().refine(v=>v.status!==undefined||v.note!==undefined,'Provide status or note');
export const querySchema=z.object({status:status.optional(),source:z.enum(sources).optional(),page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(100).default(20)}).strict();
