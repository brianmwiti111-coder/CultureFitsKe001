CREATE POLICY product_photos_owner_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'product-photos' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY product_photos_owner_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'product-photos' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));