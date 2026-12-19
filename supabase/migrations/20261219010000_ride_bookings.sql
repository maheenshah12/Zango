CREATE TABLE public.ride_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  pickup text NOT NULL CHECK (length(btrim(pickup)) > 0),
  destination text NOT NULL CHECK (length(btrim(destination)) > 0),
  ride_type text NOT NULL DEFAULT 'Solo'
    CHECK (ride_type IN ('Solo', 'Shared')),
  estimated_fare integer NOT NULL DEFAULT 680 CHECK (estimated_fare >= 0),
  status text NOT NULL DEFAULT 'CONFIRMED'
    CHECK (status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ride_bookings_user_id_created_at_idx
  ON public.ride_bookings (user_id, created_at DESC);

ALTER TABLE public.ride_bookings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ride_bookings FROM anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.ride_bookings TO authenticated;

CREATE POLICY "Users can read their own ride bookings"
  ON public.ride_bookings
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own ride bookings"
  ON public.ride_bookings
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
