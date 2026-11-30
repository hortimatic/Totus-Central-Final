import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {handleCatalogueEvent} from './event-handler.js';
if(import.meta.main)Deno.serve(req=>handleCatalogueEvent(req,{env:Deno.env,factory:createClient,request:fetch,background:promise=>EdgeRuntime.waitUntil(promise)}));
