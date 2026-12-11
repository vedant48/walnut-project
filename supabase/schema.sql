create table if not exists seats (
  id text primary key,
  status text not null default 'available',
  held_by text,
  hold_expires_at timestamptz
);

insert into seats (id)
select row_label || col_num::text
from unnest(array['A', 'B', 'C', 'D']) as row_label,
     generate_series(1, 5) as col_num
on conflict (id) do nothing;

create or replace function hold_seat(
  p_id text,
  p_user_id text,
  p_hold_seconds integer
)
returns setof seats
language sql
as $$
  update seats
  set
    status = 'held',
    held_by = p_user_id,
    hold_expires_at = now() + (p_hold_seconds || ' seconds')::interval
  where id = p_id
    and (
      status = 'available'
      or (status = 'held' and hold_expires_at < now())
    )
  returning *;
$$;

create or replace function confirm_seat(
  p_id text,
  p_user_id text
)
returns setof seats
language sql
as $$
  update seats
  set
    status = 'booked',
    held_by = p_user_id,
    hold_expires_at = null
  where id = p_id
    and status = 'held'
    and held_by = p_user_id
    and hold_expires_at > now()
  returning *;
$$;
