CREATE OR REPLACE FUNCTION public.is_directory_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT lower(coalesce((auth.jwt() ->> 'email'), '')) = 'tasters1b1@gmail.com';
$function$;
GRANT EXECUTE ON FUNCTION public.is_directory_admin() TO authenticated;