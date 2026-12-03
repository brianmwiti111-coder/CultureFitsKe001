CREATE TABLE public.item_types (
  name text PRIMARY KEY CHECK (length(name) BETWEEN 2 AND 40),
  default_price integer NOT NULL CHECK (default_price >= 0),
  is_jersey boolean NOT NULL DEFAULT false,
  needs_kit boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.item_types TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.item_types TO authenticated;
GRANT ALL ON public.item_types TO service_role;

ALTER TABLE public.item_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY item_types_public ON public.item_types FOR SELECT TO anon
  USING (active);
CREATE POLICY item_types_read ON public.item_types FOR SELECT TO authenticated
  USING (active OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY item_types_add ON public.item_types FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY item_types_edit ON public.item_types FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY item_types_remove ON public.item_types FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

INSERT INTO public.item_types (name, default_price, is_jersey, needs_kit) VALUES
  ('Player Version', 1500, true, true),
  ('Fan Version', 1300, true, true),
  ('Kids Set', 1000, true, true),
  ('Tracksuit', 2500, false, false),
  ('Retro Jersey', 2500, true, false),
  ('Tracks', 800, false, false),
  ('woodies', 2500, false, false)
ON CONFLICT (name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.rename_item_type(_old text, _new text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT public.has_role((SELECT auth.uid()), 'admin')) IS NOT TRUE THEN
    RAISE EXCEPTION 'Owner access required.';
  END IF;
  IF _new IS NULL OR length(btrim(_new)) < 2 OR length(btrim(_new)) > 40 THEN
    RAISE EXCEPTION 'Item type names must be 2 to 40 characters.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.item_types WHERE name = _old) THEN
    RAISE EXCEPTION 'That item type is no longer in the list.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.item_types WHERE name = btrim(_new) AND name <> _old) THEN
    RAISE EXCEPTION 'That item type already exists.';
  END IF;
  UPDATE public.item_types SET name = btrim(_new) WHERE name = _old;
  UPDATE public.products SET item_type = btrim(_new) WHERE item_type = _old;
  RETURN true;
END $$;

REVOKE EXECUTE ON FUNCTION public.rename_item_type(text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.rename_item_type(text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.remove_item_type(_name text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT public.has_role((SELECT auth.uid()), 'admin')) IS NOT TRUE THEN
    RAISE EXCEPTION 'Owner access required.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.item_types WHERE name = _name) THEN
    RAISE EXCEPTION 'That item type is no longer in the list.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.products WHERE item_type = _name) THEN
    UPDATE public.item_types SET active = false WHERE name = _name;
    RETURN 'hidden';
  END IF;
  DELETE FROM public.item_types WHERE name = _name;
  RETURN 'deleted';
END $$;

REVOKE EXECUTE ON FUNCTION public.remove_item_type(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.remove_item_type(text) TO authenticated, service_role;