-- ============================================================
-- ÁGUILAS BJJ — Darle acceso de profe a tu usuario
-- 1) Supabase → Authentication → Users → Add user → Create new user
--    (tu mail, una contraseña larga y "Auto Confirm User" tildado)
-- 2) Cambiar el mail de abajo por el tuyo y ejecutar en el SQL Editor
-- ============================================================
insert into public.profes (user_id)
select id from auth.users where lower(email) = lower('TU-MAIL@gmail.com')
on conflict do nothing;

-- Tiene que devolver tu mail. Si no devuelve nada, el mail está mal escrito.
select u.email as profe from public.profes p join auth.users u on u.id = p.user_id;
