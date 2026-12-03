DROP POLICY IF EXISTS settings_public ON public.settings;
CREATE POLICY settings_public ON public.settings FOR SELECT TO anon, authenticated
USING (key IN ('customization_fee','paybill_number','paybill_account_note','store_address','store_map_link','contact_whatsapp_number','shop_logo_path'));

INSERT INTO public.settings (key, value) VALUES ('shop_logo_path', '') ON CONFLICT (key) DO NOTHING;

CREATE POLICY branding_owner_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'branding' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY branding_owner_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'branding' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY branding_owner_delete ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'branding' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));