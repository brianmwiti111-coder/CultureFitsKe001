DROP POLICY IF EXISTS reviews_read ON public.reviews;
CREATE POLICY reviews_read ON public.reviews FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = reviews.product_id AND p.active));
DROP POLICY IF EXISTS settings_public ON public.settings;
CREATE POLICY settings_public ON public.settings FOR SELECT TO anon, authenticated
USING (key IN ('customization_fee','paybill_number','paybill_account_note','store_address','store_map_link','contact_whatsapp_number'));