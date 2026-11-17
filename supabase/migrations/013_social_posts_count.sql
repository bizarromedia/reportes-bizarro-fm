-- 013: número de publicaciones de la semana por red social.
alter table marketing_weekly_reports
  add column if not exists fb_posts integer,
  add column if not exists ig_posts integer,
  add column if not exists threads_posts integer,
  add column if not exists x_posts integer,
  add column if not exists yt_posts integer,
  add column if not exists tt_posts integer;
