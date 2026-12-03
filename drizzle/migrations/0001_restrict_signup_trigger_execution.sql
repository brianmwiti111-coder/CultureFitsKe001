revoke execute on function public.handle_store_signup() from public,anon,authenticated;
grant execute on function public.handle_store_signup() to service_role;
create policy customer_design_upload on storage.objects for insert to authenticated with check (bucket_id='customer-designs' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy customer_design_read on storage.objects for select to authenticated using (bucket_id='customer-designs' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.has_role((select auth.uid()),'admin'))));
create policy customer_design_remove on storage.objects for delete to authenticated using (bucket_id='customer-designs' and (storage.foldername(name))[1]=(select auth.uid())::text);