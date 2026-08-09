-- Script de datos: preguntas de ejemplo para desarrollo.
-- Ejecutar DESPUÉS de 01_create_tables.sql. Aplicar una sola vez: cada ejecución añade nuevas filas (nuevo uuid por pregunta).

insert into public.questions (option_a, option_b) values
  ('Poder volar', 'Poder ser invisible'),
  ('Comer la misma comida toda tu vida', 'Escuchar siempre el mismo sonido'),
  ('Viajar al pasado', 'Viajar al futuro'),
  ('Tener mucho dinero pero cero amigos', 'Tener muchos amigos pero cero dinero'),
  ('Vivir en la playa', 'Vivir en la montaña'),
  ('Ser famoso', 'Ser anónimo pero rico'),
  ('Poder entender todos los idiomas', 'Poder hablar con los animales'),
  ('Internet lento por un año', 'Comida mala por un año'),
  ('Salir todos los fines de semana', 'Quedarte en casa abrazado/a viendo pelis'),
  ('Perder la memoria y revivir el primer beso', 'Nunca haber tenido un primer beso');