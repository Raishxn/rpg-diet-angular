-- 1. Function to get email from username for login
CREATE OR REPLACE FUNCTION get_email_by_username(p_username TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_email TEXT;
BEGIN
  SELECT email INTO v_email
  FROM auth.users au
  JOIN public.profiles p ON p.id = au.id
  WHERE p.username = p_username;
  
  RETURN v_email;
END;
$$;
