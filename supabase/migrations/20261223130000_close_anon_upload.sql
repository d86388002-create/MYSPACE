-- Применять ПОСЛЕ выкладки функции club и нового сайта: дальше файлы грузятся только
-- по подписанной ссылке, которую club выдаёт вошедшему участнику.
drop policy if exists media_anon_insert on storage.objects;
