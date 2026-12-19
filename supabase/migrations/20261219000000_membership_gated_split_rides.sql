CREATE TABLE public.membership_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (length(btrim(full_name)) > 0),
  age integer NOT NULL CHECK (age BETWEEN 18 AND 100),
  phone text NOT NULL CHECK (phone ~ '^03[0-9]{9}$'),
  email text NOT NULL CHECK (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  city text NOT NULL CHECK (length(btrim(city)) > 0),
  institution text,
  status text NOT NULL DEFAULT 'ACTIVE'
    CHECK (status = 'ACTIVE'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.membership_applications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.membership_applications FROM anon, authenticated;
GRANT SELECT ON TABLE public.membership_applications TO authenticated;

CREATE POLICY "Users can read their own membership application"
  ON public.membership_applications
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE TABLE public.shared_ride_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  pickup text NOT NULL CHECK (length(btrim(pickup)) > 0),
  destination text NOT NULL CHECK (length(btrim(destination)) > 0),
  departure_at timestamptz NOT NULL,
  passenger_preference text NOT NULL
    CHECK (passenger_preference IN ('Anyone', 'Women only')),
  status text NOT NULL DEFAULT 'OPEN'
    CHECK (status IN ('OPEN', 'CANCELLED', 'MATCHED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX shared_ride_requests_user_id_created_at_idx
  ON public.shared_ride_requests (user_id, created_at DESC);

ALTER TABLE public.shared_ride_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.shared_ride_requests FROM anon, authenticated;
GRANT SELECT ON TABLE public.shared_ride_requests TO authenticated;

CREATE POLICY "Users can read their own shared ride requests"
  ON public.shared_ride_requests
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.submit_membership_application(
  p_full_name text,
  p_age integer,
  p_phone text,
  p_email text,
  p_city text,
  p_institution text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_status text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'AUTHENTICATION_REQUIRED';
  END IF;

  IF length(btrim(coalesce(p_full_name, ''))) = 0
    OR p_age IS NULL OR p_age NOT BETWEEN 18 AND 100
    OR p_phone IS NULL OR p_phone !~ '^03[0-9]{9}$'
    OR p_email IS NULL OR p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    OR length(btrim(coalesce(p_city, ''))) = 0
  THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'INVALID_APPLICATION_DETAILS';
  END IF;

  INSERT INTO public.membership_applications (
    user_id, full_name, age, phone, email, city, institution
  )
  VALUES (
    v_user_id,
    btrim(p_full_name),
    p_age,
    p_phone,
    lower(btrim(p_email)),
    btrim(p_city),
    nullif(btrim(coalesce(p_institution, '')), '')
  )
  ON CONFLICT (user_id) DO NOTHING
  RETURNING status INTO v_status;

  IF v_status IS NULL THEN
    SELECT application.status
      INTO v_status
      FROM public.membership_applications AS application
     WHERE application.user_id = v_user_id;
  END IF;

  RETURN v_status;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_shared_ride_request(
  p_pickup text,
  p_destination text,
  p_departure_at timestamptz,
  p_passenger_preference text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_request_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'AUTHENTICATION_REQUIRED';
  END IF;

  IF NOT EXISTS (
    SELECT 1
      FROM public.membership_applications AS application
     WHERE application.user_id = v_user_id
       AND application.status = 'ACTIVE'
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'ACTIVE_MEMBERSHIP_REQUIRED';
  END IF;

  IF length(btrim(coalesce(p_pickup, ''))) = 0
    OR length(btrim(coalesce(p_destination, ''))) = 0
    OR p_departure_at IS NULL
    OR p_passenger_preference IS NULL
    OR p_passenger_preference NOT IN ('Anyone', 'Women only')
  THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'INVALID_SHARED_RIDE_DETAILS';
  END IF;

  INSERT INTO public.shared_ride_requests (
    user_id, pickup, destination, departure_at, passenger_preference
  )
  VALUES (
    v_user_id,
    btrim(p_pickup),
    btrim(p_destination),
    p_departure_at,
    p_passenger_preference
  )
  RETURNING id INTO v_request_id;

  RETURN v_request_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_membership_application(text, integer, text, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_membership_application(text, integer, text, text, text, text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.create_shared_ride_request(text, text, timestamptz, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_shared_ride_request(text, text, timestamptz, text)
  TO authenticated;
