import {z} from 'zod';
import {ApiError,body,db,dbError,handle,json} from '../../../../lib/http';
import {patchSchema} from '../../../../lib/rules';
type Context={params:Promise<{id:string}>};
export const dynamic='force-dynamic';
export async function GET(req:Request,ctx:Context){return handle(req,async()=>{const id=z.string().uuid().parse((await ctx.params).id);const {data,error}=await db().from('leads').select('*').eq('id',id).maybeSingle();if(error)dbError(error);if(!data)throw new ApiError(404,'NOT_FOUND','Lead not found');return json({success:true,data});});}
export async function PATCH(req:Request,ctx:Context){return handle(req,async()=>{const id=z.string().uuid().parse((await ctx.params).id);const input=patchSchema.parse(await body(req));const {data,error}=await db().rpc('update_lead',{p_id:id,p_status:input.status??null,p_note:input.note??null});if(error)dbError(error);return json({success:true,data});});}
